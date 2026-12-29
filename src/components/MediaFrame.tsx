import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  aspectClass?: string;
  caption?: string;
  className?: string;
  priority?: boolean;
}

export function MediaFrame({
  src,
  alt,
  aspectClass = 'aspect-[16/9]',
  caption,
  className = '',
  priority = false,
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`m-0 ${className}`}>
      <div className={`relative w-full overflow-hidden border border-[#2B3A4A] bg-[#1A2633] ${aspectClass}`}>
        {!failed ? (
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover object-center transition-transform duration-300"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#1A2633] to-[#0F1923] p-6 text-center">
            <ImageOff className="h-6 w-6 text-[#8B97A4]" aria-hidden="true" />
            <p className="max-w-xs text-xs text-[#8B97A4]">{alt}</p>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2 font-mono-data text-xs leading-relaxed text-[#8B97A4]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
