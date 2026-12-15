import React, { useState } from 'react';
import { Coins, Download, Home, RotateCcw, Share2, Sparkles, Store, Trophy, X } from 'lucide-react';
import { getClubAssets } from '../data/assets';
import { TrackedCardProgress } from '../engine/kioscoEngine';
import { CatalogData, MatchChronicle, MatchCoinBreakdown } from '../types/game';
import { downloadElGraficoPng } from '../utils/elGraficoExport';

interface ElGraficoModalProps {
  chronicle: MatchChronicle;
  catalog: CatalogData;
  photos: Record<string, string>;
  canClaimReward?: boolean;
  claimedRewardName?: string | null;
  coinBreakdown?: MatchCoinBreakdown | null;
  trackedProgress?: TrackedCardProgress | null;
  claimableMilestonesCount?: number;
  onOpenKiosco?: () => void;
  onOpenRewardPicker?: () => void;
  onRestartMatch?: () => void;
  restartButtonLabel?: string;
  restartButtonDisabled?: boolean;
  onExitToMenu?: () => void;
  exitButtonLabel?: string;
  onClose?: () => void;
}

export const ElGraficoModal: React.FC<ElGraficoModalProps> = ({
  chronicle,
  photos,
  canClaimReward = false,
  claimedRewardName = null,
  coinBreakdown = null,
  trackedProgress = null,
  claimableMilestonesCount = 0,
  onOpenKiosco,
  onOpenRewardPicker,
  onRestartMatch,
  restartButtonLabel,
  restartButtonDisabled = false,
  onExitToMenu,
  exitButtonLabel,
  onClose,
}) => {
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  const heroClubId = chronicle.winnerClubShort === 'CARC' ? 'carc' : 'nob';
  const clubFallbackAssets = getClubAssets(heroClubId);

  const heroSrc =
    (chronicle.heroTemplateId && photos[`player:${chronicle.heroTemplateId}`]) ||
    (chronicle.heroCoachId && photos[`coach:${chronicle.heroCoachId}`]) ||
    (chronicle.heroTemplateId
      ? clubFallbackAssets.defaultPlayerPortrait
      : clubFallbackAssets.defaultCoachPortrait);

  const formattedDate = new Date(chronicle.dateIso).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const handleDownload = async () => {
    setExporting(true);
    setExportSuccess(null);
    try {
      const res = await downloadElGraficoPng({ chronicle, photos });
      if (res.ok) {
        setExportSuccess(`¡Descargada (${res.filename})! Lista para compartir por WhatsApp.`);
      }
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tapa de diario El Gráfico"
      data-testid="el-grafico-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-3 sm:p-5 overflow-y-auto"
    >
      <div className="max-w-3xl w-full my-auto space-y-3">
        {/* Authentic Aged-Paper El Gráfico Front Page */}
        <article
          className="relative rounded-md border-[5px] border-[#1d140d] shadow-[0_24px_60px_rgba(0,0,0,0.9)] p-4 sm:p-6 text-[#18110b]"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, #f6ebd1 0%, #ebd8ae 68%, #d9bf8b 100%)',
          }}
        >
          {/* Inner hairline border */}
          <div className="border-2 border-[#1d140d]/85 p-3 sm:p-5 space-y-3.5">
            {/* Close Button (Archive view) */}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar tapa de diario"
                className="absolute top-3 right-3 p-1.5 rounded-full bg-[#1d140d] text-[#f5ead0] hover:bg-[#b91c1c] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Top Newspaper Metadata Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] sm:text-xs font-serif font-bold tracking-wider uppercase border-b border-[#1d140d]/40 pb-1.5 tabular-nums">
              <span>Edición N° {String(chronicle.editionNumber).padStart(3, '0')}</span>
              <span>
                {chronicle.mode === 'draft'
                  ? 'Especial Draft 1 vs 1'
                  : chronicle.mode === 'torre'
                    ? 'Suplemento La Torre'
                    : chronicle.mode === 'historia'
                      ? 'Suplemento Modo Historia'
                      : 'Crónica Oficial'}
              </span>
              <span>{formattedDate}</span>
            </div>

            {/* Iconic EL GRÁFICO Red Masthead */}
            <header className="space-y-1">
              <div className="bg-[#b91c1c] border-2 border-[#1d140d] py-1.5 sm:py-2 text-center shadow-inner">
                <h2 className="font-display text-4xl sm:text-6xl font-black tracking-[0.06em] text-[#fef6e4] uppercase leading-none drop-shadow-[0_2px_0_#1d140d]">
                  EL GRÁFICO
                </h2>
              </div>
              {/* Club-agnostic two-tone club stripe */}
              <div className="grid grid-cols-2 h-2 border border-[#1d140d]">
                <div style={{ backgroundColor: chronicle.winnerClubPrimary || '#b91c1c' }} />
                <div style={{ backgroundColor: chronicle.winnerClubSecondary || '#111111' }} />
              </div>
            </header>

            {/* Big Newspaper Headline */}
            <div className="text-center border-b-2 border-[#1d140d] pb-2.5">
              <h3 className="font-display text-2xl sm:text-4xl font-black uppercase leading-tight tracking-tight text-[#140e09]">
                {chronicle.headline}
              </h3>
              <p className="font-serif italic text-xs sm:text-sm text-[#3d2a1a] mt-1 max-w-2xl mx-auto">
                {chronicle.subheadline}
              </p>
            </div>

            {/* Editorial Core: Data-First Stats + Framed Sepia Hero Photo */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
              {/* Left Column: Compact Framed Photo */}
              <figure className="md:col-span-4 bg-[#1d140d] p-2 flex flex-col justify-between shadow-md">
                <div className="aspect-[4/4.2] w-full overflow-hidden bg-stone-900">
                  <img
                    src={heroSrc}
                    alt={chronicle.heroTitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                    style={{ filter: 'sepia(0.28) contrast(1.06)' }}
                  />
                </div>
                <figcaption className="pt-1.5 pb-0.5 text-center font-serif text-[11px] font-bold text-[#f5ead0] leading-tight">
                  {chronicle.heroTitle}
                </figcaption>
              </figure>

              {/* Right Column: Official Scoreboard & Match Data Ledger */}
              <div className="md:col-span-8 flex flex-col gap-2.5">
                {/* Scoreboard Box */}
                <div className="rounded border-2 border-[#1d140d] bg-[#e6d0a1] px-3 py-2 tabular-nums">
                  <div className="text-[10px] font-serif font-bold uppercase tracking-widest text-[#7f1d1d] text-center mb-1">
                    Marcador Final · Puntos de Gol Restantes
                  </div>
                  <div className="grid grid-cols-11 items-center gap-1">
                    <div className="col-span-4 text-left">
                      <div className="font-display text-base sm:text-lg font-black uppercase leading-none truncate">
                        {chronicle.playerName}
                      </div>
                      <div className="text-[11px] font-serif text-[#3d2a1a] leading-tight mt-0.5">
                        {chronicle.playerClubName}
                      </div>
                      <div className="text-[10px] font-serif text-[#5c4028] leading-tight">
                        DT {chronicle.playerCoachName} · {chronicle.playerSeasonLabel}
                      </div>
                    </div>

                    <div className="col-span-3 text-center">
                      <span className="inline-block font-display text-2xl sm:text-3xl font-black text-[#b91c1c] tracking-tight">
                        {chronicle.playerRemainingGol} - {chronicle.rivalRemainingGol}
                      </span>
                    </div>

                    <div className="col-span-4 text-right">
                      <div className="font-display text-base sm:text-lg font-black uppercase leading-none truncate">
                        {chronicle.rivalName}
                      </div>
                      <div className="text-[11px] font-serif text-[#3d2a1a] leading-tight mt-0.5">
                        {chronicle.rivalClubName}
                      </div>
                      <div className="text-[10px] font-serif text-[#5c4028] leading-tight">
                        DT {chronicle.rivalCoachName} · {chronicle.rivalSeasonLabel}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Match Ledger Table */}
                <div className="flex-1 border-2 border-[#1d140d] bg-[#f9f1de] overflow-hidden tabular-nums">
                  <div className="bg-[#1d140d] text-[#f5ead0] px-3 py-1 text-[11px] font-serif font-bold uppercase tracking-wider">
                    Planilla Oficial y Datos del Partido
                  </div>
                  <dl className="divide-y divide-[#1d140d]/15 text-xs font-serif">
                    <div className="flex items-center justify-between gap-2 px-3 py-1.5">
                      <dt className="font-bold text-[#5c4028]">Ganador Oficial</dt>
                      <dd className="font-bold text-[#140e09] text-right">
                        {chronicle.winnerName} ({chronicle.winnerClubShort})
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 px-3 py-1.5">
                      <dt className="font-bold text-[#5c4028]">Duración</dt>
                      <dd className="font-bold text-[#140e09] text-right">
                        {chronicle.turns} turnos
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 px-3 py-1.5">
                      <dt className="font-bold text-[#5c4028]">Goles Directos al Arco</dt>
                      <dd className="font-bold text-[#140e09] text-right">
                        {chronicle.playerName}: {chronicle.playerDamageDealt} ·{' '}
                        {chronicle.rivalName}: {chronicle.rivalDamageDealt}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 px-3 py-1.5">
                      <dt className="font-bold text-[#5c4028]">Cartas Convocadas</dt>
                      <dd className="font-bold text-[#140e09] text-right">
                        {chronicle.playerName}: {chronicle.playerCardsPlayed} ·{' '}
                        {chronicle.rivalName}: {chronicle.rivalCardsPlayed}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-3 px-3 py-1.5">
                      <dt className="font-bold text-[#5c4028] shrink-0">Figuras en la Red</dt>
                      <dd className="font-bold text-[#140e09] text-right leading-snug">
                        {chronicle.topScorerSummary}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>

            {/* Spicy Pull-Quote Callout */}
            <div className="bg-[#1d140d] border-2 border-[#b91c1c] px-4 py-2 text-center">
              <div className="text-[10px] font-serif font-bold uppercase tracking-[0.2em] text-amber-300">
                La Frase Picante
              </div>
              <blockquote className="font-serif italic font-bold text-sm sm:text-base text-[#fef6e4] mt-0.5">
                {chronicle.piquantQuote}
              </blockquote>
            </div>

            {/* Editorial Summary */}
            <p className="font-serif text-xs sm:text-sm text-[#24180f] leading-relaxed">
              {chronicle.summaryParagraph}
            </p>
          </div>
        </article>

        {/* Export Feedback */}
        {exportSuccess && (
          <div className="px-4 py-2 rounded-xl bg-emerald-950/95 border border-emerald-500/60 text-emerald-200 text-xs font-semibold text-center">
            {exportSuccess}
          </div>
        )}

        {claimedRewardName && (
          <div className="px-4 py-2 rounded-xl bg-amber-950/85 border border-amber-400/60 text-amber-200 text-xs font-bold text-center flex items-center justify-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            Carta desbloqueada para tu colección: {claimedRewardName}
          </div>
        )}

        {coinBreakdown && (
          <div
            data-testid="el-grafico-kiosco-summary"
            className="rounded-xl bg-[#181022]/95 border border-[#d4af37]/60 px-4 py-3 text-xs text-amber-100 space-y-2 shadow-xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-display text-sm font-black uppercase tracking-wide text-amber-300">
                <Coins className="w-4 h-4 text-amber-400 shrink-0" />
                {coinBreakdown.totalAwarded > 0
                  ? `+${coinBreakdown.totalAwarded} Monedas del Kiosco`
                  : '0 Monedas ganadas en este modo'}
              </div>
              <span className="text-[11px] font-bold text-zinc-300">
                {coinBreakdown.reasonLabel}
              </span>
            </div>

            {coinBreakdown.eligible && coinBreakdown.totalAwarded > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-200 text-[11px] font-semibold tabular-nums">
                  Base partido: +{coinBreakdown.baseCoins}
                </span>
                {coinBreakdown.firstWinBonus > 0 && (
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-[11px] font-semibold tabular-nums">
                    {coinBreakdown.firstWinLabel ?? 'Primera Victoria'}: +{coinBreakdown.firstWinBonus}
                  </span>
                )}
                {coinBreakdown.storyClubBonus > 0 && (
                  <span className="px-2 py-0.5 rounded bg-violet-500/15 border border-violet-400/40 text-violet-200 text-[11px] font-semibold tabular-nums">
                    {coinBreakdown.storyClubLabel ?? 'Club Historia Completo'}: +{coinBreakdown.storyClubBonus}
                  </span>
                )}
              </div>
            ) : (
              <p className="text-[11px] text-zinc-300">
                {coinBreakdown.reasonLabel}
              </p>
            )}

            {(trackedProgress || claimableMilestonesCount > 0) && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
                <div className="text-[11px] text-zinc-200">
                  {trackedProgress ? (
                    <span>
                      Seguimiento <strong className="text-amber-300">{trackedProgress.card.name}</strong>:{' '}
                      {trackedProgress.readyToRedeem
                        ? '¡Lista para canjear en el Kiosco!'
                        : `${trackedProgress.coins}/${trackedProgress.price} Monedas`}
                    </span>
                  ) : (
                    <span>
                      Tenés <strong className="text-emerald-300">{claimableMilestonesCount}</strong>{' '}
                      {claimableMilestonesCount === 1 ? 'hito listo' : 'hitos listos'} para reclamar.
                    </span>
                  )}
                </div>
                {onOpenKiosco && (
                  <button
                    type="button"
                    data-testid="el-grafico-open-kiosco-btn"
                    onClick={onOpenKiosco}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 text-[11px] font-black uppercase tracking-wider cursor-pointer"
                  >
                    <Store className="w-3.5 h-3.5" />
                    Ir al Kiosco
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Modal Action Strip */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-2.5">
          {canClaimReward && !claimedRewardName && onOpenRewardPicker && (
            <button
              type="button"
              data-testid="open-reward-picker-btn"
              onClick={onOpenRewardPicker}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:brightness-110 text-stone-950 font-display text-sm font-black uppercase tracking-wider shadow-[0_0_24px_rgba(250,204,21,0.55)] cursor-pointer text-center"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              Elegir Recompensa (1 de 16)
            </button>
          )}

          <button
            type="button"
            disabled={exporting}
            onClick={handleDownload}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 border border-emerald-300/60 text-white font-display text-sm font-bold uppercase tracking-wider shadow-xl cursor-pointer disabled:opacity-60 text-center"
          >
            <Download className="w-4 h-4 shrink-0" />
            <Share2 className="w-4 h-4 shrink-0 hidden sm:inline" />
            {exporting ? 'Generando imagen...' : 'Descargar Tapa (.png) para WhatsApp'}
          </button>

          {onRestartMatch && (
            <button
              type="button"
              disabled={restartButtonDisabled}
              onClick={onRestartMatch}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-amber-900/70 disabled:text-amber-200 text-black font-display text-sm font-bold uppercase tracking-wider shadow-xl cursor-pointer disabled:cursor-default"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              {restartButtonLabel ?? 'Jugar Revancha'}
            </button>
          )}

          {onExitToMenu && (
            <button
              type="button"
              data-testid="el-grafico-exit-btn"
              onClick={onExitToMenu}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 font-display text-sm font-bold uppercase tracking-wider shadow-xl cursor-pointer"
            >
              <Home className="w-4 h-4 shrink-0" />
              {exitButtonLabel ??
                (chronicle.mode === 'historia' ? 'Volver a la Historia' : 'Menú Principal')}
            </button>
          )}

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 font-display text-sm sm:text-base font-bold uppercase tracking-wider shadow-xl cursor-pointer"
            >
              Cerrar
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
