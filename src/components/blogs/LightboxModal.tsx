import React, { useEffect } from 'react';
import { handleImageFallback } from '../../utils/imageFallback';
import { mediaUrl } from '../../utils/media';

interface LightboxModalProps {
  image: { url: string; caption: string } | null;
  onClose: () => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({ image, onClose }) => {
  useEffect(() => {
    if (!image) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [image, onClose]);

  if (!image) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-60 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out"
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative max-w-5xl max-h-[92vh] flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-10 right-0 text-white/80 hover:text-white text-sm font-semibold flex items-center gap-1"
        >
          <span>Đóng</span>
          <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
            ✕
          </span>
        </button>
        <img
          src={mediaUrl(image.url)}
          alt={image.caption}
          className="max-w-full max-h-[82vh] object-contain rounded-xl shadow-2xl"
          onError={(e) => handleImageFallback(e, image.caption)}
        />
        {image.caption && (
          <p className="text-white/85 text-xs sm:text-sm text-center mt-3 font-light px-4">
            {image.caption}
          </p>
        )}
      </div>
    </div>
  );
};
