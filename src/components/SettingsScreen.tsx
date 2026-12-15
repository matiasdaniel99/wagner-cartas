import React, { useState } from 'react';
import {
  ArrowLeft,
  Download,
  HardDriveDownload,
  HeartHandshake,
  KeyRound,
  LockKeyhole,
  Music,
  RotateCcw,
  SkipForward,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { WAGNER_COMMUNITY } from '../data/communityLinks';
import { FullBackupPayload, GameSettings, Profile } from '../types/game';
import { getWagnerTheme } from '../utils/clubTheme';
import {
  DEFAULT_MENU_MUSIC_VOLUME,
  MENU_MUSIC_TRACKS,
  MenuMusicSnapshot,
  menuMusicPlayer,
} from '../utils/menuMusic';
import {
  downloadStandaloneGameHtml,
  getStandaloneFilename,
  isRunningFromLocalFile,
} from '../utils/standaloneDownload';
import { CloudAccountBar, CloudAccountStateProps } from './CloudAccountBar';
import {
  CommunityChannelsGrid,
  CommunityLegalAndSaveNotices,
  QuickFeedbackForm,
} from './CommunitySupportModal';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsScreenProps {
  settings: GameSettings;
  profile: Profile;
  photoCount: number;
  cloudAccount?: CloudAccountStateProps;
  onUpdateSettings: (next: GameSettings) => Promise<void>;
  onExportBackup: () => Promise<FullBackupPayload>;
  onImportBackup: (payload: FullBackupPayload) => Promise<void>;
  onOpenEditor?: () => void;
  onResetCurrentProfile: () => Promise<void>;
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  profile,
  photoCount,
  cloudAccount,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onOpenEditor,
  onResetCurrentProfile,
  onBack,
}) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [downloadingHtml, setDownloadingHtml] = useState(false);
  const [musicSnapshot, setMusicSnapshot] = useState<MenuMusicSnapshot>(() =>
    menuMusicPlayer.getSnapshot(),
  );
  const theme = getWagnerTheme();

  React.useEffect(() => menuMusicPlayer.subscribe(setMusicSnapshot), []);

  const runningLocally = isRunningFromLocalFile();

  const showInfo = (msg: string) => {
    setErrorMsg(null);
    setFeedback(msg);
  };

  const handleDownloadGameForPc = async () => {
    setDownloadingHtml(true);
    try {
      const filename = await downloadStandaloneGameHtml({
        includeCurrentProgress: true,
      });
      showInfo(
        `¡Listo! Se descargó "${filename}". Podés abrirlo en tu PC o pasarlo al celular para jugar sin internet.`,
      );
    } catch {
      setErrorMsg('No se pudo generar la descarga del juego. Intentá nuevamente.');
    } finally {
      setDownloadingHtml(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPassword.trim() !== settings.editorPassword) {
      setFeedback(null);
      setErrorMsg('La contraseña actual es incorrecta.');
      return;
    }
    const trimmed = newPassword.trim();
    if (trimmed.length < 3) {
      setFeedback(null);
      setErrorMsg('La nueva contraseña debe tener al menos 3 caracteres.');
      return;
    }
    if (trimmed !== confirmPassword.trim()) {
      setFeedback(null);
      setErrorMsg('Las contraseñas nuevas no coinciden.');
      return;
    }
    await onUpdateSettings({ ...settings, editorPassword: trimmed });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    showInfo('Contraseña del Editor actualizada correctamente.');
  };

  const handleDownloadBackup = async () => {
    const payload = await onExportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wagner-cartas-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showInfo('Copia de seguridad descargada con perfiles, mazos, cartas y fotografías.');
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as FullBackupPayload;
      await onImportBackup(parsed);
      showInfo('Copia de seguridad restaurada correctamente.');
    } catch {
      setErrorMsg('No se pudo importar el archivo. Verificá que sea un respaldo JSON válido.');
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f5efe6] flex flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-10 py-3.5 sm:py-4 border-b border-white/10 bg-zinc-950">
        <div className="min-w-0">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white uppercase">
            Configuración y Respaldo Local
          </h1>
          <p className="text-xs text-zinc-400">
            Almacenamiento IndexedDB · {photoCount} fotografías disponibles (integradas y locales)
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-sm font-medium text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver
        </button>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 sm:space-y-6">
        {feedback && (
          <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-sm font-semibold">
            {feedback}
          </div>
        )}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-sm font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Cloud Account & Sync */}
        {cloudAccount && <CloudAccountBar variant="panel" {...cloudAccount} />}

        {/* Standalone PC Download & PWA Install */}
        <section className="obsidian-panel rounded-2xl p-6 space-y-4 border border-amber-400/35">
          <div className="flex items-start gap-3">
            <HardDriveDownload className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Jugar Sin Internet en tu Celular o PC (Archivo Offline)
              </h2>
              <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                {runningLocally
                  ? 'Ya estás jugando desde el archivo guardado en tu dispositivo. Podés descargar una copia actualizada con tus cartas y fotos actuales.'
                  : `Descargá un único archivo llamado ${getStandaloneFilename(profile.clubId)} (incluye tus perfiles, cartas y fotos actuales). Podés abrirlo directo en tu PC o pasarlo al celular para jugar sin internet.`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={downloadingHtml}
              onClick={handleDownloadGameForPc}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl disabled:opacity-60 text-sm font-bold cursor-pointer ${theme.primaryBtn}`}
            >
              <HardDriveDownload className="w-4 h-4" />
              {downloadingHtml
                ? 'Preparando archivo...'
                : runningLocally
                  ? 'Guardar Copia Offline (.html)'
                  : 'Descargar Juego Offline (.html)'}
            </button>
            <PWAInstallButton />
          </div>
        </section>

        {/* Audio Toggle & Stadium Ambient Volume */}
        <section className="obsidian-panel rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {settings.soundEnabled ? (
                <Volume2 className="w-6 h-6 text-amber-400" />
              ) : (
                <VolumeX className="w-6 h-6 text-zinc-500" />
              )}
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Efectos de Sonido
                </h2>
                <p className="text-xs text-zinc-400">
                  Cartas, choques, habilidades, pitazos y festejos de gol
                </p>
              </div>
            </div>
            <button
              type="button"
              data-testid="settings-sound-toggle"
              onClick={() =>
                onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
              }
              className={`px-5 py-2.5 rounded-lg text-sm font-bold cursor-pointer ${
                settings.soundEnabled
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
              }`}
            >
              {settings.soundEnabled ? 'Activado' : 'Silenciado'}
            </button>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-amber-200">
                  Ambiente Continuo de Tribuna
                </h3>
                <p className="text-xs text-zinc-400">
                  Murmullo real de estadio de fondo durante los partidos
                </p>
              </div>
              <button
                type="button"
                data-testid="ambient-toggle-btn"
                disabled={!settings.soundEnabled}
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    ambientEnabled: !(settings.ambientEnabled ?? true),
                  })
                }
                className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-45 ${
                  (settings.ambientEnabled ?? true) && settings.soundEnabled
                    ? 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                }`}
              >
                {(settings.ambientEnabled ?? true) ? 'Encendido' : 'Apagado'}
              </button>
            </div>

            <div className="flex items-center gap-3">
              <label
                htmlFor="ambient-volume-slider"
                className="text-xs font-semibold text-zinc-300 whitespace-nowrap"
              >
                Volumen de cancha:
              </label>
              <input
                id="ambient-volume-slider"
                data-testid="ambient-volume-slider"
                type="range"
                min={0}
                max={100}
                step={5}
                disabled={!settings.soundEnabled || !(settings.ambientEnabled ?? true)}
                value={Math.round((settings.ambientVolume ?? 0.45) * 100)}
                onChange={(e) => {
                  const pct = Number(e.target.value);
                  void onUpdateSettings({
                    ...settings,
                    ambientVolume: Math.max(0, Math.min(1, pct / 100)),
                  });
                }}
                className="flex-1 accent-amber-400 cursor-pointer disabled:opacity-40"
              />
              <span
                data-testid="ambient-volume-value"
                className="w-11 text-right font-mono text-xs font-bold text-amber-300 tabular-nums"
              >
                {Math.round((settings.ambientVolume ?? 0.45) * 100)}%
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Music className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <h3 className="text-sm font-bold text-amber-200">
                    Música de Menús ({MENU_MUSIC_TRACKS.length} temas en loop)
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Canciones argentinas de fondo mientras navegás por los menús (se pausan en partido)
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="settings-menu-music-toggle"
                disabled={!settings.soundEnabled}
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    menuMusicEnabled: !(settings.menuMusicEnabled ?? true),
                  })
                }
                className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-45 ${
                  (settings.menuMusicEnabled ?? true) && settings.soundEnabled
                    ? 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                }`}
              >
                {(settings.menuMusicEnabled ?? true) ? 'Encendida' : 'Apagada'}
              </button>
            </div>

            <div className="flex items-center gap-3">
              <label
                htmlFor="menu-music-volume-slider"
                className="text-xs font-semibold text-zinc-300 whitespace-nowrap"
              >
                Volumen de música:
              </label>
              <input
                id="menu-music-volume-slider"
                data-testid="menu-music-volume-slider"
                type="range"
                min={0}
                max={100}
                step={5}
                disabled={!settings.soundEnabled || !(settings.menuMusicEnabled ?? true)}
                value={Math.round(
                  (settings.menuMusicVolume ?? DEFAULT_MENU_MUSIC_VOLUME) * 100,
                )}
                onChange={(e) => {
                  const pct = Number(e.target.value);
                  void onUpdateSettings({
                    ...settings,
                    menuMusicVolume: Math.max(0, Math.min(1, pct / 100)),
                  });
                }}
                className="flex-1 accent-amber-400 cursor-pointer disabled:opacity-40"
              />
              <span
                data-testid="menu-music-volume-value"
                className="w-11 text-right font-mono text-xs font-bold text-amber-300 tabular-nums"
              >
                {Math.round(
                  (settings.menuMusicVolume ?? DEFAULT_MENU_MUSIC_VOLUME) * 100,
                )}
                %
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label
                htmlFor="menu-music-track-select"
                className="text-xs font-semibold text-zinc-300"
              >
                Tema en reproducción:
              </label>
              <select
                id="menu-music-track-select"
                data-testid="menu-music-track-select"
                disabled={!settings.soundEnabled || !(settings.menuMusicEnabled ?? true)}
                value={musicSnapshot.trackIndex}
                onChange={(e) => menuMusicPlayer.selectTrack(Number(e.target.value))}
                className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/15 text-xs text-white focus:outline-none focus:border-amber-400 disabled:opacity-45"
              >
                {MENU_MUSIC_TRACKS.map((track, idx) => (
                  <option key={track.id} value={idx}>
                    {idx + 1}. {track.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                data-testid="settings-menu-music-next-btn"
                disabled={!settings.soundEnabled || !(settings.menuMusicEnabled ?? true)}
                onClick={() => menuMusicPlayer.nextTrack()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-400/40 text-amber-200 text-xs font-semibold cursor-pointer disabled:opacity-45"
              >
                <SkipForward className="w-3.5 h-3.5" />
                Siguiente tema
              </button>
            </div>
          </div>
        </section>

        {/* Comunidad, Contacto y Apoyo */}
        <section
          data-testid="settings-community-section"
          className="obsidian-panel rounded-2xl p-5 sm:p-6 space-y-4 border border-amber-400/25"
        >
          <div className="flex items-start gap-3">
            <HeartHandshake className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Comunidad, Contacto y Apoyo
              </h2>
              <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                {WAGNER_COMMUNITY.creatorSoloNote}
              </p>
            </div>
          </div>

          <CommunityChannelsGrid />

          <QuickFeedbackForm />

          <CommunityLegalAndSaveNotices />
        </section>

        {/* Backup Export & Import */}
        <section className="obsidian-panel rounded-2xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Copia de Seguridad (Exportar / Restaurar)
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              {onOpenEditor
                ? 'Respaldá tus 3 perfiles, estadísticas, mazos, cartas editadas y todas las fotografías cargadas en un único archivo para futuras actualizaciones o cambio de dispositivo.'
                : 'Respaldá tus 3 perfiles, estadísticas, progreso en La Torre y mazos en un único archivo para futuras actualizaciones o cambio de dispositivo.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold cursor-pointer ${theme.primaryBtn}`}
            >
              <Download className="w-4 h-4" />
              Exportar Respaldo (.json)
            </button>

            <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white text-sm font-semibold cursor-pointer">
              <Upload className="w-4 h-4 text-amber-400" />
              Importar Respaldo (.json)
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleFileImport}
                className="sr-only"
              />
            </label>
          </div>
        </section>

        {/* Protected Card & Photo Editor (only shown when editor flag is enabled) */}
        {onOpenEditor && (
          <>
            <section className="obsidian-panel rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 border border-white/10">
              <div className="flex items-start gap-3 max-w-lg">
                <LockKeyhole className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                    Editor Protegido de Cartas y Fotos
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Personalizá retratos, nombres, valores y frases históricas con tu contraseña de administrador.
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="open-editor-from-settings-btn"
                onClick={onOpenEditor}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-amber-400/50 text-amber-300 text-sm font-bold cursor-pointer"
              >
                <LockKeyhole className="w-4 h-4" />
                Abrir Editor
              </button>
            </section>

            {/* Editor Password */}
            <form
              onSubmit={handleSavePassword}
              className="obsidian-panel rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-5 h-5 text-amber-400" />
                <div>
                  <h2 className="font-display text-xl font-bold text-white">
                    Cambiar Contraseña del Editor
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Por seguridad, ingresá tu contraseña actual para definir una nueva clave.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="current-editor-password"
                    className="block text-xs font-semibold text-zinc-300 mb-1"
                  >
                    Contraseña actual
                  </label>
                  <input
                    id="current-editor-password"
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="new-editor-password"
                    className="block text-xs font-semibold text-zinc-300 mb-1"
                  >
                    Nueva contraseña
                  </label>
                  <input
                    id="new-editor-password"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="confirm-editor-password"
                    className="block text-xs font-semibold text-zinc-300 mb-1"
                  >
                    Confirmar nueva
                  </label>
                  <input
                    id="confirm-editor-password"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold cursor-pointer"
                >
                  Actualizar Clave
                </button>
              </div>
            </form>
          </>
        )}

        {/* Reset Current Profile */}
        <section className="obsidian-panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Reiniciar Perfil Activo ({profile.name})
            </h2>
            <p className="text-xs text-zinc-400">
              {onOpenEditor
                ? 'Elimina el progreso de este perfil sin afectar los demás perfiles ni las fotos del Editor.'
                : 'Elimina el progreso de este perfil sin afectar los demás perfiles guardados.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-900 hover:bg-red-900/60 border border-red-700/50 text-red-300 text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reiniciar Perfil
          </button>
        </section>
      </main>

      {confirmReset && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="obsidian-panel max-w-md w-full rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-2xl font-bold text-white">
              Confirmar reinicio de {profile.name}
            </h3>
            <p className="text-sm text-zinc-300">
              Volverás a la selección inicial de perfiles. ¿Deseás continuar?
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-200 text-sm font-medium cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={async () => {
                  setConfirmReset(false);
                  await onResetCurrentProfile();
                }}
                className="px-4 py-2 rounded-lg bg-red-700 text-white text-sm font-bold cursor-pointer"
              >
                Reiniciar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
