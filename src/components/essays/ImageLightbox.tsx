import { X } from 'lucide-react';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';

interface ImageLightboxProps {
  src: string;
  alt: string;
  caption: string;
  onClose: () => void;
}

export function ImageLightbox({ src, alt, caption, onClose }: ImageLightboxProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={caption}
      onClick={onClose}
      className="fixed inset-0 z-50 h-[100dvh] w-screen flex flex-col items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-sm animate-fade-in"
    >
      {/* Top Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl flex items-center justify-between gap-3 mb-3 text-slate-100 shrink-0"
      >
        <span className="text-sm font-semibold truncate">{caption}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar imagem ampliada"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
          <span>Fechar</span>
        </button>
      </div>

      {/* Image Container */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-5xl max-h-[80dvh] w-full flex items-center justify-center overflow-auto rounded-2xl bg-night-card/85 border border-white/10 p-2 sm:p-3"
      >
        <img
          src={src}
          alt={alt}
          className="max-h-[75dvh] w-auto h-auto max-w-full object-contain rounded-xl select-none bg-white"
        />
      </div>

      <p className="mt-3 text-xs text-slate-300/80 shrink-0">
        Toque fora da imagem ou pressione Esc para fechar
      </p>
    </div>
  );

  return createPortal(modalContent, document.body);
}
