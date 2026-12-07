import React, { useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Castle,
  Flame,
  Layers,
  Newspaper,
  Trophy,
} from 'lucide-react';
import { STORY_DECADES } from '../engine/storyEngine';
import { TUTORIAL_TROPHY } from '../engine/tutorialEngine';
import { CatalogData, MatchChronicle, Profile } from '../types/game';
import { getWagnerTheme } from '../utils/clubTheme';
import { ElGraficoModal } from './ElGraficoModal';
import { StoryTrophySvg } from './StoryTrophySvg';

interface StatsScreenProps {
  catalog: CatalogData;
  profile: Profile;
  photos: Record<string, string>;
  onBack: () => void;
}

export const StatsScreen: React.FC<StatsScreenProps> = ({
  catalog,
  profile,
  photos,
  onBack,
}) => {
  const [selectedChronicle, setSelectedChronicle] = useState<MatchChronicle | null>(
    null,
  );
  const theme = getWagnerTheme();
  const totalSeasons = catalog.seasons.length;
  const totalCleared = catalog.seasons.filter((s) =>
    profile.towerClearedSeasonIds.includes(s.id),
  ).length;
  const winRate =
    profile.stats.matchesPlayed > 0
      ? Math.round((profile.stats.wins / profile.stats.matchesPlayed) * 100)
      : 0;
  const chronicles = (profile.chronicles ?? []).slice(0, 10);

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f5efe6] flex flex-col">
      <header className="flex items-center justify-between px-6 lg:px-10 py-4 border-b border-amber-500/20 bg-zinc-950">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-700 text-stone-950 font-display text-xl font-black flex items-center justify-center shadow">
            W
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white uppercase">
              Estadísticas y Crónicas · {profile.name}
            </h1>
            <p className="text-xs text-zinc-400">
              Wagner Cartas · Historial competitivo y archivo de El Gráfico
            </p>
          </div>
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

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-8 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 tabular-nums">
          <div className="obsidian-panel rounded-2xl p-5">
            <div className="flex items-center gap-2 text-xs text-zinc-400 uppercase font-semibold">
              <BarChart3 className="w-4 h-4 text-sky-400" />
              Partidas Jugadas
            </div>
            <div className="font-display text-4xl font-bold text-white mt-2">
              {profile.stats.matchesPlayed}
            </div>
            <div className="text-xs text-zinc-400 mt-1">
              {profile.stats.wins}G · {profile.stats.losses}P · {profile.stats.draws}E
            </div>
          </div>

          <div className="obsidian-panel rounded-2xl p-5">
            <div className="flex items-center gap-2 text-xs text-zinc-400 uppercase font-semibold">
              <Trophy className="w-4 h-4 text-amber-400" />
              Efectividad
            </div>
            <div className="font-display text-4xl font-bold text-amber-400 mt-2">
              {winRate}%
            </div>
            <div className="text-xs text-zinc-400 mt-1">Porcentaje de victorias</div>
          </div>

          <div className="obsidian-panel rounded-2xl p-5">
            <div className="flex items-center gap-2 text-xs text-zinc-400 uppercase font-semibold">
              <Castle className="w-4 h-4 text-emerald-400" />
              La Torre
            </div>
            <div className="font-display text-4xl font-bold text-emerald-400 mt-2">
              {totalCleared}/{totalSeasons}
            </div>
            <div className="text-xs text-zinc-400 mt-1">Temporadas superadas</div>
          </div>

          <div className="obsidian-panel rounded-2xl p-5">
            <div className="flex items-center gap-2 text-xs text-zinc-400 uppercase font-semibold">
              <Flame className={`w-4 h-4 ${theme.accentText}`} />
              Daño al Rival
            </div>
            <div className="font-display text-4xl font-bold text-white mt-2">
              {profile.stats.totalDamageDealt}
            </div>
            <div className="text-xs text-zinc-400 mt-1">
              {profile.stats.totalCardsPlayed} cartas jugadas
            </div>
          </div>
        </div>

        {/* Vitrina de Trofeos (Debut Guiado + Modo Historia) */}
        <section
          aria-label="Vitrina de Trofeos"
          data-testid="trophy-showcase"
          className="obsidian-panel rounded-2xl p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Trophy className="w-5 h-5 text-amber-400" />
              <h2 className="font-display text-2xl font-bold text-white">
                Vitrina de Trofeos
              </h2>
            </div>
            <span className="text-xs text-zinc-400 tabular-nums">
              {(profile.tutorialTrophyUnlocked ? 1 : 0) +
                (profile.storyCampaign?.unlockedTrophyIds.length ?? 0)}
              /{1 + STORY_DECADES.length} trofeos conquistados
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {/* Copa Debutante del Potrero (Tutorial) */}
            <div
              className={`rounded-xl border p-3 text-center flex flex-col items-center gap-2 ${
                profile.tutorialTrophyUnlocked
                  ? 'bg-amber-950/35 border-amber-400/60'
                  : 'bg-zinc-950/60 border-zinc-800 opacity-75'
              }`}
            >
              <StoryTrophySvg
                decade="debut"
                unlocked={Boolean(profile.tutorialTrophyUnlocked)}
                size={64}
              />
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Debut Guiado
                </div>
                <div className="font-display text-xs font-bold text-white leading-tight mt-0.5">
                  {TUTORIAL_TROPHY.name}
                </div>
              </div>
            </div>

            {STORY_DECADES.map((dec) => {
              const unlocked = Boolean(
                profile.storyCampaign?.unlockedTrophyIds.includes(dec.trophy.id),
              );
              return (
                <div
                  key={dec.trophy.id}
                  className={`rounded-xl border p-3 text-center flex flex-col items-center gap-2 ${
                    unlocked
                      ? 'bg-amber-950/30 border-amber-400/50'
                      : 'bg-zinc-950/60 border-zinc-800 opacity-70'
                  }`}
                >
                  <StoryTrophySvg
                    decade={dec.decade}
                    unlocked={unlocked}
                    size={64}
                  />
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      {dec.eraLabel}
                    </div>
                    <div className="font-display text-xs font-bold text-white leading-tight mt-0.5">
                      {dec.trophy.name}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Crónicas Históricas (Últimos 10 Partidos) */}
        <section
          aria-label="Crónicas Históricas de El Gráfico"
          data-testid="chronicles-archive"
          className="obsidian-panel rounded-2xl p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Newspaper className="w-5 h-5 text-amber-400" />
              <h2 className="font-display text-2xl font-bold text-white">
                Crónicas Históricas · El Gráfico
              </h2>
            </div>
            <span className="text-xs text-zinc-400 tabular-nums">
              Últimos {chronicles.length}/10 partidos guardados
            </span>
          </div>

          {chronicles.length === 0 ? (
            <div className="py-8 text-center text-sm text-zinc-400">
              Todavía no tenés portadas archivadas. Terminá cualquier partido (Amistoso, La Torre o Draft 1v1) para guardar su tapa de El Gráfico y descargarla para WhatsApp.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {chronicles.map((chron) => {
                const dateStr = new Date(chron.dateIso).toLocaleDateString('es-AR', {
                  day: '2-digit',
                  month: 'short',
                });
                return (
                  <div
                    key={chron.id}
                    className="rounded-xl bg-[#f3e6c8] text-[#18110b] border-2 border-[#1d140d] p-4 flex flex-col justify-between gap-3 shadow-md"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-serif font-bold uppercase tracking-wider text-[#7f1d1d]">
                        <span>
                          EL GRÁFICO · N° {String(chron.editionNumber).padStart(3, '0')}
                        </span>
                        <span>
                          {chron.mode === 'draft'
                            ? 'Draft 1v1'
                            : chron.mode === 'torre'
                              ? 'La Torre'
                              : chron.mode === 'historia'
                                ? 'Modo Historia'
                                : 'Amistoso'}{' '}
                          · {dateStr}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-black uppercase leading-tight">
                        {chron.headline}
                      </h3>
                      <p className="text-xs font-serif text-[#3d2a1a] line-clamp-2">
                        {chron.playerName} ({chron.playerRemainingGol}) vs{' '}
                        {chron.rivalName} ({chron.rivalRemainingGol}) · {chron.turns} turnos
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#1d140d]/20">
                      <span className="text-[11px] font-serif italic text-[#47311e] truncate">
                        Ganador: {chron.winnerName}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedChronicle(chron)}
                        className="px-3 py-1.5 rounded-lg bg-[#1d140d] hover:bg-[#332317] text-[#fef6e4] text-xs font-bold uppercase tracking-wider cursor-pointer shrink-0"
                      >
                        Ver Tapa / WhatsApp
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="obsidian-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-white">
              Historial de Partidos Recientes
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400 tabular-nums">
              <Layers className="w-4 h-4" />
              {profile.unlockedCardIds.length} cartas obtenidas
            </span>
          </div>

          {profile.matchHistory.length === 0 ? (
            <div className="py-10 text-center text-sm text-zinc-400">
              Todavía no registraste partidos finalizados con este perfil. ¡Entrá a Jugar o La Torre para sumar tu primer triunfo!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-white/10 text-zinc-400 uppercase">
                    <th className="py-2.5 pr-4">Modo</th>
                    <th className="py-2.5 pr-4">Rival</th>
                    <th className="py-2.5 pr-4">Resultado</th>
                    <th className="py-2.5 pr-4">Turnos</th>
                    <th className="py-2.5">Gol Restante</th>
                  </tr>
                </thead>
                <tbody>
                  {profile.matchHistory.slice(0, 15).map((entry) => {
                    const rivalSeason = catalog.seasons.find(
                      (s) => s.id === entry.rivalSeasonId,
                    );
                    return (
                      <tr
                        key={entry.id}
                        className="border-b border-white/5 text-zinc-200"
                      >
                        <td className="py-3 pr-4 font-semibold">
                          {entry.mode === 'torre'
                            ? 'La Torre'
                            : entry.mode === 'draft'
                              ? 'Draft 1v1'
                              : entry.mode === 'historia'
                                ? 'Modo Historia'
                                : 'Amistoso'}
                        </td>
                        <td className="py-3 pr-4">
                          {entry.mode === 'draft'
                            ? `DT ${entry.rivalCoachName}`
                            : `${rivalSeason?.label ?? ''} · ${entry.rivalCoachName}`}
                        </td>
                        <td className="py-3 pr-4 font-bold">
                          {entry.result === 'victory' ? (
                            <span className="text-emerald-400">Victoria</span>
                          ) : entry.result === 'draw' ? (
                            <span className="text-amber-300">Empate</span>
                          ) : (
                            <span className="text-red-400">Derrota</span>
                          )}
                        </td>
                        <td className="py-3 pr-4">{entry.turns}</td>
                        <td className="py-3">{entry.remainingGol}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {selectedChronicle && (
        <ElGraficoModal
          chronicle={selectedChronicle}
          catalog={catalog}
          photos={photos}
          onClose={() => setSelectedChronicle(null)}
        />
      )}
    </div>
  );
};
