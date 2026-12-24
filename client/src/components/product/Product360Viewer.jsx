import { useState, useRef, useEffect, useCallback } from 'react';

const ANGLE_LABELS = ['Face 0°', '45°', 'Profil 90°', '135°', 'Arrière 180°', '225°', 'Profil 270°', '315°'];

/**
 * Interactive 360° turntable viewer supporting drag-to-rotate (mouse + touch),
 * quick angle scrubbing, auto-spin toggle, and subtle 3D perspective tilt.
 */
export default function Product360Viewer({
  frames = [],
  productName = 'LOCO Arts Sneaker',
  initialFrame = 1,
  autoPlay = false,
  compact = false,
  className = '',
}) {
  const total = frames.length || 1;
  const [frameIndex, setFrameIndex] = useState(initialFrame % total);
  const [isDragging, setIsDragging] = useState(false);
  const [isAutoSpin, setIsAutoSpin] = useState(autoPlay);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const dragStartX = useRef(0);
  const dragAccum = useRef(0);
  const containerRef = useRef(null);

  // Preload all 360 frames so rotation is instant with zero flicker
  useEffect(() => {
    frames.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [frames]);

  // Reset frame when frame set changes
  useEffect(() => {
    setFrameIndex(initialFrame % (frames.length || 1));
  }, [frames, initialFrame]);

  // Auto-spin timer
  useEffect(() => {
    if (!isAutoSpin || isDragging || total <= 1) return;
    const id = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % total);
    }, 340);
    return () => clearInterval(id);
  }, [isAutoSpin, isDragging, total]);

  const stepFrame = useCallback(
    (delta) => {
      setFrameIndex((prev) => (prev + delta + total) % total);
    },
    [total]
  );

  const handlePointerDown = (e) => {
    if (total <= 1) return;
    setIsDragging(true);
    setIsAutoSpin(false);
    dragStartX.current = e.clientX;
    dragAccum.current = 0;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      setTilt({ x: -ny * 5, y: nx * 7 });
    }

    if (!isDragging || total <= 1) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = e.clientX;
    dragAccum.current += dx;

    const threshold = compact ? 22 : 30;
    if (Math.abs(dragAccum.current) >= threshold) {
      const steps = Math.trunc(dragAccum.current / threshold);
      dragAccum.current -= steps * threshold;
      stepFrame(steps);
    }
  };

  const handlePointerUp = (e) => {
    setIsDragging(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const handlePointerLeave = () => {
    setIsDragging(false);
    setTilt({ x: 0, y: 0 });
  };

  const angleDeg = Math.round((frameIndex / total) * 360);
  const angleLabel = total === 8 ? ANGLE_LABELS[frameIndex] : `${angleDeg}°`;

  return (
    <div className={`select-none ${className}`}>
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        style={{ perspective: '900px' }}
        className={`relative aspect-square bg-[#eaeaea] border border-neutral-800 overflow-hidden touch-pan-y ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Top-left 360° badge */}
        <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 px-2.5 py-1 bg-black/80 backdrop-blur-sm text-white text-[10px] font-heading font-bold uppercase tracking-[0.2em]">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>360° · {angleLabel}</span>
        </div>

        {/* Auto-spin toggle */}
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setIsAutoSpin((s) => !s)}
          className="absolute top-3 right-3 z-20 px-2.5 py-1 bg-black/80 hover:bg-black text-white text-[10px] font-heading uppercase tracking-widest border border-white/15 transition-colors"
        >
          {isAutoSpin ? '❚❚ Pause' : '↻ Auto'}
        </button>

        {/* Active frame with subtle 3D perspective tilt */}
        <div
          className="w-full h-full transition-transform duration-150 ease-out will-change-transform"
          style={{
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(1.03)`,
          }}
        >
          <img
            src={frames[frameIndex]}
            alt={`${productName} — ${angleLabel}`}
            draggable={false}
            className="w-full h-full object-cover pointer-events-none"
          />
        </div>

        {/* Left/Right manual step arrows */}
        {!compact && total > 1 && (
          <>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => {
                setIsAutoSpin(false);
                stepFrame(-1);
              }}
              aria-label="Angle précédent"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 bg-black/65 hover:bg-black text-white flex items-center justify-center border border-white/15 transition-colors"
            >
              ‹
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => {
                setIsAutoSpin(false);
                stepFrame(1);
              }}
              aria-label="Angle suivant"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 bg-black/65 hover:bg-black text-white flex items-center justify-center border border-white/15 transition-colors"
            >
              ›
            </button>
          </>
        )}

        {/* Bottom drag hint & turntable arc */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3 py-1 bg-black/75 backdrop-blur-sm text-white/90 text-[10px] font-heading uppercase tracking-[0.18em] whitespace-nowrap">
          <span>⇄</span>
          <span>Glisser pour tourner à 360°</span>
        </div>
      </div>

      {/* Angle strip / slider */}
      {total > 1 && (
        <div className="mt-3 space-y-2">
          <input
            type="range"
            min={0}
            max={total - 1}
            value={frameIndex}
            onChange={(e) => {
              setIsAutoSpin(false);
              setFrameIndex(Number(e.target.value));
            }}
            aria-label="Angle de rotation 360°"
            className="w-full accent-white cursor-pointer h-1.5 bg-neutral-800 rounded-none"
          />
          {!compact && (
            <div className="grid grid-cols-8 gap-1.5">
              {frames.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setIsAutoSpin(false);
                    setFrameIndex(i);
                  }}
                  className={`relative aspect-square bg-[#eaeaea] border overflow-hidden transition-all ${
                    i === frameIndex ? 'border-white ring-1 ring-white scale-[1.03]' : 'border-neutral-800 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img src={src} alt={`Angle ${i * 45}°`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
