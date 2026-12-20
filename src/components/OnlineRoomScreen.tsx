import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Coins,
  Copy,
  Globe,
  Layers,
  Link2,
  LogIn,
  Play,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import { getClubAssets } from '../data/assets';
import { findAnyCoach, findAnyPlayableCard } from '../data/kioscoCatalog';
import {
  getOnlineDeckOptions,
  isValidRoomCode,
  normalizeRoomCode,
  ONLINE_TURN_SECONDS,
  OnlineDeckOption,
  OnlineRoomPrivateState,
  OnlineRoomPublicDoc,
} from '../engine/onlineRoomEngine';
import {
  cancelWaitingOnlineRoom,
  createOnlineRoom,
  fetchOnlinePrivateState,
  findActiveOnlineRoomsForUser,
  joinOnlineRoomByCode,
  subscribeToOnlinePrivateState,
  subscribeToOnlineRoom,
  toggleOnlineReady,
  updateOnlineLobbyDeck,
} from '../services/onlineRoomService';
import { CatalogData, Profile } from '../types/game';
import { getClubTheme } from '../utils/clubTheme';
import { resolveCoachFallbackPortrait, resolveCoachPortrait } from '../utils/portraitResolver';
import { soundFx } from '../utils/soundFx';
import { isRunningFromLocalFile } from '../utils/standaloneDownload';
import { CloudAccountStateProps } from './CloudAccountBar';
import { ClubCrest } from './ClubCrest';

interface OnlineRoomScreenProps {
  catalog: CatalogData;
  profile: Profile;
  photos: Record<string, string>;
  soundEnabled?: boolean;
  cloudUid: string | null;
  emailVerified: boolean;
  cloudAccount?: CloudAccountStateProps;
  initialCode?: string;
  onEnterOnlineMatch: (params: {
    code: string;
    room: OnlineRoomPublicDoc;
    privateState: OnlineRoomPrivateState;
  }) => void;
  onOpenDecks: () => void;
  onBack: () => void;
}

