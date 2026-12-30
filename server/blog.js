import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Router } from 'express';
import { pool } from './db.js';

/**
 * Blog no Postgres do site (site_anhanguera), o mesmo banco dos cursos.
 * Na primeira subida, cria a tabela e carrega server/blog-seed.json se ela estiver vazia.
 */

const SEED_PATH = join(dirname(fileURLToPath(import.meta.url)), 'blog-seed.json');

const LIST_COLUMNS =
  'id, category, badge, title, summary, date, read_time, image, image_alt, is_featured, author_name, author_role, author_avatar, tags';
const FULL_COLUMNS = `${LIST_COLUMNS}, content`;

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS blog_posts (
  id text PRIMARY KEY,
  category text NOT NULL,
  badge text,
  title text NOT NULL,
  summary text,
  content text NOT NULL,
  date text,
  read_time text,
  image text,
  image_alt text,
  is_featured boolean NOT NULL DEFAULT false,
  author_name text,
  author_role text,
  author_avatar text,
  tags text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS blog_posts_category_idx ON blog_posts (category);
CREATE INDEX IF NOT EXISTS blog_posts_is_featured_idx ON blog_posts (is_featured);
`;

const SEED_COLUMNS = [
  'id',
  'category',
  'badge',
  'title',
  'summary',
  'content',
  'date',
  'read_time',
  'image',
  'image_alt',
  'is_featured',
  'author_name',
  'author_role',
  'author_avatar',
  'tags',
  'created_at',
];

let ready = null;

/** Cria a tabela e faz a carga inicial uma vez. Seguro com várias instâncias (ON CONFLICT). */
export function ensureBlogTable() {
  if (!ready) {
    ready = (async () => {
      await pool.query(SCHEMA_SQL);
      const { rows } = await pool.query('SELECT count(*)::int AS n FROM blog_posts');
      if (rows[0].n > 0) return;
      const posts = JSON.parse(await readFile(SEED_PATH, 'utf8'));
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const placeholders = SEED_COLUMNS.map((_, i) => `$${i + 1}`).join(', ');
        const sql = `INSERT INTO blog_posts (${SEED_COLUMNS.join(', ')}) VALUES (${placeholders}) ON CONFLICT (id) DO NOTHING`;
        for (const post of posts) {
          await client.query(
            sql,
            SEED_COLUMNS.map((column) => {
              if (column === 'tags') return post.tags || [];
              if (column === 'is_featured') return Boolean(post.is_featured);
              if (column === 'created_at') return post.created_at || new Date().toISOString();
              return post[column] ?? null;
            }),
          );
        }
        await client.query('COMMIT');
        console.log(`blog: ${posts.length} posts carregados em blog_posts`);
      } catch (error) {
        await client.query('ROLLBACK').catch(() => {});
        throw error;
      } finally {
        client.release();
      }
    })().catch((error) => {
      ready = null;
      throw error;
    });
  }
  return ready;
}

export async function blogPostIds() {
  await ensureBlogTable();
  const { rows } = await pool.query('SELECT id FROM blog_posts ORDER BY created_at DESC');
  return rows.map((row) => row.id);
}

export function createBlogRouter() {
  const router = Router();

  router.get('/', async (_req, res) => {
    try {
      await ensureBlogTable();
      const { rows } = await pool.query(`SELECT ${LIST_COLUMNS} FROM blog_posts`);
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.json(rows);
    } catch (error) {
      console.error('blog list', error);
      res.status(500).json({ error: 'Falha ao ler o blog' });
    }
  });

  router.get('/:id/related', async (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 3, 1), 12);
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    try {
      await ensureBlogTable();
      const { rows } = await pool.query(
        `SELECT ${LIST_COLUMNS} FROM blog_posts
         WHERE id <> $1
         ORDER BY (category = $2) DESC, created_at DESC
         LIMIT $3`,
        [req.params.id, category, limit],
      );
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.json(rows);
    } catch (error) {
      console.error('blog related', error);
      res.status(500).json({ error: 'Falha ao ler o blog' });
    }
  });

  router.get('/:id', async (req, res) => {
    try {
      await ensureBlogTable();
      const { rows } = await pool.query(`SELECT ${FULL_COLUMNS} FROM blog_posts WHERE id = $1`, [req.params.id]);
      if (!rows[0]) {
        res.status(404).json({ error: 'Post não encontrado' });
        return;
      }
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.json(rows[0]);
    } catch (error) {
      console.error('blog post', error);
      res.status(500).json({ error: 'Falha ao ler o blog' });
    }
  });

  return router;
}
