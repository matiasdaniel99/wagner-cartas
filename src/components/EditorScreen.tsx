import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Crop,
  FolderUp,
  Lock,
  Music,
  Plus,
  Save,
  ShieldPlus,
  Sparkles,
  Store,
  Trash2,
  Upload,
  UserCheck,
  Users,
  Volume2,
} from 'lucide-react';
import { getClubAssets } from '../data/assets';
import {
  KIOSCO_SPECIAL_CLUBS,
  resolveCardClub,
  resolveClubWithSpecial,
} from '../data/kioscoCatalog';
import {
  AURA_BUDGET_BY_COST,
  calculateCardPoints,
  EFFECT_CATALOG,
  getExpectedAuraFromStats,
  RARITY_LABELS,
  STANDARD_COACH_POWER,
} from '../data/newellsCatalog';
import {
  CardKind,
  CatalogData,
  Club,
  Coach,
  EffectCode,
  KioscoUnlockType,
  PlayerCardTemplate,
  Rarity,
  Season,
  SpellEffectKind,
} from '../types/game';
import { getClubTheme } from '../utils/clubTheme';
import {
  CompressedImageResult,
  compressImageFile,
  estimateDataUrlBytes,
  findBestEntityMatchId,
  readFileAsDataUrl,
} from '../utils/imageProcessor';
import { soundFx } from '../utils/soundFx';
import { ClubCrest } from './ClubCrest';
import { FootballCard } from './FootballCard';
import { PhotoCropModal } from './PhotoCropModal';

interface EditorScreenProps {
  catalog: CatalogData;
  photos: Record<string, string>;
  expectedPassword: string;
  activeClubId?: string;
  onSaveCatalog: (nextCatalog: CatalogData) => Promise<void>;
  onSavePhoto: (photoId: string, dataUrl: string) => Promise<void>;
  onBack: () => void;
}

type EditorTab = 'players' | 'coaches' | 'kiosco' | 'clubs' | 'bulk_photos';

interface BulkMatchRow {
  fileName: string;
  dataUrl: string;
  bytes: number;
  targetPhotoKey: string;
}