export const OnlineRoomScreen: React.FC<OnlineRoomScreenProps> = ({
  catalog,
  profile,
  photos,
  soundEnabled = true,
  cloudUid,
  emailVerified,
  cloudAccount,
  initialCode = '',
  onEnterOnlineMatch,
  onOpenDecks,
  onBack,
}) => {
  const normalizedInitial = normalizeRoomCode(initialCode);
  const [tab, setTab] = useState<'create' | 'join'>(
    normalizedInitial ? 'join' : 'create',
  );
  const [joinCode, setJoinCode] = useState(normalizedInitial);
  const [stadiumClubId, setStadiumClubId] = useState<string>(
    profile.clubId || catalog.clubs[0]?.id || 'nob',
  );

  const deckOptions = useMemo(
    () => getOnlineDeckOptions(profile, catalog),
    [profile, catalog],
  );

  const [selectedDeckId, setSelectedDeckId] = useState<string>(() => {
    const activeValid = deckOptions.find(
      (d) => d.id === profile.activeDeckId && d.isValid,
    );
    const firstValid = deckOptions.find((d) => d.isValid);
    return activeValid?.id ?? firstValid?.id ?? deckOptions[0]?.id ?? '';
  });

  useEffect(() => {
    if (!deckOptions.some((d) => d.id === selectedDeckId)) {
      const activeValid = deckOptions.find(
        (d) => d.id === profile.activeDeckId && d.isValid,
      );
      const firstValid = deckOptions.find((d) => d.isValid);
      setSelectedDeckId(activeValid?.id ?? firstValid?.id ?? deckOptions[0]?.id ?? '');
    }
  }, [deckOptions, profile.activeDeckId, selectedDeckId]);

  const selectedDeck: OnlineDeckOption | undefined = useMemo(
    () => deckOptions.find((d) => d.id === selectedDeckId) ?? deckOptions[0],
    [deckOptions, selectedDeckId],
  );

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<'code' | 'link' | null>(null);

  const [activeRooms, setActiveRooms] = useState<OnlineRoomPublicDoc[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(false);

  const [lobbyCode, setLobbyCode] = useState<string | null>(null);
  const [lobbyRoom, setLobbyRoom] = useState<OnlineRoomPublicDoc | null>(null);
  const [lobbyPrivateState, setLobbyPrivateState] =
    useState<OnlineRoomPrivateState | null>(null);
  const enteredMatchRef = useRef<string | null>(null);

  const runningLocally = isRunningFromLocalFile();
  const isAuthenticated = Boolean(cloudUid && emailVerified && !runningLocally);

  useEffect(() => {
    if (!isAuthenticated || !cloudUid) {
      setActiveRooms([]);
      return;
    }
    let cancelled = false;
    setLoadingRooms(true);
    findActiveOnlineRoomsForUser(cloudUid)
      .then((rooms) => {
        if (!cancelled) setActiveRooms(rooms);
      })
      .finally(() => {
        if (!cancelled) setLoadingRooms(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cloudUid, isAuthenticated]);

  useEffect(() => {
    if (!lobbyCode || !cloudUid) return;
    enteredMatchRef.current = null;
    const unsubRoom = subscribeToOnlineRoom(
      lobbyCode,
      (room) => {
        setLobbyRoom(room);
      },
      (err) => {
        setErrorMsg(err.message || 'No se pudo sincronizar la sala.');
      },
    );
    const unsubPriv = subscribeToOnlinePrivateState(
      lobbyCode,
      cloudUid,
      (priv) => {
        setLobbyPrivateState(priv);
      },
      (err) => {
        setErrorMsg(err.message || 'No se pudo leer tu mazo privado.');
      },
    );
    return () => {
      unsubRoom();
      unsubPriv();
    };
  }, [lobbyCode, cloudUid]);

  useEffect(() => {
    if (
      lobbyCode &&
      lobbyRoom &&
      lobbyPrivateState &&
      (lobbyRoom.status === 'mulligan' || lobbyRoom.status === 'playing')
    ) {
      const enterKey = `${lobbyCode}:${lobbyRoom.matchId}:${lobbyRoom.status}`;
      if (enteredMatchRef.current !== enterKey) {
        enteredMatchRef.current = enterKey;
        soundFx.kickoff(soundEnabled);
        onEnterOnlineMatch({
          code: lobbyCode,
          room: lobbyRoom,
          privateState: lobbyPrivateState,
        });
      }
    }
  }, [lobbyCode, lobbyRoom, lobbyPrivateState, onEnterOnlineMatch, soundEnabled]);

  const summarizeDeck = (deck: OnlineDeckOption) => {
    let spells = 0;
    let kiosco = 0;
    for (const id of deck.cardTemplateIds) {
      const tpl = findAnyPlayableCard(catalog, id);
      if (tpl?.cardKind === 'hechizo') spells += 1;
      if (tpl?.isKioscoCard) kiosco += 1;
    }
    return { spells, kiosco };
  };

  const handleCopy = async (kind: 'code' | 'link', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyFeedback(kind);
      window.setTimeout(() => setCopyFeedback(null), 2000);
    } catch {
      setErrorMsg('No se pudo copiar al portapapeles. Copiá el código manualmente.');
    }
  };

  const handleCreateRoom = async () => {
    if (!cloudUid || !selectedDeck) return;
    if (!selectedDeck.isValid) {
      setErrorMsg('Elegí un mazo válido de 30 cartas antes de crear una sala.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    soundFx.menuConfirm(soundEnabled);
    try {
      const created = await createOnlineRoom({
        hostUid: cloudUid,
        hostName: profile.name,
        hostSeasonId: profile.seasonId,
        deckOption: selectedDeck,
        stadiumClubId,
        catalog,
      });
      setLobbyCode(created.code);
      setLobbyRoom(created.room);
      setLobbyPrivateState(created.privateState);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudo crear la sala online.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleJoinRoom = async (codeOverride?: string) => {
    if (!cloudUid || !selectedDeck) return;
    const normalized = normalizeRoomCode(codeOverride ?? joinCode);
    if (!isValidRoomCode(normalized)) {
      setErrorMsg('Ingresá un código válido de 6 letras o números (ej: NOB86X).');
      return;
    }
    if (!selectedDeck.isValid) {
      setErrorMsg('Elegí un mazo válido de 30 cartas antes de entrar.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    soundFx.menuConfirm(soundEnabled);
    try {
      const joined = await joinOnlineRoomByCode({
        rawCode: normalized,
        guestUid: cloudUid,
        guestName: profile.name,
        guestSeasonId: profile.seasonId,
        deckOption: selectedDeck,
      });
      if (
        joined.room.status === 'mulligan' ||
        joined.room.status === 'playing'
      ) {
        onEnterOnlineMatch(joined);
        return;
      }
      setLobbyCode(joined.code);
      setLobbyRoom(joined.room);
      setLobbyPrivateState(joined.privateState);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudo ingresar a la sala.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleReconnectRoom = async (room: OnlineRoomPublicDoc) => {
    if (!cloudUid) return;
    setBusy(true);
    setErrorMsg(null);
    soundFx.menuConfirm(soundEnabled);
    try {
      const priv = await fetchOnlinePrivateState(room.code, cloudUid);
      if (!priv) {
        setErrorMsg('No se encontró tu mano guardada en esa sala.');
        return;
      }
      if (room.status === 'waiting') {
        setLobbyCode(room.code);
        setLobbyRoom(room);
        setLobbyPrivateState(priv);
      } else {
        onEnterOnlineMatch({ code: room.code, room, privateState: priv });
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudo reconectar a la sala.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleChangeDeckInLobby = async (deck: OnlineDeckOption) => {
    if (!lobbyCode || !cloudUid || !deck.isValid) return;
    setBusy(true);
    setErrorMsg(null);
    setSelectedDeckId(deck.id);
    try {
      await updateOnlineLobbyDeck({
        code: lobbyCode,
        uid: cloudUid,
        deckOption: deck,
        seasonId: profile.seasonId,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudo cambiar el mazo en la sala.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleToggleReady = async () => {
    if (!lobbyCode || !cloudUid || !lobbyRoom) return;
    const isHost = lobbyRoom.hostUid === cloudUid;
    const currentlyReady = isHost ? lobbyRoom.hostReady : lobbyRoom.guestReady;
    setBusy(true);
    setErrorMsg(null);
    soundFx.menuConfirm(soundEnabled);
    try {
      await toggleOnlineReady({
        code: lobbyCode,
        uid: cloudUid,
        ready: !currentlyReady,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudo confirmar estado listo.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleLeaveLobby = async () => {
    if (!lobbyCode || !cloudUid || !lobbyRoom) {
      setLobbyCode(null);
      setLobbyRoom(null);
      setLobbyPrivateState(null);
      return;
    }
    setBusy(true);
    try {
      if (lobbyRoom.hostUid === cloudUid && lobbyRoom.status === 'waiting') {
        await cancelWaitingOnlineRoom(lobbyCode, cloudUid);
      }
    } finally {
      setBusy(false);
      setLobbyCode(null);
      setLobbyRoom(null);
      setLobbyPrivateState(null);
    }
  };

  const renderParticipantCard = (
    label: string,
    participant: OnlineRoomPublicDoc['hostParticipant'] | null,
    ready: boolean,
    isSelf: boolean,
  ) => {
    if (!participant) {
      return (
        <div className="rounded-2xl border-2 border-dashed border-amber-400/35 bg-black/35 p-5 flex flex-col items-center justify-center text-center min-h-[180px] gap-2">
          <Users className="w-8 h-8 text-amber-300/60 animate-pulse" />
          <div className="font-display text-lg font-bold text-amber-200 uppercase">
            Esperando al Rival...
          </div>
          <p className="text-xs text-zinc-400 max-w-xs">
            Compartí el código de 6 caracteres con tu amigo para que entre con su cuenta y su mazo.
          </p>
        </div>
      );
    }

    const club =
      catalog.clubs.find((c) => c.id === participant.clubId) ?? catalog.clubs[0];
    const theme = getClubTheme(club?.id, club);
    const coach = findAnyCoach(catalog, participant.coachId) ?? catalog.coaches[0];
    const assets = getClubAssets(participant.clubId);
    const coachPhoto = resolveCoachPortrait(
      photos,
      coach.id,
      coach.photoId,
      assets.defaultCoachPortrait,
    );

    return (
      <div
        className={`rounded-2xl border-2 p-4 sm:p-5 bg-black/55 space-y-3 ${
          ready ? 'border-emerald-400/80 shadow-[0_0_24px_rgba(16,185,129,0.2)]' : theme.accentBorder
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
            {label} {isSelf ? '· Vos' : ''}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider ${
              ready
                ? 'bg-emerald-500 text-stone-950'
                : 'bg-zinc-800 border border-zinc-600 text-zinc-300'
            }`}
          >
            {ready ? '¡Listo!' : 'Eligiendo...'}
          </span>
        </div>

        <div className="flex items-center gap-3.5">
          <div className={`w-16 h-20 rounded-t-[20px] rounded-b-xl border-2 overflow-hidden bg-zinc-950 shrink-0 ${theme.accentBorder}`}>
            <img
              src={coachPhoto}
              alt={coach.name}
              onError={(e) => {
                const fb = resolveCoachFallbackPortrait(coach.id, assets.defaultCoachPortrait);
                if (e.currentTarget.src !== fb) e.currentTarget.src = fb;
              }}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <ClubCrest club={club} size={20} />
              <div className="font-display text-xl font-black text-white truncate">
                {participant.name}
              </div>
            </div>
            <div className="text-xs text-amber-200 font-semibold truncate">
              DT {coach.name}
            </div>
            <div className="text-xs text-zinc-300 truncate">
              Mazo: <strong className="text-white">{participant.deckName}</strong> (30 cartas)
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      data-testid="online-room-screen"
      className="min-h-screen bg-[#0c0907] text-zinc-100 flex flex-col"
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-amber-400/25 bg-[#120d08]/95 backdrop-blur px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-testid="online-back-btn"
              onClick={lobbyCode ? handleLeaveLobby : onBack}
              className="min-h-[40px] px-3 py-1.5 rounded-xl tactile-wood-plaque text-xs font-bold text-amber-100 inline-flex items-center gap-1.5 cursor-pointer hover:brightness-110"
            >
              <ArrowLeft className="w-4 h-4" />
              {lobbyCode ? 'Salir de Sala' : 'Volver'}
            </button>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-black uppercase tracking-wide text-amber-300 flex items-center gap-2">
                <Globe className="w-5 h-5 text-emerald-400" />
                Salas Online · Por Código
              </h1>
              <p className="text-[11px] text-zinc-400">
                Duelo amistoso en tiempo real contra otro jugador · Sin Monedas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-950/80 border border-sky-400/40 text-sky-200 font-bold tabular-nums">
              <Clock className="w-3.5 h-3.5 text-sky-300" />
              {ONLINE_TURN_SECONDS}s / turno
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-300 font-bold">
              <Coins className="w-3.5 h-3.5 text-zinc-400" />
              0 Monedas
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl bg-rose-950/90 border border-rose-500/60 px-4 py-3 text-xs sm:text-sm text-rose-100 flex items-start justify-between gap-3 shadow-lg"
          >
            <span className="flex items-start gap-2 min-w-0 flex-1 break-all">
              <ShieldAlert className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(errorMsg);
                }}
                className="text-amber-200 underline text-xs cursor-pointer"
              >
                Copiar
              </button>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="text-rose-200 underline text-xs cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}

        {/* Mandatory Google Authentication Gate */}
        {!isAuthenticated ? (
          <section
            data-testid="online-auth-gate"
            className="obsidian-panel rounded-2xl border-2 border-amber-400/45 p-6 sm:p-8 max-w-xl mx-auto text-center space-y-5 my-6"
          >
            <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center mx-auto">
              <Globe className="w-8 h-8 text-amber-300" />
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-black uppercase text-white">
                {runningLocally
                  ? 'Modo Offline Detectado'
                  : 'Entrá con Google para jugar Online'}
              </h2>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {runningLocally
                  ? 'Las Salas Online necesitan conexión a internet desde la versión web oficial. Seguís pudiendo jugar La Torre, Historia y Draft 1 vs 1 sin conexión.'
                  : 'Para crear o unirte a una Sala Privada por Código necesitás iniciar sesión con tu cuenta de Google. Vas a poder jugar con cualquiera de tus mazos armados (incluidas cartas del Kiosco y Hechizos).'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-left text-xs">
              <div className="rounded-xl bg-black/45 border border-white/10 p-3">
                <div className="font-bold text-amber-300">Mazo Libre</div>
                <div className="text-zinc-400 mt-0.5">
                  Usá cualquier mazo armado de 30 cartas.
                </div>
              </div>
              <div className="rounded-xl bg-black/45 border border-white/10 p-3">
                <div className="font-bold text-sky-300">Turnos de 45s</div>
                <div className="text-zinc-400 mt-0.5">
                  Reloj en vivo para partidos dinámicos.
                </div>
              </div>
              <div className="rounded-xl bg-black/45 border border-white/10 p-3">
                <div className="font-bold text-emerald-300">Amistoso</div>
                <div className="text-zinc-400 mt-0.5">
                  Código de 6 letras y revancha rápida.
                </div>
              </div>
            </div>

            {cloudAccount?.cloudError && (
              <div className="rounded-xl bg-rose-950/90 border border-rose-500/50 px-3.5 py-2 text-xs text-rose-200">
                {cloudAccount.cloudError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
              {!runningLocally && cloudAccount && (
                <button
                  type="button"
                  data-testid="online-google-signin-btn"
                  disabled={!cloudAccount.authReady || cloudAccount.syncing}
                  onClick={() => cloudAccount.onSignIn()}
                  className="px-6 py-3 min-h-[46px] rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 hover:brightness-110 text-stone-950 font-display text-base font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow-xl"
                >
                  <LogIn className="w-4 h-4" />
                  Entrar con Google
                </button>
              )}
              <button
                type="button"
                onClick={onBack}
                className="px-5 py-3 min-h-[46px] rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Volver al Menú
              </button>
            </div>
          </section>
        ) : lobbyCode && lobbyRoom ? (
          /* WAITING ROOM / LOBBY */
          <section
            data-testid="online-room-lobby"
            className="space-y-5"
          >
            {lobbyRoom.status === 'abandoned' ? (
              <div className="obsidian-panel rounded-2xl border-2 border-rose-500/60 p-6 text-center space-y-4">
                <XCircle className="w-10 h-10 text-rose-400 mx-auto" />
                <h2 className="font-display text-2xl font-black text-white uppercase">
                  Sala Cerrada
                </h2>
                <p className="text-sm text-zinc-300">
                  {lobbyRoom.endReason || 'La sala dejó de estar activa.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setLobbyCode(null);
                    setLobbyRoom(null);
                    setLobbyPrivateState(null);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 text-stone-950 font-display font-black uppercase cursor-pointer"
                >
                  Volver a Salas Online
                </button>
              </div>
            ) : (
              <>
                {/* Big Room Code & Share Bar */}
                <div className="obsidian-panel rounded-2xl border-2 border-amber-400/60 p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
                      Código de Sala Privada
                    </div>
                    <div
                      data-testid="online-lobby-code"
                      className="font-mono text-4xl sm:text-5xl font-black tracking-[0.25em] text-white mt-1 select-all"
                    >
                      {lobbyRoom.code}
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      Pasale este código a tu rival. Cuando ambos presionen{' '}
                      <strong className="text-emerald-300">¡Estoy Listo!</strong> empieza el partido.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      data-testid="copy-room-code-btn"
                      onClick={() => handleCopy('code', lobbyRoom.code)}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copyFeedback === 'code' ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      {copyFeedback === 'code' ? '¡Copiado!' : 'Copiar Código'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          'link',
                          `${window.location.origin}${window.location.pathname}?room=${lobbyRoom.code}`,
                        )
                      }
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-amber-400/45 text-amber-200 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copyFeedback === 'link' ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Link2 className="w-4 h-4" />
                      )}
                      {copyFeedback === 'link' ? 'Link Copiado' : 'Copiar Link'}
                    </button>
                  </div>
                </div>

                {/* Host vs Guest Matchup Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {renderParticipantCard(
                    'Anfitrión (Local)',
                    lobbyRoom.hostParticipant,
                    lobbyRoom.hostReady,
                    lobbyRoom.hostUid === cloudUid,
                  )}
                  {renderParticipantCard(
                    'Invitado (Visitante)',
                    lobbyRoom.guestParticipant,
                    lobbyRoom.guestReady,
                    lobbyRoom.guestUid === cloudUid,
                  )}
                </div>

                {/* Ready & Quick Deck Switch */}
                {(() => {
                  const isHost = lobbyRoom.hostUid === cloudUid;
                  const myReady = isHost ? lobbyRoom.hostReady : lobbyRoom.guestReady;
                  return (
                    <div className="obsidian-panel rounded-2xl border border-white/15 p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <label
                          htmlFor="lobby-deck-select"
                          className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400"
                        >
                          Cambiar tu mazo antes de confirmar ({deckOptions.filter((d) => d.isValid).length} válidos)
                        </label>
                        <select
                          id="lobby-deck-select"
                          disabled={busy || myReady}
                          value={selectedDeck?.id ?? ''}
                          onChange={(e) => {
                            const nextDeck = deckOptions.find((d) => d.id === e.target.value);
                            if (nextDeck) handleChangeDeckInLobby(nextDeck);
                          }}
                          className="w-full max-w-md rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm text-white disabled:opacity-60"
                        >
                          {deckOptions
                            .filter((d) => d.isValid)
                            .map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name} · DT {d.coach.name} (30/30)
                              </option>
                            ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          data-testid="online-ready-btn"
                          disabled={busy}
                          onClick={handleToggleReady}
                          className={`min-h-[48px] px-7 py-3 rounded-xl font-display text-base font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-all shadow-xl disabled:opacity-60 ${
                            myReady
                              ? 'bg-zinc-800 hover:bg-zinc-700 border border-zinc-500 text-zinc-200'
                              : 'bg-gradient-to-b from-emerald-400 to-emerald-600 hover:brightness-110 text-stone-950'
                          }`}
                        >
                          <Play className="w-4 h-4" />
                          {myReady ? 'Cancelar Listo' : '¡Estoy Listo!'}
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </>
            )}
          </section>
        ) : (
          /* CREATE / JOIN VIEW */
          <div className="space-y-5">
            {/* Reconnect to active rooms if any */}
            {activeRooms.length > 0 && (
              <section
                data-testid="online-reconnect-banner"
                className="rounded-2xl bg-emerald-950/60 border-2 border-emerald-400/60 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-display text-base font-black uppercase text-emerald-300 flex items-center gap-2">
                    <RefreshCw className="w-4 h-4" />
                    Tenés {activeRooms.length === 1 ? 'una sala activa' : `${activeRooms.length} salas activas`}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeRooms.map((r) => (
                    <div
                      key={r.code}
                      className="rounded-xl bg-black/55 border border-emerald-500/35 px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-sm font-black text-white">
                          Sala {r.code}{' '}
                          <span className="text-[11px] font-sans text-emerald-300 font-semibold">
                            · {r.status === 'waiting' ? 'En Lobby' : `Turno ${r.turnNumber}`}
                          </span>
                        </div>
                        <div className="text-[11px] text-zinc-300 truncate">
                          {r.hostParticipant.name} vs {r.guestParticipant?.name ?? 'Esperando rival'}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleReconnectRoom(r)}
                        className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-black uppercase cursor-pointer shrink-0"
                      >
                        Entrar
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {loadingRooms && activeRooms.length === 0 && (
              <div className="text-xs text-zinc-400 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Buscando salas activas en tu cuenta...
              </div>
            )}

            {/* Mode Switcher Tabs */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="online-tab-create"
                onClick={() => setTab('create')}
                className={`px-5 py-2.5 rounded-xl font-display text-sm font-black uppercase tracking-wider cursor-pointer transition-all ${
                  tab === 'create'
                    ? 'bg-amber-500 text-stone-950 shadow-lg'
                    : 'bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white'
                }`}
              >
                Crear Sala Privada
              </button>
              <button
                type="button"
                data-testid="online-tab-join"
                onClick={() => setTab('join')}
                className={`px-5 py-2.5 rounded-xl font-display text-sm font-black uppercase tracking-wider cursor-pointer transition-all ${
                  tab === 'join'
                    ? 'bg-emerald-500 text-stone-950 shadow-lg'
                    : 'bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white'
                }`}
              >
                Unirse con Código
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Deck Picker */}
              <section className="lg:col-span-7 obsidian-panel rounded-2xl border border-amber-400/30 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-black uppercase text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-amber-300" />
                      1. Elegí tu Mazo (30 cartas)
                    </h2>
                    <p className="text-[11px] text-zinc-400">
                      Podés usar cualquier plantel armado, cartas del Kiosco y Hechizos.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenDecks}
                    className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-400/40 text-amber-200 text-xs font-bold cursor-pointer shrink-0"
                  >
                    Armar Mazos
                  </button>
                </div>

                <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                  {deckOptions.map((deck) => {
                    const isSelected = deck.id === selectedDeck?.id;
                    const club =
                      catalog.clubs.find((c) => c.id === deck.clubId) ??
                      catalog.clubs[0];
                    const assets = getClubAssets(deck.clubId);
                    const coachPhoto = resolveCoachPortrait(
                      photos,
                      deck.coach.id,
                      deck.coach.photoId,
                      assets.defaultCoachPortrait,
                    );
                    const { spells, kiosco } = summarizeDeck(deck);

                    return (
                      <button
                        key={deck.id}
                        type="button"
                        onClick={() => setSelectedDeckId(deck.id)}
                        className={`w-full text-left rounded-xl p-3 border-2 transition-all flex items-center gap-3 cursor-pointer ${
                          isSelected
                            ? 'bg-amber-950/40 border-amber-400 shadow-[0_0_18px_rgba(245,158,11,0.2)]'
                            : 'bg-black/45 border-zinc-800 hover:border-zinc-600'
                        }`}
                      >
                        <img
                          src={coachPhoto}
                          alt={deck.coach.name}
                          onError={(e) => {
                            const fb = resolveCoachFallbackPortrait(
                              deck.coach.id,
                              assets.defaultCoachPortrait,
                            );
                            if (e.currentTarget.src !== fb) e.currentTarget.src = fb;
                          }}
                          className="w-11 h-12 rounded-lg object-cover object-top border border-amber-400/50 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <ClubCrest club={club} size={16} />
                            <span className="font-display text-base font-bold text-white truncate">
                              {deck.name}
                            </span>
                            {deck.id === profile.activeDeckId && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[9px] font-black uppercase">
                                Titular
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-zinc-300 mt-0.5">
                            DT {deck.coach.name} · {deck.cardTemplateIds.length}/30 cartas
                            {kiosco > 0 ? ` · ${kiosco} Kiosco` : ''}
                            {spells > 0 ? ` · ${spells} Hechizos` : ''}
                          </div>
                          {!deck.isValid && (
                            <div className="text-[11px] text-rose-400 font-semibold mt-0.5">
                              {deck.validationErrors[0] ?? 'Mazo incompleto (necesita 30 cartas)'}
                            </div>
                          )}
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-amber-400 border-amber-200 text-stone-950'
                              : 'border-zinc-600'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Right Column: Create or Join Action */}
              <section className="lg:col-span-5 obsidian-panel rounded-2xl border border-amber-400/30 p-4 sm:p-5 space-y-4">
                {tab === 'create' ? (
                  <>
                    <div>
                      <h2 className="font-display text-lg font-black uppercase text-white flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-300" />
                        2. Configurar Sala
                      </h2>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        Se generará un código único de 6 letras para invitar a tu rival.
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="online-stadium-select"
                        className="block text-xs font-bold uppercase tracking-wider text-amber-200"
                      >
                        Estadio del Partido
                      </label>
                      <select
                        id="online-stadium-select"
                        value={stadiumClubId}
                        onChange={(e) => setStadiumClubId(e.target.value)}
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2.5 text-sm text-white"
                      >
                        {catalog.clubs.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.stadiumName} ({c.name})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="rounded-xl bg-black/45 border border-white/10 p-3 text-xs text-zinc-300 space-y-1">
                      <div>
                        • Turnos cronometrados de <strong className="text-sky-300">{ONLINE_TURN_SECONDS} segundos</strong>
                      </div>
                      <div>
                        • Tu mano y mazo se guardan cifrados por jugador (cero espionaje)
                      </div>
                      <div>
                        • Revancha instantánea al terminar el partido
                      </div>
                    </div>

                    <button
                      type="button"
                      data-testid="create-online-room-btn"
                      disabled={busy || !selectedDeck?.isValid}
                      onClick={handleCreateRoom}
                      className="w-full min-h-[48px] py-3 rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 hover:brightness-110 text-stone-950 font-display text-base font-black uppercase tracking-wider shadow-xl cursor-pointer disabled:opacity-50"
                    >
                      {busy ? 'Creando Sala...' : 'Crear Sala Privada'}
                    </button>
                  </>
                ) : (
                  <>
                    <div>
                      <h2 className="font-display text-lg font-black uppercase text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-emerald-400" />
                        2. Ingresá el Código
                      </h2>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        Pedile a tu amigo el código de 6 caracteres de su sala.
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="online-room-code-input"
                        className="block text-xs font-bold uppercase tracking-wider text-emerald-300"
                      >
                        Código de Sala (6 caracteres)
                      </label>
                      <input
                        id="online-room-code-input"
                        data-testid="online-room-code-input"
                        type="text"
                        maxLength={6}
                        value={joinCode}
                        onChange={(e) => setJoinCode(normalizeRoomCode(e.target.value))}
                        placeholder="EJ: NOB86X"
                        className="w-full rounded-xl bg-zinc-950 border-2 border-emerald-500/50 focus:border-emerald-400 px-4 py-3 font-mono text-2xl font-black tracking-[0.28em] text-center text-white uppercase outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      data-testid="join-online-room-btn"
                      disabled={busy || !isValidRoomCode(joinCode) || !selectedDeck?.isValid}
                      onClick={() => handleJoinRoom()}
                      className="w-full min-h-[48px] py-3 rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 hover:brightness-110 text-stone-950 font-display text-base font-black uppercase tracking-wider shadow-xl cursor-pointer disabled:opacity-50"
                    >
                      {busy ? 'Entrando...' : 'Entrar a la Sala'}
                    </button>
                  </>
                )}
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
