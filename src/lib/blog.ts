import { NewsArticle } from '../types';

/** Blog lido da API do site (/api/blog), que consulta o Postgres site_anhanguera. */

type BlogPostRow = {
  id: string;
  category: string;
  badge: string | null;
  title: string;
  summary: string | null;
  content?: string | null;
  date: string | null;
  read_time: string | null;
  image: string | null;
  is_featured: boolean | null;
  author_name: string | null;
  author_role: string | null;
  author_avatar: string | null;
  tags: string[] | null;
  image_alt?: string | null;
};

const MONTHS: Record<string, number> = {
  Jan: 0,
  Fev: 1,
  Mar: 2,
  Abr: 3,
  Mai: 4,
  Jun: 5,
  Jul: 6,
  Ago: 7,
  Set: 8,
  Out: 9,
  Nov: 10,
  Dez: 11,
};

function parseDisplayDate(value: string | null): number {
  if (!value) return 0;
  const match = value.match(/^(\d{1,2})\s+([A-Za-zçÇ]+)\s+(\d{4})$/);
  if (!match) return 0;
  const month = MONTHS[match[2]];
  if (month === undefined) return 0;
  return Date.UTC(Number(match[3]), month, Number(match[1]));
}

export function mapBlogRow(row: BlogPostRow): NewsArticle {
  return {
    id: row.id,
    category: row.category,
    badge: row.badge || row.category,
    title: row.title,
    summary: row.summary || '',
    content: row.content || '',
    date: row.date || '',
    readTime: row.read_time || '',
    image: row.image || undefined,
    isFeatured: Boolean(row.is_featured),
    author: {
      name: row.author_name || 'Eduit',
      role: row.author_role || 'Blog Eduit',
      avatar: row.author_avatar || undefined,
    },
    tags: row.tags || [],
  };
}

function sortPosts(posts: NewsArticle[]): NewsArticle[] {
  return [...posts].sort((a, b) => {
    if (Boolean(a.isFeatured) !== Boolean(b.isFeatured)) {
      return a.isFeatured ? -1 : 1;
    }
    return parseDisplayDate(b.date) - parseDisplayDate(a.date);
  });
}

async function blogGet<T>(path: string): Promise<T> {
  const response = await fetch(`/api/blog${path}`);
  if (!response.ok) {
    throw new Error(`Falha ao ler o blog (${response.status})`);
  }
  return response.json() as Promise<T>;
}

export async function fetchBlogPosts(): Promise<NewsArticle[]> {
  const rows = await blogGet<BlogPostRow[]>('');
  return sortPosts(rows.map(mapBlogRow));
}

export async function fetchBlogPost(slug: string): Promise<NewsArticle | null> {
  const id = encodeURIComponent(decodeURIComponent(slug));
  const response = await fetch(`/api/blog/${id}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Falha ao ler o blog (${response.status})`);
  return mapBlogRow((await response.json()) as BlogPostRow);
}

export async function fetchRelatedPosts(articleId: string, category: string, limit = 3): Promise<NewsArticle[]> {
  const rows = await blogGet<BlogPostRow[]>(
    `/${encodeURIComponent(articleId)}/related?category=${encodeURIComponent(category)}&limit=${limit}`,
  );
  return rows.map(mapBlogRow);
}
