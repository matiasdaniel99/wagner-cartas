import React from 'react';
import { Cloud, CloudOff, LogIn, LogOut, RefreshCw } from 'lucide-react';
import { isRunningFromLocalFile } from '../utils/standaloneDownload';

export interface CloudAccountStateProps {
  userEmail: string | null;
  userDisplayName: string | null;
  authReady: boolean;
  syncing: boolean;
  lastSyncedAt: string | null;
  cloudError: string | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSyncNow?: () => Promise<void>;
  onClearError?: () => void;
}

interface CloudAccountBarProps extends CloudAccountStateProps {
  variant?: 'compact' | 'panel';
}

export const CloudAccountBar: React.FC<CloudAccountBarProps> = ({
  userEmail,
  userDisplayName,
  authReady,
  syncing,
  lastSyncedAt,
  cloudError,
  onSignIn,
  onSignOut,
  onSyncNow,
  onClearError,
  variant = 'compact',
}) => {
  const runningLocally = isRunningFromLocalFile();

  if (variant === 'panel') {
    return (
      <section
        data-testid="settings-cloud-section"
        className="obsidian-panel rounded-2xl p-5 sm:p-6 space-y-4 border border-sky-400/35"
      >
        <div className="flex items-start gap-3">
          {userEmail ? (
            <Cloud className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <CloudOff className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
          )}
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl font-bold text-white">
              Cuenta y Guardado en la Nube
            </h2>
            <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
              {runningLocally
                ? 'Estás jugando desde el archivo offline en tu dispositivo. Al abrir la versión web podés entrar con Google para sincronizar tu álbum, La Torre, Modo Historia y mazos entre PC y celular.'
                : userEmail
                  ? 'Tu progreso (perfiles, cartas desbloqueadas, mazos, La Torre y Modo Historia) se guarda automáticamente en tu cuenta de Google.'
                  : 'Iniciá sesión con Google para respaldar tu progreso en la nube y jugar con tu mismo álbum desde el celular o la computadora.'}
            </p>
          </div>
        </div>

        {cloudError && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center justify-between gap-2">
            <span>{cloudError}</span>
            {onClearError && (
              <button
                type="button"
                onClick={onClearError}
                className="text-rose-300 underline shrink-0 cursor-pointer"
              >
                Cerrar
              </button>
            )}
          </div>
        )}

        {!runningLocally && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {userEmail ? (
              <>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-emerald-300 truncate">
                    {userDisplayName || 'Cuenta conectada'}
                  </div>
                  <div className="text-xs text-zinc-400 truncate">{userEmail}</div>
                  {lastSyncedAt && (
                    <div className="text-[11px] text-zinc-500 mt-0.5">
                      Última sincronización:{' '}
                      {new Date(lastSyncedAt).toLocaleTimeString('es-AR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {onSyncNow && (
                    <button
                      type="button"
                      data-testid="cloud-sync-now-btn"
                      disabled={syncing}
                      onClick={() => void onSyncNow()}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`}
                      />
                      {syncing ? 'Sincronizando...' : 'Sincronizar Ahora'}
                    </button>
                  )}
                  <button
                    type="button"
                    data-testid="cloud-signout-btn"
                    disabled={syncing}
                    onClick={() => void onSignOut()}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-semibold cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-zinc-400" />
                    Cerrar Sesión
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                data-testid="cloud-signin-panel-btn"
                disabled={!authReady || syncing}
                onClick={() => void onSignIn()}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-100 disabled:opacity-60 text-stone-950 text-sm font-bold shadow cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-sky-700" />
                {syncing
                  ? 'Conectando con Google...'
                  : 'Iniciar Sesión con Google'}
              </button>
            )}
          </div>
        )}
      </section>
    );
  }

  if (runningLocally) return null;

  return (
    <div className="inline-flex items-center gap-2 max-w-full">
      {userEmail ? (
        <div
          data-testid="cloud-account-connected-pill"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-400/45 text-xs text-emerald-100 shadow-lg max-w-full"
        >
          <Cloud
            className={`w-3.5 h-3.5 shrink-0 ${
              syncing ? 'text-amber-300 animate-pulse' : 'text-emerald-400'
            }`}
          />
          <span className="truncate max-w-[140px] sm:max-w-[200px] font-semibold">
            {syncing ? 'Guardando...' : userDisplayName || userEmail}
          </span>
          {onSyncNow && (
            <button
              type="button"
              onClick={() => void onSyncNow()}
              disabled={syncing}
              title="Sincronizar con la nube"
              aria-label="Sincronizar con la nube"
              className="p-1 rounded hover:bg-emerald-900/60 text-emerald-300 cursor-pointer shrink-0"
            >
              <RefreshCw
                className={`w-3 h-3 ${syncing ? 'animate-spin' : ''}`}
              />
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          data-testid="cloud-signin-compact-btn"
          disabled={!authReady || syncing}
          onClick={() => void onSignIn()}
          className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-950/90 hover:bg-zinc-900 border border-sky-400/50 text-xs font-bold text-sky-200 hover:text-white shadow-lg cursor-pointer transition-colors whitespace-nowrap disabled:opacity-60"
        >
          <Cloud className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span>{syncing ? 'Conectando...' : 'Entrar con Google'}</span>
        </button>
      )}
    </div>
  );
};
