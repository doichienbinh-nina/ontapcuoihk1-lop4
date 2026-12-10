import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';

interface ZoomableImageProps {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  imgClassName?: string;
  compact?: boolean;
  /** Optional button-only trigger label (opens the same zoom lightbox without inline preview) */
  triggerLabel?: string;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;

export function ZoomableImage({
  src,
  alt,
  caption,
  className = '',
  imgClassName = '',
  compact = false,
  triggerLabel,
}: ZoomableImageProps) {
  const [open, setOpen] = useState(false);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setScale((s) => Math.min(MAX_ZOOM, Math.round((s + ZOOM_STEP) * 100) / 100));
      } else if (e.key === '-') {
        e.preventDefault();
        setScale((s) => Math.max(MIN_ZOOM, Math.round((s - ZOOM_STEP) * 100) / 100));
      } else if (e.key === '0') {
        e.preventDefault();
        setScale(1);
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open]);

  const handleOpen = () => {
    setScale(1);
    setOpen(true);
  };

  const handleZoomIn = () => {
    setScale((s) => Math.min(MAX_ZOOM, Math.round((s + ZOOM_STEP) * 100) / 100));
  };

  const handleZoomOut = () => {
    setScale((s) => Math.max(MIN_ZOOM, Math.round((s - ZOOM_STEP) * 100) / 100));
  };

  const handleReset = () => {
    setScale(1);
  };

  const modalNode = open ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Xem phóng to hình: ${alt}`}
      data-testid="image-zoom-modal"
      onClick={() => setOpen(false)}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0B192C]/88 backdrop-blur-xs p-3 sm:p-6"
    >
      {/* Top Zoom Control Toolbar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl flex flex-wrap items-center justify-between gap-2 mb-3 px-4 py-2.5 rounded-2xl bg-white/95 border border-[#CBE0F5] shadow-lg"
      >
        <p className="text-xs sm:text-sm font-bold text-[#0F2440] truncate max-w-[200px] sm:max-w-md">
          {caption || alt}
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={scale <= MIN_ZOOM}
            data-testid="zoom-out-btn"
            aria-label="Thu nhỏ"
            title="Thu nhỏ (-)"
            className="p-2 rounded-xl bg-[#EEF6FF] hover:bg-[#DCEEFF] text-[#0369A1] border border-[#BBD9F5] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span
            data-testid="zoom-level-label"
            className="min-w-[54px] text-center font-mono text-xs sm:text-sm font-bold text-[#0F2440] tabular-nums"
          >
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={scale >= MAX_ZOOM}
            data-testid="zoom-in-btn"
            aria-label="Phóng to"
            title="Phóng to (+)"
            className="p-2 rounded-xl bg-[#EEF6FF] hover:bg-[#DCEEFF] text-[#0369A1] border border-[#BBD9F5] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            data-testid="zoom-reset-btn"
            aria-label="Đặt lại 100%"
            title="Đặt lại 100% (Phím 0)"
            className="p-2 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF6FF] text-[#476788] border border-[#CBD5E1] cursor-pointer transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            data-testid="zoom-close-btn"
            aria-label="Đóng cửa sổ phóng to"
            title="Đóng (Esc)"
            className="ml-1 inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white font-bold text-xs sm:text-sm cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
            <span>Đóng</span>
          </button>
        </div>
      </div>

      {/* Scrollable Zoom Canvas */}
      <div
        onClick={(e) => e.stopPropagation()}
        onWheel={(e) => {
          e.preventDefault();
          if (e.deltaY < 0) {
            handleZoomIn();
          } else {
            handleZoomOut();
          }
        }}
        className="w-full max-w-5xl max-h-[82vh] overflow-auto rounded-3xl bg-white border-2 border-[#CBE0F5] p-6 shadow-2xl grid place-items-center"
      >
        <img
          src={src}
          alt={alt}
          style={{
            maxHeight: `${Math.round(68 * scale)}vh`,
            width: 'auto',
          }}
          className="object-contain transition-all duration-150 select-none m-auto"
        />
      </div>

      <p className="mt-2.5 text-xs text-white/85 text-center">
        Cuộn chuột hoặc nhấn nút + / − để phóng to, thu nhỏ · Nhấn Esc hoặc ra ngoài để đóng
      </p>
    </div>
  ) : null;

  if (triggerLabel) {
    return (
      <>
        <button
          type="button"
          onClick={handleOpen}
          data-testid="zoomable-image-trigger"
          aria-label={`Phóng to hình: ${alt}`}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#E0F2FE] text-[#0369A1] font-bold text-xs border border-[#93C5FD] transition-colors cursor-zoom-in whitespace-nowrap shrink-0 ${className}`}
        >
          <ZoomIn className="w-3.5 h-3.5 shrink-0" />
          <span>{triggerLabel}</span>
        </button>
        {modalNode && typeof document !== 'undefined' ? createPortal(modalNode, document.body) : null}
      </>
    );
  }

  return (
    <>
      <figure className={`inline-flex flex-col items-center ${className}`}>
        <button
          type="button"
          onClick={handleOpen}
          data-testid="zoomable-image-trigger"
          aria-label={`Phóng to hình: ${alt}`}
          title="Nhấn để phóng to hình ảnh"
          className={`group relative overflow-hidden rounded-xl border-2 border-[#CBE0F5] bg-white hover:border-[#0284C7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] transition-all cursor-zoom-in shadow-xs ${
            compact ? 'p-1' : 'p-2'
          }`}
        >
          <img
            src={src}
            alt={alt}
            loading="lazy"
            className={`block object-contain select-none ${imgClassName}`}
          />
          <span
            aria-hidden="true"
            className={`absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded-lg bg-[#0F2440]/80 text-white font-bold backdrop-blur-xs shadow-sm transition-transform group-hover:scale-105 ${
              compact ? 'p-1 text-[10px]' : 'px-2 py-1 text-[11px]'
            }`}
          >
            <ZoomIn className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
            {!compact && <span>Phóng to</span>}
          </span>
        </button>
        {caption && (
          <figcaption className="mt-1.5 text-xs font-medium text-[#4B6B8A] text-center">
            {caption}
          </figcaption>
        )}
      </figure>

      {modalNode && typeof document !== 'undefined' ? createPortal(modalNode, document.body) : null}
    </>
  );
}
