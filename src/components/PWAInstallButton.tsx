import React, { useState } from 'react';
import { MonitorDown } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold transition-colors cursor-pointer whitespace-nowrap ${
          compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-sm'
        }`}
      >
        <MonitorDown className="w-4 h-4 shrink-0" />
        Instalar App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-zinc-900 hover:bg-zinc-800 px-3 py-2 text-xs font-semibold text-amber-300 cursor-pointer"
        >
          <MonitorDown className="w-4 h-4" />
          Instalar en iPhone/iPad
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          >
            <div className="obsidian-panel w-full max-w-sm rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-xl font-bold text-white">
                Instalar en iPhone / iPad
              </h3>
              <p className="text-sm text-zinc-300 leading-relaxed">
                1. Tocá el botón <strong>Compartir</strong> en Safari.
                <br />
                2. Elegí <strong>Agregar a inicio</strong> para jugarlo como app sin conexión.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-lg bg-red-700 hover:bg-red-600 text-white text-sm font-bold cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