export const EditorScreen: React.FC<EditorScreenProps> = ({
  catalog,
  photos,
  expectedPassword,
  activeClubId = 'nob',
  onSaveCatalog,
  onSavePhoto,
  onBack,
}) => {
  const activeClub =
    catalog.clubs.find((c) => c.id === activeClubId) ?? catalog.clubs[0];
  const theme = getClubTheme(activeClub?.id, activeClub);

  const [unlocked, setUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<EditorTab>('players');
  const [clubFilter, setClubFilter] = useState<string>(activeClub?.id ?? 'all');

  const initialSeason =
    catalog.seasons.find((s) => s.clubId === activeClub?.id) ?? catalog.seasons[0];
  const initialPlayer =
    catalog.players.find((p) => p.seasonId === initialSeason?.id) ?? catalog.players[0];
  const initialCoach =
    catalog.coaches.find((c) => c.clubId === activeClub?.id) ?? catalog.coaches[0];

  const [seasonFilter, setSeasonFilter] = useState<string>(
    initialSeason?.id ?? 'nob-1970',
  );
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(
    initialPlayer?.id ?? '',
  );
  const [draftPlayer, setDraftPlayer] = useState<PlayerCardTemplate | null>(
    initialPlayer ? { ...initialPlayer } : null,
  );

  const [selectedCoachId, setSelectedCoachId] = useState<string>(
    initialCoach?.id ?? '',
  );
  const [draftCoach, setDraftCoach] = useState<Coach | null>(
    initialCoach ? { ...initialCoach } : null,
  );

  // Kiosco (Selección y Hechizos) state
  const kioscoCards = catalog.kioscoCards ?? [];
  const [selectedKioscoId, setSelectedKioscoId] = useState<string>(
    kioscoCards[0]?.id ?? '',
  );
  const [draftKiosco, setDraftKiosco] = useState<PlayerCardTemplate | null>(
    kioscoCards[0] ? { ...kioscoCards[0] } : null,
  );

  // New Club / Season form state
  const [newClubName, setNewClubName] = useState('');
  const [newClubShort, setNewClubShort] = useState('');
  const [newClubStadium, setNewClubStadium] = useState('');
  const [newClubPrimary, setNewClubPrimary] = useState('#1d4ed8');
  const [newClubSecondary, setNewClubSecondary] = useState('#facc15');
  const [newSeasonClubId, setNewSeasonClubId] = useState(
    activeClub?.id ?? catalog.clubs[0]?.id ?? 'nob',
  );
  const [newSeasonLabel, setNewSeasonLabel] = useState('2020–2029');
  const [newSeasonCoachName, setNewSeasonCoachName] = useState('');

  // Bulk photo import state
  const [bulkClubFilter, setBulkClubFilter] = useState<string>(activeClub?.id ?? 'all');
  const [bulkQueue, setBulkQueue] = useState<BulkMatchRow[]>([]);
  const [bulkProcessing, setBulkProcessing] = useState(false);

  // Interactive cropper state
  const [cropSession, setCropSession] = useState<{
    sourceUrl: string;
    title: string;
    mode: 'player' | 'coach' | 'kiosco';
    bulkIndex?: number;
  } | null>(null);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput.trim() === expectedPassword) {
      setUnlocked(true);
      setPasswordError(null);
    } else {
      setPasswordError('Contraseña incorrecta.');
    }
  };

  const filteredSeasons = useMemo(
    () =>
      clubFilter === 'all'
        ? catalog.seasons
        : catalog.seasons.filter((s) => s.clubId === clubFilter),
    [catalog.seasons, clubFilter],
  );

  const filteredCoaches = useMemo(
    () =>
      clubFilter === 'all'
        ? catalog.coaches
        : catalog.coaches.filter((c) => c.clubId === clubFilter),
    [catalog.coaches, clubFilter],
  );

  const seasonPlayers = useMemo(
    () => catalog.players.filter((p) => p.seasonId === seasonFilter),
    [catalog.players, seasonFilter],
  );

  const handleChangeClubFilter = (nextClubId: string) => {
    setClubFilter(nextClubId);
    const nextSeasons =
      nextClubId === 'all'
        ? catalog.seasons
        : catalog.seasons.filter((s) => s.clubId === nextClubId);
    if (nextSeasons[0]) {
      setSeasonFilter(nextSeasons[0].id);
      const firstPlayer = catalog.players.find((p) => p.seasonId === nextSeasons[0].id);
      if (firstPlayer) {
        setSelectedPlayerId(firstPlayer.id);
        setDraftPlayer({ ...firstPlayer });
      }
    }
    const nextCoaches =
      nextClubId === 'all'
        ? catalog.coaches
        : catalog.coaches.filter((c) => c.clubId === nextClubId);
    if (nextCoaches[0]) {
      setSelectedCoachId(nextCoaches[0].id);
      setDraftCoach({ ...nextCoaches[0] });
    }
  };

  const handleSelectPlayer = (player: PlayerCardTemplate) => {
    setSelectedPlayerId(player.id);
    setDraftPlayer({ ...player });
  };

  const handleCreateNewPlayer = () => {
    const season = catalog.seasons.find((s) => s.id === seasonFilter) ?? catalog.seasons[0];
    const newId = `custom-p-${Date.now().toString(36)}`;
    const fresh: PlayerCardTemplate = {
      id: newId,
      clubId: season?.clubId ?? 'nob',
      seasonId: season?.id ?? 'nob-1970',
      numberInSeason: seasonPlayers.length + 1,
      name: 'Nuevo Futbolista',
      position: 'Volante central',
      aura: 4,
      attack: 3,
      defense: 3,
      effect: 'E0',
      effectDescription: EFFECT_CATALOG.E0.description,
      rarity: 'comun',
      historicalNote: 'Carta incorporada desde el Editor.',
    };
    setSelectedPlayerId(newId);
    setDraftPlayer(fresh);
  };

  const handleSaveDraftPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftPlayer || !draftPlayer.name.trim()) return;

    const updated: PlayerCardTemplate = {
      ...draftPlayer,
      name: draftPlayer.name.trim(),
      effectDescription: EFFECT_CATALOG[draftPlayer.effect].description,
    };

    const exists = catalog.players.some((p) => p.id === updated.id);
    const nextPlayers = exists
      ? catalog.players.map((p) => (p.id === updated.id ? updated : p))
      : [...catalog.players, updated];

    await onSaveCatalog({ ...catalog, players: nextPlayers });
    notify(`Futbolista "${updated.name}" guardado en IndexedDB.`);
  };

  const handleUploadPlayerPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !draftPlayer) return;
    const dataUrl = await readFileAsDataUrl(file);
    setCropSession({
      sourceUrl: dataUrl,
      title: draftPlayer.name,
      mode: 'player',
    });
  };

  const handleRecropCurrentPlayerPhoto = () => {
    if (!draftPlayer) return;
    const photoKey = draftPlayer.photoId || `player:${draftPlayer.id}`;
    const existing = photos[photoKey];
    if (!existing) return;
    setCropSession({
      sourceUrl: existing,
      title: draftPlayer.name,
      mode: 'player',
    });
  };

  const handleSaveDraftCoach = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftCoach || !draftCoach.name.trim()) return;
    const normalizedCoach: Coach = {
      ...draftCoach,
      name: draftCoach.name.trim(),
      powerName: STANDARD_COACH_POWER.powerName,
      powerCost: STANDARD_COACH_POWER.powerCost,
      powerType: STANDARD_COACH_POWER.powerType,
      powerDescription: STANDARD_COACH_POWER.powerDescription,
    };
    const nextCoaches = catalog.coaches.map((c) =>
      c.id === draftCoach.id ? normalizedCoach : c,
    );
    await onSaveCatalog({ ...catalog, coaches: nextCoaches });
    notify(`Director Técnico "${normalizedCoach.name}" actualizado.`);
  };

  const handleUploadCoachPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !draftCoach) return;
    const dataUrl = await readFileAsDataUrl(file);
    setCropSession({
      sourceUrl: dataUrl,
      title: `DT ${draftCoach.name}`,
      mode: 'coach',
    });
  };

  const handleRecropCurrentCoachPhoto = () => {
    if (!draftCoach) return;
    const photoKey = draftCoach.photoId || `coach:${draftCoach.id}`;
    const existing = photos[photoKey];
    if (!existing) return;
    setCropSession({
      sourceUrl: existing,
      title: `DT ${draftCoach.name}`,
      mode: 'coach',
    });
  };

  const handleConfirmCrop = async (result: CompressedImageResult) => {
    if (!cropSession) return;
    const kb = Math.max(1, Math.round(result.bytes / 1024));

    if (cropSession.bulkIndex !== undefined) {
      const targetIdx = cropSession.bulkIndex;
      setBulkQueue((prev) =>
        prev.map((row, idx) =>
          idx === targetIdx ? { ...row, dataUrl: result.dataUrl, bytes: result.bytes } : row,
        ),
      );
      setCropSession(null);
      notify(`Foto de lote reencuadrada y comprimida (${kb} KB).`);
      return;
    }

    if (cropSession.mode === 'player' && draftPlayer) {
      const photoKey = draftPlayer.photoId || `player:${draftPlayer.id}`;
      await onSavePhoto(photoKey, result.dataUrl);
      const updated = { ...draftPlayer, photoId: photoKey };
      setDraftPlayer(updated);
      const exists = catalog.players.some((p) => p.id === updated.id);
      if (exists) {
        await onSaveCatalog({
          ...catalog,
          players: catalog.players.map((p) => (p.id === updated.id ? updated : p)),
        });
      }
      setCropSession(null);
      notify(`Foto de ${draftPlayer.name} guardada (${kb} KB).`);
      return;
    }

    if (cropSession.mode === 'coach' && draftCoach) {
      const photoKey = draftCoach.photoId || `coach:${draftCoach.id}`;
      await onSavePhoto(photoKey, result.dataUrl);
      const updated = { ...draftCoach, photoId: photoKey };
      setDraftCoach(updated);
      await onSaveCatalog({
        ...catalog,
        coaches: catalog.coaches.map((c) => (c.id === updated.id ? updated : c)),
      });
      setCropSession(null);
      notify(`Foto del DT ${draftCoach.name} guardada (${kb} KB).`);
      return;
    }

    if (cropSession.mode === 'kiosco' && draftKiosco) {
      const photoKey = draftKiosco.photoId || `player:${draftKiosco.id}`;
      await onSavePhoto(photoKey, result.dataUrl);
      if (draftKiosco.cardKind === 'dt') {
        await onSavePhoto(`coach:${draftKiosco.id}`, result.dataUrl);
      }
      const updated = { ...draftKiosco, photoId: photoKey };
      setDraftKiosco(updated);
      const list = catalog.kioscoCards ?? [];
      if (list.some((c) => c.id === updated.id)) {
        await onSaveCatalog({
          ...catalog,
          kioscoCards: list.map((c) => (c.id === updated.id ? updated : c)),
        });
      }
      setCropSession(null);
      notify(`Imagen de "${draftKiosco.name}" guardada (${kb} KB).`);
    }
  };

  const handleCreateKioscoCard = (kind: CardKind) => {
    const newId = `kiosco-${kind}-${Date.now().toString(36)}`;
    const isSpell = kind === 'hechizo';
    const isDt = kind === 'dt';
    const fresh: PlayerCardTemplate = {
      id: newId,
      clubId: isSpell ? 'hechizos' : isDt ? 'dt' : 'otros',
      seasonId: isSpell ? 'kiosco-hechizos' : isDt ? 'kiosco-dt' : 'kiosco-otros',
      numberInSeason: kioscoCards.length + 1,
      name: isSpell
        ? 'Nuevo Hechizo Táctico'
        : isDt
          ? 'Nuevo DT del Kiosco'
          : 'Nuevo Jugador (Otros)',
      position: isSpell
        ? 'Hechizo Instantáneo'
        : isDt
          ? 'Director Técnico'
          : 'Otros Clubes',
      aura: isSpell ? 3 : isDt ? 1 : 7,
      attack: isSpell || isDt ? 0 : 5,
      defense: isSpell || isDt ? 0 : 4,
      effect: 'E0',
      effectDescription: isSpell
        ? 'Efecto instantáneo del Kiosco.'
        : isDt
          ? 'Táctica Clásica (1 Aura): sumá +1 Armadura al DT o infligí 1 daño directo por turno.'
          : EFFECT_CATALOG.E0.description,
      rarity: isSpell ? 'rara' : isDt ? 'epica' : 'legendaria',
      historicalNote: 'Carta especial incorporada desde el Editor del Kiosco.',
      cardKind: kind,
      isKioscoCard: true,
      maxCopiesInDeck: 1,
      kioscoPrice: isSpell ? 300 : isDt ? 350 : 450,
      kioscoUnlockRule: { type: 'free', label: 'Compra libre' },
      spellEffect: isSpell
        ? { kind: 'buff_ally', value: 2, secondaryValue: 0, requiresTarget: 'ally' }
        : undefined,
    };
    setSelectedKioscoId(newId);
    setDraftKiosco(fresh);
  };

  const handleSaveDraftKiosco = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftKiosco || !draftKiosco.name.trim()) return;
    const isSpell = draftKiosco.cardKind === 'hechizo';
    const isDt = draftKiosco.cardKind === 'dt';
    const spellStaysOnPitch =
      isSpell &&
      Boolean(
        draftKiosco.spellEffect?.summonSelf ||
          draftKiosco.attack > 0 ||
          draftKiosco.defense > 0,
      );
    const updated: PlayerCardTemplate = {
      ...draftKiosco,
      name: draftKiosco.name.trim(),
      isKioscoCard: true,
      maxCopiesInDeck: 1,
      clubId: isSpell ? 'hechizos' : isDt ? 'dt' : draftKiosco.clubId && draftKiosco.clubId !== 'arg' ? draftKiosco.clubId : 'otros',
      seasonId: isSpell ? 'kiosco-hechizos' : isDt ? 'kiosco-dt' : 'kiosco-otros',
      aura: isDt ? 1 : draftKiosco.aura,
      attack: isDt || (isSpell && !spellStaysOnPitch) ? 0 : draftKiosco.attack,
      defense: isDt || (isSpell && !spellStaysOnPitch) ? 0 : draftKiosco.defense,
      effect: isSpell || isDt ? 'E0' : draftKiosco.effect,
      effectDescription: isSpell
        ? draftKiosco.effectDescription.trim() || 'Hechizo instantáneo.'
        : isDt
          ? draftKiosco.effectDescription.trim() ||
            'Táctica Clásica (1 Aura): sumá +1 Armadura al DT o infligí 1 daño directo por turno.'
          : EFFECT_CATALOG[draftKiosco.effect].description,
      kioscoPrice: Math.max(0, Math.floor(draftKiosco.kioscoPrice ?? 300)),
    };
    const current = catalog.kioscoCards ?? [];
    const exists = current.some((c) => c.id === updated.id);
    const nextKioscoCards = exists
      ? current.map((c) => (c.id === updated.id ? updated : c))
      : [...current, updated];
    await onSaveCatalog({ ...catalog, kioscoCards: nextKioscoCards });
    setSelectedKioscoId(updated.id);
    setDraftKiosco(updated);
    notify(`Carta de Kiosco "${updated.name}" guardada.`);
  };

  const handleDeleteKioscoCard = async (cardId: string) => {
    const nextList = (catalog.kioscoCards ?? []).filter((c) => c.id !== cardId);
    await onSaveCatalog({ ...catalog, kioscoCards: nextList });
    const nextSelected = nextList[0] ?? null;
    setSelectedKioscoId(nextSelected?.id ?? '');
    setDraftKiosco(nextSelected ? { ...nextSelected } : null);
    notify('Carta eliminada del catálogo del Kiosco.');
  };

  const handleUploadKioscoPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !draftKiosco) return;
    const dataUrl = await readFileAsDataUrl(file);
    setCropSession({
      sourceUrl: dataUrl,
      title: draftKiosco.name,
      mode: 'kiosco',
    });
  };

  const handleUploadKioscoAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !draftKiosco) return;
    if (file.size > 900 * 1024) {
      notify('El audio MP3 supera los 900 KB. Usá un recorte corto (2 a 5 seg).');
      return;
    }
    const dataUrl = await readFileAsDataUrl(file);
    const audioKey = `audio:${draftKiosco.id}`;
    await onSavePhoto(audioKey, dataUrl);
    const updated: PlayerCardTemplate = { ...draftKiosco, audioId: audioKey };
    setDraftKiosco(updated);
    const list = catalog.kioscoCards ?? [];
    if (list.some((c) => c.id === updated.id)) {
      await onSaveCatalog({
        ...catalog,
        kioscoCards: list.map((c) => (c.id === updated.id ? updated : c)),
      });
    }
    notify(`Audio asignado a "${draftKiosco.name}" (${Math.max(1, Math.round(file.size / 1024))} KB).`);
  };

  const handleAddClub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClubName.trim() || !newClubShort.trim()) return;
    const clubId = `club-${Date.now().toString(36)}`;
    const newClub: Club = {
      id: clubId,
      name: newClubName.trim(),
      shortName: newClubShort.trim().toUpperCase().slice(0, 4),
      nickname: newClubName.trim(),
      stadiumName: newClubStadium.trim() || `Estadio de ${newClubName.trim()}`,
      foundedYear: 1900,
      primaryColor: newClubPrimary,
      secondaryColor: newClubSecondary,
      accentColor: '#d4af37',
    };
    await onSaveCatalog({ ...catalog, clubs: [...catalog.clubs, newClub] });
    setNewClubName('');
    setNewClubShort('');
    setNewClubStadium('');
    setNewSeasonClubId(clubId);
    notify(`Club "${newClub.name}" incorporado al catálogo.`);
  };

  const handleAddSeason = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSeasonLabel.trim() || !newSeasonCoachName.trim()) return;
    const seasonId = `${newSeasonClubId}-s-${Date.now().toString(36)}`;
    const coachId = `coach-${Date.now().toString(36)}`;
    const newCoach: Coach = {
      id: coachId,
      clubId: newSeasonClubId,
      seasonId,
      name: newSeasonCoachName.trim(),
      nickname: 'DT',
      powerName: STANDARD_COACH_POWER.powerName,
      powerCost: STANDARD_COACH_POWER.powerCost,
      powerType: STANDARD_COACH_POWER.powerType,
      powerDescription: STANDARD_COACH_POWER.powerDescription,
    };
    const clubSeasonCount = catalog.seasons.filter(
      (s) => s.clubId === newSeasonClubId,
    ).length;
    const newSeason: Season = {
      id: seasonId,
      clubId: newSeasonClubId,
      label: newSeasonLabel.trim(),
      decadeStart: 2020,
      decadeEnd: 2029,
      coachId,
      order: clubSeasonCount + 1,
      tagline: 'Nueva Generación',
      summary: `Temporada ${newSeasonLabel.trim()} creada desde el Editor.`,
    };
    await onSaveCatalog({
      ...catalog,
      coaches: [...catalog.coaches, newCoach],
      seasons: [...catalog.seasons, newSeason],
    });
    setNewSeasonCoachName('');
    notify(`Temporada "${newSeason.label}" agregada con éxito.`);
  };

  const handleBulkFilesSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setBulkProcessing(true);

    const bulkPlayersPool =
      bulkClubFilter === 'all'
        ? catalog.players
        : catalog.players.filter((p) => p.clubId === bulkClubFilter);
    const bulkKioscoPool =
      bulkClubFilter === 'all'
        ? kioscoCards
        : kioscoCards.filter((k) => k.clubId === bulkClubFilter);
    const bulkCoachesPool =
      bulkClubFilter === 'all'
        ? catalog.coaches
        : catalog.coaches.filter((c) => c.clubId === bulkClubFilter);

    const allTargets = [
      ...bulkPlayersPool.map((p) => ({
        id: `player:${p.id}`,
        name: p.name,
      })),
      ...bulkKioscoPool.map((k) => ({
        id: k.photoId || `player:${k.id}`,
        name: k.name,
      })),
      ...bulkCoachesPool.map((c) => ({
        id: `coach:${c.id}`,
        name: c.name,
      })),
    ];

    const processed: BulkMatchRow[] = [];
    for (const file of files) {
      try {
        const compressed = await compressImageFile(file, 280, 336, 32 * 1024);
        const autoMatch = findBestEntityMatchId(file.name, allTargets);
        processed.push({
          fileName: file.name,
          dataUrl: compressed.dataUrl,
          bytes: compressed.bytes,
          targetPhotoKey: autoMatch ?? allTargets[0]?.id ?? '',
        });
      } catch {
        // Skip unreadable image file
      }
    }
    setBulkQueue(processed);
    setBulkProcessing(false);
  };

  const handleCommitBulkPhotos = async () => {
    setBulkProcessing(true);
    for (const row of bulkQueue) {
      if (row.targetPhotoKey) {
        await onSavePhoto(row.targetPhotoKey, row.dataUrl);
        const dtMatch = kioscoCards.find(
          (k) =>
            k.cardKind === 'dt' &&
            (k.photoId === row.targetPhotoKey || `player:${k.id}` === row.targetPhotoKey),
        );
        if (dtMatch) {
          await onSavePhoto(`coach:${dtMatch.id}`, row.dataUrl);
        }
      }
    }
    setBulkProcessing(false);
    const savedCount = bulkQueue.length;
    setBulkQueue([]);
    notify(`${savedCount} fotografías comprimidas e importadas a IndexedDB.`);
  };

  // Password Gate Screen
  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-6">
        <div className="obsidian-panel max-w-md w-full rounded-2xl p-7 space-y-5">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center ${theme.softBadge}`}
            >
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-white uppercase">
                Editor Protegido
              </h1>
              <p className="text-xs text-zinc-400">
                Ingresá la contraseña para modificar cartas, técnicos y fotos
              </p>
            </div>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label
                htmlFor="editor-password-input"
                className="block text-xs font-semibold text-zinc-300 mb-1.5"
              >
                Contraseña de acceso
              </label>
              <input
                id="editor-password-input"
                type="password"
                autoFocus
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  if (passwordError) setPasswordError(null);
                }}
                placeholder="Ingresá contraseña..."
                className="w-full px-4 py-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-amber-400"
              />
              {passwordError && (
                <p className="mt-1.5 text-xs text-rose-400 font-semibold">
                  {passwordError}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-200 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver
              </button>
              <button
                type="submit"
                className={`px-6 py-2.5 rounded-lg text-sm font-bold cursor-pointer ${theme.primaryBtn}`}
              >
                Desbloquear
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const draftClub =
    catalog.clubs.find((c) => c.id === draftPlayer?.clubId) ?? catalog.clubs[0];

  const budgetPoints = draftPlayer
    ? calculateCardPoints(draftPlayer.attack, draftPlayer.defense, draftPlayer.effect)
    : 0;
  const expectedAura = draftPlayer
    ? getExpectedAuraFromStats(draftPlayer.attack, draftPlayer.defense, draftPlayer.effect)
    : 1;
  const targetBudget = draftPlayer ? AURA_BUDGET_BY_COST[draftPlayer.aura] ?? 0 : 0;

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f5efe6] flex flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 px-6 lg:px-8 py-4 border-b border-white/10 bg-zinc-950">
        <div className="flex items-center gap-3.5">
          <ClubCrest club={activeClub} size={40} />
          <div>
            <h1 className="font-display text-2xl font-bold text-white uppercase">
              Editor Integral de {theme.gameTitle}
            </h1>
            <p className="text-xs text-zinc-400">
              Conectado en tiempo real con el catálogo y almacenamiento local IndexedDB
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {statusMessage && (
            <span className="px-3 py-1.5 rounded-lg bg-emerald-950 border border-emerald-500/50 text-emerald-300 text-xs font-semibold">
              {statusMessage}
            </span>
          )}
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-sm font-medium text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Salir del Editor
          </button>
        </div>
      </header>

      {/* Tabs */}
      <nav className="flex flex-wrap items-center gap-2 px-6 lg:px-8 py-3 border-b border-white/10 bg-zinc-950/60">
        {(
          [
            {
              id: 'players',
              label: `Futbolistas (${catalog.players.length})`,
              icon: Users,
            },
            {
              id: 'coaches',
              label: `Directores Técnicos (${catalog.coaches.length})`,
              icon: UserCheck,
            },
            {
              id: 'kiosco',
              label: `Kiosco (Jugadores, DT y Hechizos) (${kioscoCards.length})`,
              icon: Store,
            },
            { id: 'clubs', label: 'Clubes y Temporadas', icon: ShieldPlus },
            { id: 'bulk_photos', label: 'Importar Fotos en Lote', icon: FolderUp },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={`editor-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                activeTab === tab.id
                  ? theme.activeTab
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-600'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Content */}
      <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">
        {/* TAB 1: PLAYERS */}
        {activeTab === 'players' && (
          <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-6">
            {/* Club + Season + Player List */}
            <div className="obsidian-panel rounded-2xl p-4 space-y-3 flex flex-col max-h-[75vh]">
              <select
                aria-label="Filtrar club en futbolistas"
                value={clubFilter}
                onChange={(e) => handleChangeClubFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs font-semibold text-white"
              >
                <option value="all">Todos los clubes</option>
                {catalog.clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <div className="flex items-center justify-between gap-2">
                <select
                  aria-label="Seleccionar temporada a editar"
                  value={seasonFilter}
                  onChange={(e) => {
                    const nextSeason = e.target.value;
                    setSeasonFilter(nextSeason);
                    const first = catalog.players.find((p) => p.seasonId === nextSeason);
                    if (first) handleSelectPlayer(first);
                  }}
                  className="flex-1 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white"
                >
                  {filteredSeasons.map((s) => {
                    const clubTag =
                      catalog.clubs.find((c) => c.id === s.clubId)?.shortName ?? '';
                    return (
                      <option key={s.id} value={s.id}>
                        {clubFilter === 'all' && clubTag ? `[${clubTag}] ${s.label}` : s.label}
                      </option>
                    );
                  })}
                </select>
                <button
                  type="button"
                  onClick={handleCreateNewPlayer}
                  title="Crear nueva carta"
                  className={`p-2 rounded-lg cursor-pointer ${theme.primaryBtn}`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                {seasonPlayers.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPlayer(p)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-xs border cursor-pointer ${
                      selectedPlayerId === p.id
                        ? theme.softBadge
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <span className="font-semibold truncate">{p.name}</span>
                    <span className="text-sky-400 font-bold tabular-nums ml-2">
                      A{p.aura} · {p.attack}/{p.defense}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Player Editor Form + Live Preview */}
            {draftPlayer && (
              <form
                onSubmit={handleSaveDraftPlayer}
                className="obsidian-panel rounded-2xl p-6 grid grid-cols-1 xl:grid-cols-[1fr_250px] gap-6"
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Nombre del Futbolista
                      </label>
                      <input
                        type="text"
                        required
                        value={draftPlayer.name}
                        onChange={(e) =>
                          setDraftPlayer({ ...draftPlayer, name: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Posición
                      </label>
                      <input
                        type="text"
                        required
                        value={draftPlayer.position}
                        onChange={(e) =>
                          setDraftPlayer({ ...draftPlayer, position: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Aura (1–10)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={draftPlayer.aura}
                        onChange={(e) =>
                          setDraftPlayer({
                            ...draftPlayer,
                            aura: Math.max(1, Math.min(10, Number(e.target.value) || 1)),
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Ataque (0–6)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={6}
                        value={draftPlayer.attack}
                        onChange={(e) =>
                          setDraftPlayer({
                            ...draftPlayer,
                            attack: Math.max(0, Math.min(6, Number(e.target.value) || 0)),
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Defensa (0–6)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={6}
                        value={draftPlayer.defense}
                        onChange={(e) =>
                          setDraftPlayer({
                            ...draftPlayer,
                            defense: Math.max(0, Math.min(6, Number(e.target.value) || 0)),
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Rareza
                      </label>
                      <select
                        value={draftPlayer.rarity}
                        onChange={(e) =>
                          setDraftPlayer({
                            ...draftPlayer,
                            rarity: e.target.value as Rarity,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                      >
                        {(Object.keys(RARITY_LABELS) as Rarity[]).map((r) => (
                          <option key={r} value={r}>
                            {RARITY_LABELS[r]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Efecto Especial
                      </label>
                      <select
                        value={draftPlayer.effect}
                        onChange={(e) =>
                          setDraftPlayer({
                            ...draftPlayer,
                            effect: e.target.value as EffectCode,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                      >
                        {(Object.keys(EFFECT_CATALOG) as EffectCode[]).map((code) => (
                          <option key={code} value={code}>
                            {code} — {EFFECT_CATALOG[code].name} (+
                            {EFFECT_CATALOG[code].budgetCost} pts)
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Temporada
                      </label>
                      <select
                        value={draftPlayer.seasonId}
                        onChange={(e) =>
                          setDraftPlayer({ ...draftPlayer, seasonId: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                      >
                        {catalog.seasons.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Aura Budget Indicator */}
                  <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                    <div>
                      <span className="text-zinc-400">Presupuesto Etapa 8: </span>
                      <span className="font-bold text-white">
                        {budgetPoints} pts
                      </span>
                      <span className="text-zinc-400">
                        {' '}
                        (Objetivo Aura {draftPlayer.aura}: {targetBudget} pts)
                      </span>
                    </div>
                    <span
                      className={`font-bold ${
                        budgetPoints === targetBudget
                          ? 'text-emerald-400'
                          : 'text-amber-400'
                      }`}
                    >
                      {budgetPoints === targetBudget
                        ? 'Equilibrada'
                        : `Aura sugerida: ${expectedAura}`}
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">
                      Nota Histórica
                    </label>
                    <textarea
                      rows={2}
                      value={draftPlayer.historicalNote}
                      onChange={(e) =>
                        setDraftPlayer({
                          ...draftPlayer,
                          historicalNote: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-white cursor-pointer">
                      <Upload className="w-4 h-4 text-amber-400" />
                      Subir y Encuadrar Foto
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadPlayerPhoto}
                        className="sr-only"
                      />
                    </label>

                    {photos[draftPlayer.photoId || `player:${draftPlayer.id}`] && (
                      <button
                        type="button"
                        onClick={handleRecropCurrentPlayerPhoto}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-500/40 text-xs font-semibold text-amber-300 cursor-pointer"
                      >
                        <Crop className="w-3.5 h-3.5" />
                        {photos[draftPlayer.photoId || `player:${draftPlayer.id}`].startsWith('data:')
                          ? `Reencuadrar (${Math.max(1, Math.round(estimateDataUrlBytes(photos[draftPlayer.photoId || `player:${draftPlayer.id}`]) / 1024))} KB)`
                          : 'Reencuadrar (Integrada)'}
                      </button>
                    )}

                    <button
                      type="submit"
                      className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold cursor-pointer ${theme.primaryBtn}`}
                    >
                      <Save className="w-4 h-4" />
                      Guardar Cambios
                    </button>
                  </div>
                </div>

                {/* Live Card Preview */}
                <div className="flex flex-col items-center justify-center gap-3 p-4 rounded-xl bg-zinc-950/70 border border-zinc-800">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Vista Previa
                  </span>
                  <FootballCard
                    size="lg"
                    name={draftPlayer.name}
                    position={draftPlayer.position}
                    aura={draftPlayer.aura}
                    attack={draftPlayer.attack}
                    defense={draftPlayer.defense}
                    effect={draftPlayer.effect}
                    effectDescription={EFFECT_CATALOG[draftPlayer.effect].description}
                    rarity={draftPlayer.rarity}
                    photoUrl={
                      photos[draftPlayer.photoId || `player:${draftPlayer.id}`] ||
                      getClubAssets(draftPlayer.clubId).defaultPlayerPortrait
                    }
                    club={draftClub}
                    showDescription
                  />
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 2: COACHES */}
        {activeTab === 'coaches' && (
          <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
            <div className="obsidian-panel rounded-2xl p-4 space-y-2.5">
              <select
                aria-label="Filtrar club en técnicos"
                value={clubFilter}
                onChange={(e) => handleChangeClubFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs font-semibold text-white"
              >
                <option value="all">Todos los clubes</option>
                {catalog.clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {filteredCoaches.map((c) => {
                const cClub = catalog.clubs.find((cl) => cl.id === c.clubId);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedCoachId(c.id);
                      setDraftCoach({ ...c });
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-left text-sm font-semibold border cursor-pointer ${
                      selectedCoachId === c.id
                        ? theme.softBadge
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                    }`}
                  >
                    <span className="truncate">{c.name}</span>
                    {cClub && (
                      <span className="text-[10px] font-bold uppercase opacity-75 ml-2">
                        {cClub.shortName}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {draftCoach && (
              <form
                onSubmit={handleSaveDraftCoach}
                className="obsidian-panel rounded-2xl p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row items-center gap-5">
                  <img
                    src={
                      photos[draftCoach.photoId || `coach:${draftCoach.id}`] ||
                      getClubAssets(draftCoach.clubId).defaultCoachPortrait
                    }
                    alt={draftCoach.name}
                    referrerPolicy="no-referrer"
                    className="w-28 h-28 rounded-xl object-cover border-2 border-amber-400/50"
                  />
                  <div className="space-y-2">
                    <h2 className="font-display text-2xl font-bold text-white">
                      {draftCoach.name}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-white cursor-pointer">
                        <Upload className="w-4 h-4 text-amber-400" />
                        Cambiar y Encuadrar Foto del DT
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleUploadCoachPhoto}
                          className="sr-only"
                        />
                      </label>
                      {photos[draftCoach.photoId || `coach:${draftCoach.id}`] && (
                        <button
                          type="button"
                          onClick={handleRecropCurrentCoachPhoto}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-500/40 text-xs font-semibold text-amber-300 cursor-pointer"
                        >
                          <Crop className="w-3.5 h-3.5" />
                          {photos[draftCoach.photoId || `coach:${draftCoach.id}`].startsWith('data:')
                            ? `Reencuadrar (${Math.max(1, Math.round(estimateDataUrlBytes(photos[draftCoach.photoId || `coach:${draftCoach.id}`]) / 1024))} KB)`
                            : 'Reencuadrar (Integrada)'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">
                      Nombre
                    </label>
                    <input
                      type="text"
                      value={draftCoach.name}
                      onChange={(e) =>
                        setDraftCoach({ ...draftCoach, name: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">
                      Apodo
                    </label>
                    <input
                      type="text"
                      value={draftCoach.nickname}
                      onChange={(e) =>
                        setDraftCoach({ ...draftCoach, nickname: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-amber-500/25 space-y-1">
                  <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                    Órdenes Tácticas Unificadas (Todos los DT)
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {STANDARD_COACH_POWER.powerDescription}
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold cursor-pointer ${theme.primaryBtn}`}
                  >
                    <Save className="w-4 h-4" />
                    Guardar Director Técnico
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 2.5: KIOSCO (JUGADORES, DT Y HECHIZOS) */}
        {activeTab === 'kiosco' && (
          <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
            <div className="obsidian-panel rounded-2xl p-4 space-y-3 flex flex-col max-h-[76vh]">
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  data-testid="editor-kiosco-new-arg"
                  onClick={() => handleCreateKioscoCard('player')}
                  className="inline-flex items-center justify-center gap-1 px-2 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-stone-950 text-[11px] font-black cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Jugador
                </button>
                <button
                  type="button"
                  data-testid="editor-kiosco-new-dt"
                  onClick={() => handleCreateKioscoCard('dt')}
                  className="inline-flex items-center justify-center gap-1 px-2 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 text-[11px] font-black cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  DT
                </button>
                <button
                  type="button"
                  data-testid="editor-kiosco-new-spell"
                  onClick={() => handleCreateKioscoCard('hechizo')}
                  className="inline-flex items-center justify-center gap-1 px-2 py-2 rounded-lg bg-violet-500 hover:bg-violet-400 text-white text-[11px] font-black cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Hechizo
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                {kioscoCards.length === 0 && !draftKiosco ? (
                  <div className="p-4 rounded-xl bg-zinc-950 border border-dashed border-zinc-700 text-xs text-zinc-300 space-y-2 leading-relaxed">
                    <p className="font-bold text-amber-300">
                      Vidriera del Kiosco vacía
                    </p>
                    <p>
                      Usá los botones de arriba para crear cartas de Jugadores, DT o Hechizos y subir sus fotos.
                    </p>
                  </div>
                ) : (
                  kioscoCards.map((kc) => (
                    <button
                      key={kc.id}
                      type="button"
                      data-testid={`editor-kiosco-item-${kc.id}`}
                      onClick={() => {
                        setSelectedKioscoId(kc.id);
                        setDraftKiosco({ ...kc });
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-xs border cursor-pointer ${
                        selectedKioscoId === kc.id
                          ? theme.softBadge
                          : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <span className="font-semibold truncate inline-flex items-center gap-1.5">
                        <span
                          className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                            kc.cardKind === 'hechizo'
                              ? 'bg-violet-500/25 text-violet-200'
                              : kc.cardKind === 'dt'
                                ? 'bg-amber-500/25 text-amber-200'
                                : 'bg-sky-500/25 text-sky-200'
                          }`}
                        >
                          {kc.cardKind === 'hechizo'
                            ? 'HEC'
                            : kc.cardKind === 'dt'
                              ? 'DT'
                              : 'JUG'}
                        </span>
                        <span className="truncate">{kc.name}</span>
                      </span>
                      <span className="text-amber-300 font-bold tabular-nums ml-2 shrink-0">
                        {kc.kioscoPrice ?? 0} M
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>

            {draftKiosco ? (
              <form
                onSubmit={handleSaveDraftKiosco}
                className="obsidian-panel rounded-2xl p-6 grid grid-cols-1 xl:grid-cols-[1fr_316px] gap-6"
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Nombre de la Carta
                      </label>
                      <input
                        type="text"
                        required
                        value={draftKiosco.name}
                        onChange={(e) =>
                          setDraftKiosco({ ...draftKiosco, name: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Categoría en Kiosco
                      </label>
                      <select
                        value={draftKiosco.cardKind ?? 'player'}
                        onChange={(e) => {
                          const nextKind = e.target.value as CardKind;
                          setDraftKiosco({
                            ...draftKiosco,
                            cardKind: nextKind,
                            clubId:
                              nextKind === 'hechizo'
                                ? 'hechizos'
                                : nextKind === 'dt'
                                  ? 'dt'
                                  : 'otros',
                            seasonId:
                              nextKind === 'hechizo'
                                ? 'kiosco-hechizos'
                                : nextKind === 'dt'
                                  ? 'kiosco-dt'
                                  : 'kiosco-otros',
                            position:
                              nextKind === 'hechizo'
                                ? 'Hechizo Instantáneo'
                                : nextKind === 'dt'
                                  ? 'Director Técnico'
                                  : 'Otros Clubes',
                            aura: nextKind === 'dt' ? 1 : draftKiosco.aura,
                            attack:
                              nextKind === 'hechizo' || nextKind === 'dt'
                                ? 0
                                : draftKiosco.attack,
                            defense:
                              nextKind === 'hechizo' || nextKind === 'dt'
                                ? 0
                                : draftKiosco.defense,
                            spellEffect:
                              nextKind === 'hechizo'
                                ? draftKiosco.spellEffect ?? {
                                    kind: 'buff_ally',
                                    value: 2,
                                    secondaryValue: 0,
                                    requiresTarget: 'ally',
                                  }
                                : undefined,
                          });
                        }}
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                      >
                        <option value="player">Carta de Jugador (Otros)</option>
                        <option value="dt">Carta de DT (Táctica Clásica)</option>
                        <option value="hechizo">Carta de Hechizo</option>
                      </select>
                    </div>
                  </div>

                  <div
                    className={`grid grid-cols-2 gap-3 ${
                      draftKiosco.cardKind === 'hechizo' &&
                      (draftKiosco.spellEffect?.kind === 'heal_gol' ||
                        draftKiosco.spellEffect?.kind === 'buff_ally' ||
                        draftKiosco.spellEffect?.kind === 'buff_all_allies' ||
                        draftKiosco.spellEffect?.kind === 'drain_gol')
                        ? 'sm:grid-cols-5'
                        : 'sm:grid-cols-4'
                    }`}
                  >
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Aura (1–10)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={draftKiosco.aura}
                        onChange={(e) =>
                          setDraftKiosco({
                            ...draftKiosco,
                            aura: Math.max(1, Math.min(10, Number(e.target.value) || 1)),
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white tabular-nums"
                      />
                    </div>

                    {draftKiosco.cardKind === 'dt' ? (
                      <div className="col-span-2 px-3 py-2 rounded-lg bg-amber-950/35 border border-amber-500/35 text-[11px] text-amber-200 flex items-center">
                        Poder compartido: Táctica Clásica (1 Aura: +1 Armadura o 1 daño directo por turno).
                      </div>
                    ) : draftKiosco.cardKind !== 'hechizo' ? (
                      <>
                        <div>
                          <label className="block text-xs font-semibold text-zinc-300 mb-1">
                            Ataque (0–8)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={8}
                            value={draftKiosco.attack}
                            onChange={(e) =>
                              setDraftKiosco({
                                ...draftKiosco,
                                attack: Math.max(0, Math.min(8, Number(e.target.value) || 0)),
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-zinc-300 mb-1">
                            Defensa (0–8)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={8}
                            value={draftKiosco.defense}
                            onChange={(e) =>
                              setDraftKiosco({
                                ...draftKiosco,
                                defense: Math.max(0, Math.min(8, Number(e.target.value) || 0)),
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white tabular-nums"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <label className="block text-xs font-semibold text-zinc-300 mb-1">
                            Efecto Hechizo
                          </label>
                          <select
                            value={draftKiosco.spellEffect?.kind ?? 'buff_ally'}
                            onChange={(e) => {
                              const kind = e.target.value as SpellEffectKind;
                              setDraftKiosco({
                                ...draftKiosco,
                                spellEffect: {
                                  ...(draftKiosco.spellEffect ?? { value: 2 }),
                                  kind,
                                  requiresTarget:
                                    kind === 'buff_ally'
                                      ? 'ally'
                                      : kind === 'damage_enemy_unit' ||
                                          kind === 'silence_enemy_unit' ||
                                          kind === 'bounce_enemy_unit' ||
                                          kind === 'debuff_enemy_attack'
                                        ? 'enemy'
                                        : undefined,
                                },
                              });
                            }}
                            className="w-full px-2.5 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white"
                          >
                            <option value="buff_ally">Potenciar Aliado</option>
                            <option value="buff_all_allies">Potenciar Compañeros</option>
                            <option value="heal_gol">Curar Gol del DT</option>
                            <option value="gain_armor">Sumar Armadura al DT</option>
                            <option value="damage_enemy_unit">Dañar Carta Rival</option>
                            <option value="damage_all_units">Dañar a Todos en Cancha</option>
                            <option value="damage_all_enemies">Dañar Solo Rivales en Cancha</option>
                            <option value="damage_rival_dt">Dañar DT Rival</option>
                            <option value="draw_cards">Robar Cartas</option>
                            <option value="destroy_high_attack_units">Destruir 4+ ATQ Global</option>
                            <option value="destroy_high_attack_enemy">Destruir Rival ATQ Alto</option>
                            <option value="silence_enemy_unit">Anular Habilidad Rival</option>
                            <option value="bounce_enemy_unit">Devolver Rival a la Mano</option>
                            <option value="debuff_enemy_attack">Reducir ATQ a Rival</option>
                            <option value="summon_juvenil">Convocar Juvenil Extra</option>
                            <option value="drain_gol">Dañar DT y Curar Goles</option>
                            <option value="grant_aura_coin">Dar Moneda (+1 Aura)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-zinc-300 mb-1">
                            {draftKiosco.spellEffect?.kind === 'destroy_high_attack_units' ||
                            draftKiosco.spellEffect?.kind === 'destroy_high_attack_enemy'
                              ? 'ATQ Mínimo'
                              : draftKiosco.spellEffect?.kind === 'drain_gol'
                                ? 'Daño al Rival'
                                : draftKiosco.spellEffect?.kind === 'summon_juvenil'
                                  ? 'ATQ Juvenil'
                                  : 'Valor Hechizo'}
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={15}
                            value={draftKiosco.spellEffect?.value ?? 2}
                            onChange={(e) =>
                              setDraftKiosco({
                                ...draftKiosco,
                                spellEffect: {
                                  ...(draftKiosco.spellEffect ?? { kind: 'buff_ally', value: 2 }),
                                  value: Math.max(1, Math.min(15, Number(e.target.value) || 1)),
                                },
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white tabular-nums"
                          />
                        </div>
                        {(draftKiosco.spellEffect?.kind === 'heal_gol' ||
                          draftKiosco.spellEffect?.kind === 'gain_armor' ||
                          draftKiosco.spellEffect?.kind === 'damage_enemy_unit' ||
                          draftKiosco.spellEffect?.kind === 'damage_all_enemies' ||
                          draftKiosco.spellEffect?.kind === 'silence_enemy_unit' ||
                          draftKiosco.spellEffect?.kind === 'debuff_enemy_attack' ||
                          draftKiosco.spellEffect?.kind === 'summon_juvenil' ||
                          draftKiosco.spellEffect?.kind === 'buff_ally' ||
                          draftKiosco.spellEffect?.kind === 'buff_all_allies' ||
                          draftKiosco.spellEffect?.kind === 'drain_gol') && (
                          <div>
                            <label className="block text-xs font-semibold text-zinc-300 mb-1">
                              {draftKiosco.spellEffect?.kind === 'heal_gol' ||
                              draftKiosco.spellEffect?.kind === 'gain_armor' ||
                              draftKiosco.spellEffect?.kind === 'damage_enemy_unit' ||
                              draftKiosco.spellEffect?.kind === 'silence_enemy_unit' ||
                              draftKiosco.spellEffect?.kind === 'debuff_enemy_attack'
                                ? 'Cartas Extra'
                                : draftKiosco.spellEffect?.kind === 'drain_gol' ||
                                    draftKiosco.spellEffect?.kind === 'damage_all_enemies'
                                  ? 'Curar Goles'
                                  : draftKiosco.spellEffect?.kind === 'summon_juvenil'
                                    ? 'DEF Juvenil'
                                    : '+Defensa Fija'}
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={10}
                              value={draftKiosco.spellEffect?.secondaryValue ?? 0}
                              onChange={(e) =>
                                setDraftKiosco({
                                  ...draftKiosco,
                                  spellEffect: {
                                    ...(draftKiosco.spellEffect ?? { kind: 'heal_gol', value: 4 }),
                                    secondaryValue: Math.max(
                                      0,
                                      Math.min(10, Number(e.target.value) || 0),
                                    ),
                                  },
                                })
                              }
                              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white tabular-nums"
                            />
                          </div>
                        )}
                      </>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Precio (Monedas)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={5000}
                        step={10}
                        value={draftKiosco.kioscoPrice ?? 300}
                        onChange={(e) =>
                          setDraftKiosco({
                            ...draftKiosco,
                            kioscoPrice: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-amber-300 font-bold tabular-nums"
                      />
                    </div>
                  </div>

                  {draftKiosco.cardKind === 'hechizo' && (
                    <div className="p-3 rounded-xl bg-zinc-950/80 border border-violet-500/30 flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-violet-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(
                            draftKiosco.spellEffect?.summonSelf ||
                              draftKiosco.attack > 0 ||
                              draftKiosco.defense > 0,
                          )}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setDraftKiosco({
                              ...draftKiosco,
                              position: checked
                                ? 'Hechizo · Jugador en Cancha'
                                : 'Hechizo Instantáneo',
                              attack: checked ? Math.max(1, draftKiosco.attack || 2) : 0,
                              defense: checked ? Math.max(1, draftKiosco.defense || 2) : 0,
                              spellEffect: {
                                ...(draftKiosco.spellEffect ?? {
                                  kind: 'buff_all_allies',
                                  value: 1,
                                }),
                                summonSelf: checked,
                              },
                            });
                          }}
                          className="rounded border-violet-400 bg-zinc-900 text-violet-500"
                        />
                        Queda como carta en cancha al jugarse
                      </label>
                      {(draftKiosco.spellEffect?.summonSelf ||
                        draftKiosco.attack > 0 ||
                        draftKiosco.defense > 0) && (
                        <div className="flex items-center gap-3">
                          <label className="inline-flex items-center gap-1.5 text-xs text-zinc-300">
                            ATQ
                            <input
                              type="number"
                              min={0}
                              max={8}
                              value={draftKiosco.attack}
                              onChange={(e) =>
                                setDraftKiosco({
                                  ...draftKiosco,
                                  attack: Math.max(0, Math.min(8, Number(e.target.value) || 0)),
                                })
                              }
                              className="w-16 px-2 py-1 rounded bg-zinc-900 border border-zinc-700 text-xs text-white tabular-nums"
                            />
                          </label>
                          <label className="inline-flex items-center gap-1.5 text-xs text-zinc-300">
                            DEF
                            <input
                              type="number"
                              min={0}
                              max={8}
                              value={draftKiosco.defense}
                              onChange={(e) =>
                                setDraftKiosco({
                                  ...draftKiosco,
                                  defense: Math.max(0, Math.min(8, Number(e.target.value) || 0)),
                                })
                              }
                              className="w-16 px-2 py-1 rounded bg-zinc-900 border border-zinc-700 text-xs text-white tabular-nums"
                            />
                          </label>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Rareza
                      </label>
                      <select
                        value={draftKiosco.rarity}
                        onChange={(e) =>
                          setDraftKiosco({
                            ...draftKiosco,
                            rarity: e.target.value as Rarity,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white"
                      >
                        {(Object.keys(RARITY_LABELS) as Rarity[]).map((r) => (
                          <option key={r} value={r}>
                            {RARITY_LABELS[r]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Modo de Desbloqueo
                      </label>
                      <select
                        value={draftKiosco.kioscoUnlockRule?.type ?? 'free'}
                        onChange={(e) => {
                          const type = e.target.value as KioscoUnlockType;
                          setDraftKiosco({
                            ...draftKiosco,
                            kioscoUnlockRule:
                              type === 'free'
                                ? { type: 'free', label: 'Compra libre' }
                                : {
                                    type,
                                    targetValue:
                                      draftKiosco.kioscoUnlockRule?.targetValue ?? 3,
                                    clubId: draftKiosco.kioscoUnlockRule?.clubId,
                                    label:
                                      draftKiosco.kioscoUnlockRule?.label &&
                                      draftKiosco.kioscoUnlockRule.label !== 'Compra libre'
                                        ? draftKiosco.kioscoUnlockRule.label
                                        : 'Lograr 3 victorias oficiales',
                                  },
                          });
                        }}
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white"
                      >
                        <option value="free">Compra Libre con Monedas</option>
                        <option value="wins_total">Hazaña: Victorias Oficiales</option>
                        <option value="tower_clears">Hazaña: Pisos en La Torre</option>
                        <option value="story_clears">Hazaña: Décadas en Historia</option>
                        <option value="story_club_complete">Hazaña: Club Completo en Historia</option>
                        <option value="album_cards">Hazaña: Cartas en Álbum</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Posición / Etiqueta
                      </label>
                      <input
                        type="text"
                        value={draftKiosco.position}
                        onChange={(e) =>
                          setDraftKiosco({ ...draftKiosco, position: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white"
                      />
                    </div>
                  </div>

                  {draftKiosco.kioscoUnlockRule &&
                    draftKiosco.kioscoUnlockRule.type !== 'free' && (
                    <div className="p-3 rounded-xl bg-zinc-950 border border-amber-500/30 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-amber-300 mb-1">
                          Requisito visible de Hazaña
                        </label>
                        <input
                          type="text"
                          value={draftKiosco.kioscoUnlockRule.label ?? ''}
                          onChange={(e) =>
                            setDraftKiosco({
                              ...draftKiosco,
                              kioscoUnlockRule: {
                                ...draftKiosco.kioscoUnlockRule!,
                                label: e.target.value,
                              },
                            })
                          }
                          placeholder="Ej.: Ganar 5 partidos oficiales"
                          className="w-full px-3 py-1.5 rounded bg-zinc-900 border border-zinc-700 text-xs text-white"
                        />
                      </div>
                      {draftKiosco.kioscoUnlockRule.type === 'story_club_complete' ? (
                        <div>
                          <label className="block text-[11px] font-semibold text-amber-300 mb-1">
                            Club requerido (ID)
                          </label>
                          <select
                            value={draftKiosco.kioscoUnlockRule.clubId ?? 'nob'}
                            onChange={(e) =>
                              setDraftKiosco({
                                ...draftKiosco,
                                kioscoUnlockRule: {
                                  ...draftKiosco.kioscoUnlockRule!,
                                  clubId: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-1.5 rounded bg-zinc-900 border border-zinc-700 text-xs text-white"
                          >
                            {catalog.clubs
                              .filter((c) => !c.towerOnly)
                              .map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name}
                                </option>
                              ))}
                          </select>
                        </div>
                      ) : (
                        <div>
                          <label className="block text-[11px] font-semibold text-amber-300 mb-1">
                            Meta numérica requerida
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={500}
                            value={draftKiosco.kioscoUnlockRule.targetValue ?? 1}
                            onChange={(e) =>
                              setDraftKiosco({
                                ...draftKiosco,
                                kioscoUnlockRule: {
                                  ...draftKiosco.kioscoUnlockRule!,
                                  targetValue: Math.max(1, Number(e.target.value) || 1),
                                },
                              })
                            }
                            className="w-full px-3 py-1.5 rounded bg-zinc-900 border border-zinc-700 text-xs text-white tabular-nums"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {draftKiosco.cardKind === 'hechizo' || draftKiosco.cardKind === 'dt' ? (
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        {draftKiosco.cardKind === 'dt'
                          ? 'Descripción del DT (visible en carta)'
                          : 'Descripción del Hechizo (visible en carta)'}
                      </label>
                      <textarea
                        rows={2}
                        value={draftKiosco.effectDescription}
                        onChange={(e) =>
                          setDraftKiosco({
                            ...draftKiosco,
                            effectDescription: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Efecto de Juego
                      </label>
                      <select
                        value={draftKiosco.effect}
                        onChange={(e) =>
                          setDraftKiosco({
                            ...draftKiosco,
                            effect: e.target.value as EffectCode,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white"
                      >
                        {(Object.keys(EFFECT_CATALOG) as EffectCode[]).map((code) => (
                          <option key={code} value={code}>
                            {code} — {EFFECT_CATALOG[code].name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Foto y Audio MP3 */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <label
                      data-testid="editor-kiosco-upload-photo-btn"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Upload className="w-4 h-4 text-amber-400" />
                      Subir y Encuadrar Imagen
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadKioscoPhoto}
                        className="sr-only"
                      />
                    </label>

                    {(() => {
                      const effectiveAudio =
                        (draftKiosco.audioId && photos[draftKiosco.audioId]) ||
                        draftKiosco.spellEffect?.audioPath;
                      return (
                        <>
                          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-violet-500/40 text-xs font-semibold text-violet-200 cursor-pointer">
                            <Music className="w-4 h-4 text-violet-400" />
                            {effectiveAudio ? 'Cambiar Audio MP3' : 'Subir Audio MP3 (Opcional)'}
                            <input
                              type="file"
                              accept="audio/*"
                              onChange={handleUploadKioscoAudio}
                              className="sr-only"
                            />
                          </label>

                          {effectiveAudio && (
                            <button
                              type="button"
                              data-testid="editor-kiosco-test-audio-btn"
                              onClick={() => soundFx.playCustomAudio(effectiveAudio, true)}
                              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-emerald-500/40 text-xs font-semibold text-emerald-300 cursor-pointer"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              Probar Audio
                            </button>
                          )}
                        </>
                      );
                    })()}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                    {(catalog.kioscoCards ?? []).some((c) => c.id === draftKiosco.id) ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteKioscoCard(draftKiosco.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-xs font-semibold text-rose-200 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Quitar del Kiosco
                      </button>
                    ) : (
                      <span className="text-[11px] text-zinc-400">
                        Borrador nuevo (todavía sin guardar)
                      </span>
                    )}

                    <button
                      type="submit"
                      className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold cursor-pointer ${theme.primaryBtn}`}
                    >
                      <Save className="w-4 h-4" />
                      Guardar Carta en Kiosco
                    </button>
                  </div>
                </div>

                {/* Live Kiosco Card Preview */}
                <div className="flex flex-col items-center justify-center gap-3 p-4 rounded-xl bg-zinc-950/70 border border-zinc-800">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    {draftKiosco.cardKind === 'dt'
                      ? 'Vista Previa DT Kiosco'
                      : 'Vista Previa Kiosco (1 Copia Única)'}
                  </span>
                  <FootballCard
                    size="lg"
                    name={draftKiosco.name}
                    position={draftKiosco.position}
                    aura={draftKiosco.aura}
                    attack={draftKiosco.attack}
                    defense={draftKiosco.defense}
                    effect={draftKiosco.effect}
                    effectDescription={
                      draftKiosco.cardKind === 'hechizo' || draftKiosco.cardKind === 'dt'
                        ? draftKiosco.effectDescription
                        : EFFECT_CATALOG[draftKiosco.effect].description
                    }
                    rarity={draftKiosco.rarity}
                    cardKind={draftKiosco.cardKind}
                    photoUrl={
                      photos[draftKiosco.photoId || `player:${draftKiosco.id}`] ||
                      (draftKiosco.cardKind === 'dt'
                        ? photos[`coach:${draftKiosco.id}`] ||
                          getClubAssets('dt').defaultCoachPortrait
                        : getClubAssets('nob').defaultPlayerPortrait)
                    }
                    club={resolveCardClub(catalog, draftKiosco) ?? catalog.clubs[0]}
                    showDescription
                  />
                </div>
              </form>
            ) : (
              <div className="obsidian-panel rounded-2xl p-8 flex flex-col items-center justify-center text-center space-y-3">
                <Store className="w-10 h-10 text-amber-400" />
                <h2 className="font-display text-2xl font-bold text-white uppercase">
                  Kiosco del Álbum Listo
                </h2>
                <p className="text-xs text-zinc-300 max-w-md leading-relaxed">
                  Elegí una carta de la izquierda para editarla o cargar su foto y audio, o creá una nueva tocando "+ Jugador", "+ DT" o "+ Hechizo".
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CLUBS & SEASONS */}
        {activeTab === 'clubs' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={handleAddClub}
              className="obsidian-panel rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-2xl font-bold text-white">
                Incorporar Nuevo Club
              </h2>
              <p className="text-xs text-zinc-400">
                Cada club mantiene sus propias temporadas, cartas, técnicos y colecciones sin mezclarse.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Nombre del Club (Ej.: Rosario Central)"
                  value={newClubName}
                  onChange={(e) => setNewClubName(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                />
                <input
                  type="text"
                  required
                  maxLength={4}
                  placeholder="Sigla (Ej.: RC)"
                  value={newClubShort}
                  onChange={(e) => setNewClubShort(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                />
              </div>
              <input
                type="text"
                placeholder="Estadio"
                value={newClubStadium}
                onChange={(e) => setNewClubStadium(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              />
              <div className="flex items-center gap-4 text-xs text-zinc-300">
                <label className="flex items-center gap-2">
                  Color 1:
                  <input
                    type="color"
                    value={newClubPrimary}
                    onChange={(e) => setNewClubPrimary(e.target.value)}
                    className="w-8 h-8 rounded bg-transparent cursor-pointer"
                  />
                </label>
                <label className="flex items-center gap-2">
                  Color 2:
                  <input
                    type="color"
                    value={newClubSecondary}
                    onChange={(e) => setNewClubSecondary(e.target.value)}
                    className="w-8 h-8 rounded bg-transparent cursor-pointer"
                  />
                </label>
              </div>
              <button
                type="submit"
                className={`px-5 py-2.5 rounded-lg text-sm font-bold cursor-pointer ${theme.primaryBtn}`}
              >
                Agregar Club
              </button>
            </form>

            <form
              onSubmit={handleAddSeason}
              className="obsidian-panel rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-2xl font-bold text-white">
                Agregar Temporada Histórica
              </h2>
              <select
                value={newSeasonClubId}
                onChange={(e) => setNewSeasonClubId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              >
                {catalog.clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Etiqueta (Ej.: 2020–2029)"
                value={newSeasonLabel}
                onChange={(e) => setNewSeasonLabel(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Director Técnico de la temporada"
                value={newSeasonCoachName}
                onChange={(e) => setNewSeasonCoachName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              />
              <button
                type="submit"
                className={`px-5 py-2.5 rounded-lg text-sm font-bold cursor-pointer ${theme.primaryBtn}`}
              >
                Crear Temporada
              </button>
            </form>
          </div>
        )}

        {/* TAB 4: BULK PHOTO IMPORT */}
        {activeTab === 'bulk_photos' && (
          <div className="obsidian-panel rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Importación Masiva de Fotografías (PC Local)
                </h2>
                <p className="text-xs text-zinc-400">
                  Seleccioná hasta 80+ imágenes desde cualquier carpeta de tu PC. El juego las redimensiona, comprime y asigna automáticamente al club elegido.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  aria-label="Club destino para importación masiva"
                  value={bulkClubFilter}
                  onChange={(e) => setBulkClubFilter(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-xs font-semibold text-white"
                >
                  <option value="all">Todos los clubes y Kiosco</option>
                  {catalog.clubs.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                  {KIOSCO_SPECIAL_CLUBS.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.name} (Kiosco)
                    </option>
                  ))}
                </select>
                <label className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold cursor-pointer ${theme.primaryBtn}`}>
                  <FolderUp className="w-4 h-4" />
                  Elegir Carpeta / Archivos
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleBulkFilesSelect}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {bulkProcessing && (
              <p className="text-sm text-amber-300 font-semibold">
                Procesando y comprimiendo imágenes...
              </p>
            )}

            {bulkQueue.length > 0 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[52vh] overflow-y-auto pr-1">
                  {bulkQueue.map((row, idx) => (
                    <div
                      key={`${row.fileName}-${idx}`}
                      className="flex items-center gap-3 p-3 rounded-xl bg-zinc-950 border border-zinc-800"
                    >
                      <img
                        src={row.dataUrl}
                        alt={row.fileName}
                        referrerPolicy="no-referrer"
                        className="w-12 h-14 rounded-lg object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                          <span className="truncate">
                            {row.fileName} ({Math.max(1, Math.round(row.bytes / 1024))} KB)
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setCropSession({
                                sourceUrl: row.dataUrl,
                                title: row.fileName,
                                mode: row.targetPhotoKey.startsWith('coach:') ? 'coach' : 'player',
                                bulkIndex: idx,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-amber-500/40 text-[11px] font-semibold text-amber-300 cursor-pointer shrink-0"
                          >
                            <Crop className="w-3 h-3" />
                            Encuadrar
                          </button>
                        </div>
                        <select
                          value={row.targetPhotoKey}
                          onChange={(e) => {
                            const val = e.target.value;
                            setBulkQueue((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, targetPhotoKey: val } : item,
                              ),
                            );
                          }}
                          className="w-full px-2.5 py-1.5 rounded bg-zinc-900 border border-zinc-700 text-xs text-white"
                        >
                          <optgroup label="Futbolistas">
                            {(bulkClubFilter === 'all'
                              ? catalog.players
                              : catalog.players.filter((p) => p.clubId === bulkClubFilter)
                            ).map((p) => (
                              <option key={p.id} value={`player:${p.id}`}>
                                {p.name}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Kiosco (Jugadores, DT y Hechizos)">
                            {(bulkClubFilter === 'all'
                              ? kioscoCards
                              : kioscoCards.filter((k) => k.clubId === bulkClubFilter)
                            ).map((k) => (
                              <option key={k.id} value={k.photoId || `player:${k.id}`}>
                                {k.name}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Directores Técnicos">
                            {(bulkClubFilter === 'all'
                              ? catalog.coaches
                              : catalog.coaches.filter((c) => c.clubId === bulkClubFilter)
                            ).map((c) => (
                              <option key={c.id} value={`coach:${c.id}`}>
                                DT: {c.name}
                              </option>
                            ))}
                          </optgroup>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleCommitBulkPhotos}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    Guardar {bulkQueue.length} Fotografías en IndexedDB
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {cropSession && (
        <PhotoCropModal
          sourceUrl={cropSession.sourceUrl}
          title={cropSession.title}
          mode={
            cropSession.mode === 'coach' ||
            (cropSession.mode === 'kiosco' && draftKiosco?.cardKind === 'dt')
              ? 'coach'
              : 'player'
          }
          onCancel={() => setCropSession(null)}
          onConfirm={handleConfirmCrop}
        />
      )}
    </div>
  );
};
