import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Move,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CompressedImageResult,
  computeCropDrawRect,
  cropAndCompressImageSource,
} from '../utils/imageProcessor';

export interface PhotoCropModalProps {
  sourceUrl: string;
  title: string;
  mode: 'player' | 'coach' | 'avatar';
  onCancel: () => void;
  onConfirm: (result: CompressedImageResult) => Promise<void> | void;
}

export const PhotoCropModal: React.FC<PhotoCropModalProps> = ({
  sourceUrl,
  title,
  mode,
  onCancel,
  onConfirm,
}) => {
  const isSquare = mode === 'coach' || mode === 'avatar';
  const targetWidth = isSquare ? 260 : 280;
  const targetHeight = isSquare ? 260 : 336;
  const maxBytes = isSquare ? 28 * 1024 : 32 * 1024;

  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);

  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardPreviewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const ovalPreviewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startClientX: number;
    startClientY: number;
    startOffsetX: number;
    startOffsetY: number;
  }>({
    active: false,
    startClientX: 0,
    startClientY: 0,
    startOffsetX: 0,
    startOffsetY: 0,
  });

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) {
        setImgEl(img);
        setLoadError(null);
        setZoom(1);
        setOffset({ x: 0, y: 0 });
      }
    };
    img.onerror = () => {
      if (!cancelled) {
        setLoadError('No se pudo cargar la imagen para encuadrar.');
      }
    };
    img.src = sourceUrl;
    return () => {
      cancelled = true;
    };
  }, [sourceUrl]);

  const drawAllCanvases = useCallback(() => {
    if (!imgEl) return;
    const rect = computeCropDrawRect({
      naturalWidth: imgEl.naturalWidth || imgEl.width,
      naturalHeight: imgEl.naturalHeight || imgEl.height,
      targetWidth,
      targetHeight,
      zoom,
      offsetX: offset.x,
      offsetY: offset.y,
    });

    const paintTo = (canvas: HTMLCanvasElement | null) => {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, targetWidth, targetHeight);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(imgEl, rect.drawX, rect.drawY, rect.drawWidth, rect.drawHeight);
    };

    paintTo(mainCanvasRef.current);
    paintTo(cardPreviewCanvasRef.current);
    paintTo(ovalPreviewCanvasRef.current);
  }, [imgEl, offset.x, offset.y, targetHeight, targetWidth, zoom]);

  useEffect(() => {
    drawAllCanvases();
  }, [drawAllCanvases]);

  const applyClampedOffset = useCallback(
    (nextX: number, nextY: number, nextZoom = zoom) => {
      if (!imgEl) {
        setOffset({ x: nextX, y: nextY });
        return;
      }
      const rect = computeCropDrawRect({
        naturalWidth: imgEl.naturalWidth || imgEl.width,
        naturalHeight: imgEl.naturalHeight || imgEl.height,
        targetWidth,
        targetHeight,
        zoom: nextZoom,
        offsetX: nextX,
        offsetY: nextY,
      });
      setOffset({ x: rect.clampedOffsetX, y: rect.clampedOffsetY });
    },
    [imgEl, targetHeight, targetWidth, zoom],
  );

  const handleZoomChange = (nextZoomRaw: number) => {
    const nextZoom = Math.max(1, Math.min(3, Number(nextZoomRaw.toFixed(2))));
    setZoom(nextZoom);
    applyClampedOffset(offset.x, offset.y, nextZoom);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startOffsetX: offset.x,
      startOffsetY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.startClientX;
    const dy = e.clientY - dragStateRef.current.startClientY;
    applyClampedOffset(
      dragStateRef.current.startOffsetX + dx,
      dragStateRef.current.startOffsetY + dy,
    );
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    const step = 10;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      applyClampedOffset(offset.x - step, offset.y);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      applyClampedOffset(offset.x + step, offset.y);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      applyClampedOffset(offset.x, offset.y - step);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      applyClampedOffset(offset.x, offset.y + step);
    }
  };

  const handleSave = async () => {
    if (!imgEl || saving) return;
    setSaving(true);
    try {
      const result = await cropAndCompressImageSource({
        src: sourceUrl,
        targetWidth,
        targetHeight,
        zoom,
        offsetX: offset.x,
        offsetY: offset.y,
        maxBytes,
      });
      await onConfirm(result);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Encuadrar y comprimir foto de ${title}`}
      data-testid="photo-crop-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 overflow-y-auto"
    >
      <div className="obsidian-panel max-w-3xl w-full rounded-2xl border border-amber-400/50 p-5 sm:p-6 space-y-5 my-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-white uppercase leading-tight">
              Encuadrar y Comprimir Foto
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              {title} · Arrastrá con el mouse o dedo para centrar la cara ({targetWidth}×{targetHeight} px, ≤ {Math.round(maxBytes / 1024)} KB)
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cerrar encuadre"
            className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {loadError ? (
          <div className="py-10 text-center text-sm text-red-400">{loadError}</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-[1fr_240px] gap-6 items-start">
            {/* Interactive Crop Canvas + Zoom/Reset Bar */}
            <div className="flex flex-col items-center gap-3.5">
              <div className="relative rounded-xl overflow-hidden border-2 border-amber-400/80 shadow-[0_0_24px_rgba(245,158,11,0.2)] bg-zinc-950 select-none">
                <canvas
                  ref={mainCanvasRef}
                  width={targetWidth}
                  height={targetHeight}
                  tabIndex={0}
                  aria-label="Área interactiva para arrastrar y centrar la fotografía"
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  onKeyDown={handleKeyDown}
                  onWheel={(e) => {
                    e.preventDefault();
                    handleZoomChange(zoom + (e.deltaY < 0 ? 0.12 : -0.12));
                  }}
                  className="block cursor-grab active:cursor-grabbing touch-none focus:outline-none"
                />

                {/* Subtle Face / Oval Alignment Guide */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  <div className="w-[74%] h-[80%] rounded-[50%] border border-dashed border-amber-300/45 shadow-[0_0_0_999px_rgba(0,0,0,0.24)]" />
                </div>

                <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-black/75 border border-white/15 text-[10px] text-amber-200 inline-flex items-center gap-1 whitespace-nowrap">
                  <Move className="w-3 h-3" />
                  Arrastrá para centrar
                </div>
              </div>

              {/* Zoom & Reset Controls */}
              <div className="w-full max-w-xs flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2">
                <button
                  type="button"
                  onClick={() => handleZoomChange(zoom - 0.15)}
                  aria-label="Alejar zoom"
                  className="p-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <input
                  type="range"
                  aria-label="Nivel de zoom"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => handleZoomChange(Number(e.target.value))}
                  className="flex-1 accent-amber-400 cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => handleZoomChange(zoom + 0.15)}
                  aria-label="Acercar zoom"
                  className="p-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-amber-300 tabular-nums w-10 text-right">
                  {zoom.toFixed(1)}x
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setOffset({ x: 0, y: 0 });
                  }}
                  title="Centrar foto"
                  aria-label="Centrar foto"
                  className="p-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Live Dual Previews: Card + Pitch Oval */}
            <div className="space-y-4 bg-zinc-950/75 border border-zinc-800 rounded-xl p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-300 text-center">
                Vista Previa en Vivo
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`${
                    isSquare ? 'w-28 h-28' : 'w-28 h-32'
                  } rounded-lg overflow-hidden border-2 border-amber-400/80 shadow-lg bg-black relative`}
                >
                  <canvas
                    ref={cardPreviewCanvasRef}
                    width={targetWidth}
                    height={targetHeight}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-1.5 py-1 text-center">
                    <span className="text-[10px] font-display font-bold text-white uppercase truncate block">
                      {title}
                    </span>
                  </div>
                </div>
                <span className="text-[11px] text-zinc-400">
                  {mode === 'avatar' ? 'En tu Perfil' : 'En la Carta'}
                </span>
              </div>

              {mode === 'player' && (
                <div className="flex flex-col items-center gap-1.5 pt-2 border-t border-white/10">
                  <div className="w-20 h-24 rounded-[50%] overflow-hidden border-2 border-amber-400 shadow-lg bg-black relative">
                    <canvas
                      ref={ovalPreviewCanvasRef}
                      width={targetWidth}
                      height={targetHeight}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-[11px] text-zinc-400">En la Cancha 3D</span>
                </div>
              )}

              <p className="text-[11px] text-zinc-400 text-center leading-relaxed pt-1 border-t border-white/10">
                Se guarda comprimida automáticamente en WebP liviano para que puedas cargar cientos de cartas sin saturar memoria.
              </p>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-200 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!imgEl || saving || Boolean(loadError)}
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            {saving ? 'Comprimiendo...' : 'Recortar, Comprimir y Guardar'}
          </button>
        </div>
      </div>
    </div>
  );
};
