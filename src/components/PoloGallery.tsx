import React from 'react';
import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { PoloPhoto } from '../types';

interface PoloGalleryProps {
  poloName: string;
  photos: PoloPhoto[];
}

/** Fotos internas do polo em grade, com visualização ampliada. */
export function PoloGallery({ poloName, photos }: PoloGalleryProps) {
  const [open, setOpen] = React.useState<number | null>(null);

  const close = React.useCallback(() => setOpen(null), []);
  const move = React.useCallback(
    (step: number) =>
      setOpen((current) => (current === null ? null : (current + step + photos.length) % photos.length)),
    [photos.length],
  );

  React.useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, close, move]);

  if (photos.length === 0) return null;
  const current = open === null ? null : photos[open];

  return (
    <div className="border-t border-slate-100 pt-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Camera className="w-4 h-4 text-yellow-600" />
          Fotos do polo
        </h3>
        <span className="text-[11px] text-slate-400">{photos.length} fotos · toque para ampliar</span>
      </div>

      <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {photos.map((photo, index) => (
          <li key={photo.src}>
            <button
              type="button"
              onClick={() => setOpen(index)}
              className="group relative block w-full aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-400/60"
              aria-label={`Ampliar foto: ${photo.label}`}
            >
              <img
                src={photo.src}
                alt={`${photo.label} do ${poloName}`}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent px-2.5 pt-6 pb-1.5 text-left text-[11px] sm:text-xs font-semibold text-white">
                {photo.label}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {current && open !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/95 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${current.label} do ${poloName}`}
          onClick={close}
        >
          <button
            type="button"
            onClick={close}
            className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            aria-label="Fechar"
          >
            <X className="w-6 h-6" />
          </button>
          {photos.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                move(-1);
              }}
              className="absolute left-2 sm:left-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
              aria-label="Foto anterior"
            >
              <ChevronLeft className="w-7 h-7" />
            </button>
          )}
          <figure className="max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={current.src}
              alt={`${current.label} do ${poloName}`}
              className="mx-auto max-h-[80vh] w-auto rounded-xl object-contain"
            />
            <figcaption className="mt-3 text-center text-sm text-white/90">
              {current.label} · {open + 1} de {photos.length}
            </figcaption>
          </figure>
          {photos.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                move(1);
              }}
              className="absolute right-2 sm:right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
              aria-label="Próxima foto"
            >
              <ChevronRight className="w-7 h-7" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
