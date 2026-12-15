import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KIOSCO_REWARDS,
  applyMatchKioscoReward,
  claimKioscoMilestone,
  createInitialKioscoProgress,
  evaluateKioscoMilestones,
  getTrackedKioscoCardProgress,
  normalizeKioscoProgress,
  redeemKioscoCard,
  toggleTrackKioscoCard,
} from './kioscoEngine';
import { createDefaultCatalog } from '../data/newellsCatalog';
import { MatchState, PlayerCardTemplate, Profile } from '../types/game';

function makeProfile(overrides: Partial<Profile> = {}): Profile {
  return {
    id: 'p_test',
    slotNumber: 1,
    name: 'Tester',
    clubId: 'nob',
    seasonId: 'nob_1990',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    unlockedCardIds: ['nob_1990_01'],
    towerClearedSeasonIds: [],
    stats: {
      matchesPlayed: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      totalDamageDealt: 0,
      totalCardsPlayed: 0,
    },
    matchHistory: [],
    ...overrides,
  };
}

function makeFinishedMatch(overrides: Partial<MatchState> = {}): MatchState {
  return {
    id: 'm_1',
    mode: 'torre',
    towerSeasonId: 'nob_1970',
    turnNumber: 6,
    maxTurns: 20,
    activeSide: 'player',
    phase: 'victory',
    pendingCardTarget: null,
    player: {} as MatchState['player'],
    ai: {} as MatchState['ai'],
    combatLog: [],
    winner: 'player',
    endReason: 'Gol rival agotado',
    cardsPlayedCount: 6,
    damageDealtToRival: 20,
    ...overrides,
  };
}

test('todos los perfiles arrancan exactamente con 0 monedas', () => {
  const initial = createInitialKioscoProgress();
  assert.equal(initial.coins, 0);
  assert.equal(initial.totalCoinsEarned, 0);
  assert.equal(normalizeKioscoProgress(undefined).coins, 0);
  assert.equal(normalizeKioscoProgress({ coins: -50 }).coins, 0);
});

test('draft, amistoso, tutorial y pvp local otorgan 0 monedas', () => {
  const catalog = createDefaultCatalog();
  const profile = makeProfile();

  for (const scenario of [
    makeFinishedMatch({ mode: 'draft' }),
    makeFinishedMatch({ mode: 'amistoso' }),
    makeFinishedMatch({ mode: 'torre', isTutorial: true }),
    makeFinishedMatch({ mode: 'torre', isLocalPvp: true }),
  ]) {
    const res = applyMatchKioscoReward(profile, scenario, catalog);
    assert.equal(res.breakdown.eligible, false);
    assert.equal(res.breakdown.totalAwarded, 0);
    assert.equal(res.nextKiosco.coins, 0);
  }
});

test('torre paga 40 base + 150 primera victoria en debut, y 40 en revancha; derrota paga 15', () => {
  const catalog = createDefaultCatalog();
  let profile = makeProfile();

  const win1 = applyMatchKioscoReward(
    profile,
    makeFinishedMatch({ mode: 'torre', towerSeasonId: 'nob_1970', winner: 'player' }),
    catalog,
  );
  assert.equal(win1.breakdown.baseCoins, KIOSCO_REWARDS.BASE_WIN);
  assert.equal(win1.breakdown.firstWinBonus, KIOSCO_REWARDS.FIRST_WIN_TORRE);
  assert.equal(win1.breakdown.totalAwarded, 190);
  assert.equal(win1.nextKiosco.coins, 190);

  profile = { ...profile, kiosco: win1.nextKiosco };
  const win2SameSeason = applyMatchKioscoReward(
    profile,
    makeFinishedMatch({ mode: 'torre', towerSeasonId: 'nob_1970', winner: 'player' }),
    catalog,
  );
  assert.equal(win2SameSeason.breakdown.firstWinBonus, 0);
  assert.equal(win2SameSeason.breakdown.totalAwarded, 40);
  assert.equal(win2SameSeason.nextKiosco.coins, 230);

  profile = { ...profile, kiosco: win2SameSeason.nextKiosco };
  const loss = applyMatchKioscoReward(
    profile,
    makeFinishedMatch({ mode: 'torre', towerSeasonId: 'carc_1970', winner: 'ai', phase: 'defeat' }),
    catalog,
  );
  assert.equal(loss.breakdown.baseCoins, KIOSCO_REWARDS.BASE_DRAW_OR_LOSS);
  assert.equal(loss.breakdown.firstWinBonus, 0);
  assert.equal(loss.nextKiosco.coins, 245);
});

test('historia paga igual en fácil, mediano y difícil, y da +300 al completar un club', () => {
  const catalog = createDefaultCatalog();

  for (const difficulty of ['facil', 'mediano', 'dificil'] as const) {
    const p = makeProfile();
    const res = applyMatchKioscoReward(
      p,
      makeFinishedMatch({
        mode: 'historia',
        storySeasonId: 'nob-1970',
        aiDifficulty: difficulty,
        winner: 'player',
      }),
      catalog,
    );
    assert.equal(
      res.breakdown.totalAwarded,
      KIOSCO_REWARDS.BASE_WIN + KIOSCO_REWARDS.FIRST_WIN_HISTORIA,
    );
  }

  const profileAlmostDone = makeProfile({
    storyCampaign: {
      difficulty: 'facil',
      startedAt: '2026-01-01T00:00:00.000Z',
      clearedSeasonIds: ['nob-1970', 'nob-1980', 'nob-1990', 'nob-2000'],
      introSeenDecades: [1970, 1980, 1990, 2000, 2010],
      unlockedTrophyIds: [],
    },
  });
  const clubDone = applyMatchKioscoReward(
    profileAlmostDone,
    makeFinishedMatch({
      mode: 'historia',
      storySeasonId: 'nob-2010',
      winner: 'player',
    }),
    catalog,
  );
  assert.equal(clubDone.breakdown.storyClubBonus, KIOSCO_REWARDS.STORY_CLUB_COMPLETE);
  assert.equal(clubDone.breakdown.totalAwarded, 40 + 120 + 300);
});

test('hitos del álbum se habilitan sin azar y no permiten doble cobro', () => {
  const catalog = createDefaultCatalog();
  let profile = makeProfile();
  const win = applyMatchKioscoReward(
    profile,
    makeFinishedMatch({ mode: 'torre', towerSeasonId: 'nob_1970', winner: 'player' }),
    catalog,
  );
  profile = { ...profile, kiosco: win.nextKiosco };

  const evalList = evaluateKioscoMilestones(profile);
  const debut = evalList.find((e) => e.milestone.id === 'm_debut_win');
  assert.ok(debut?.claimable);

  const claim1 = claimKioscoMilestone(profile, 'm_debut_win');
  assert.equal(claim1.ok, true);
  assert.equal(claim1.rewardCoins, 60);
  assert.equal(claim1.nextKiosco.coins, 250);

  profile = { ...profile, kiosco: claim1.nextKiosco };
  const claim2 = claimKioscoMilestone(profile, 'm_debut_win');
  assert.equal(claim2.ok, false);
});

test('canje y seguimiento de carta única del kiosco (hazaña + monedas + 1 copia)', () => {
  const catalog = createDefaultCatalog();
  const sampleMessi: PlayerCardTemplate = {
    id: 'arg_messi',
    clubId: 'arg',
    seasonId: 'arg_seleccion',
    numberInSeason: 10,
    name: 'Lionel Messi (Selección)',
    position: 'DEL',
    aura: 5,
    attack: 7,
    defense: 5,
    effect: 'E2',
    effectDescription: 'Carga',
    rarity: 'legendaria',
    historicalNote: 'Campeón del Mundo 2022',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 300,
    kioscoUnlockRule: {
      type: 'tower_clears',
      targetValue: 2,
      label: 'Lograr 2 victorias en La Torre',
    },
  };

  let profile = makeProfile({
    kiosco: {
      ...createInitialKioscoProgress(),
      coins: 200,
      totalCoinsEarned: 200,
      firstWinTorreIds: ['nob_1970'],
    },
  });

  profile = { ...profile, kiosco: toggleTrackKioscoCard(profile.kiosco, sampleMessi.id) };
  const tracked1 = getTrackedKioscoCardProgress(profile, [sampleMessi], catalog);
  assert.ok(tracked1);
  assert.equal(tracked1.missingCoins, 100);
  assert.equal(tracked1.unlockStatus.unlocked, false);

  const failedRedeem = redeemKioscoCard(profile, sampleMessi, catalog);
  assert.equal(failedRedeem.ok, false);

  profile = {
    ...profile,
    kiosco: {
      ...profile.kiosco!,
      coins: 350,
      firstWinTorreIds: ['nob_1970', 'carc_1970'],
    },
  };
  const okRedeem = redeemKioscoCard(profile, sampleMessi, catalog);
  assert.equal(okRedeem.ok, true);
  assert.equal(okRedeem.nextKiosco.coins, 50);
  assert.equal(okRedeem.nextKiosco.trackedCardId, undefined);
  assert.ok(okRedeem.nextKiosco.ownedKioscoCardIds.includes(sampleMessi.id));
  assert.ok(okRedeem.nextUnlockedCardIds.includes(sampleMessi.id));

  // No permite volver a canjear una segunda copia
  const secondRedeem = redeemKioscoCard(
    {
      ...profile,
      kiosco: okRedeem.nextKiosco,
      unlockedCardIds: okRedeem.nextUnlockedCardIds,
    },
    sampleMessi,
    catalog,
  );
  assert.equal(secondRedeem.ok, false);
});

test('catálogo inicial del kiosco trae los 113 ítems oficiales en compra libre (62 jugadores en Otros + 13 DTs + 38 hechizos)', async () => {
  const { KIOSCO_SPECIAL_CLUBS } = await import('../data/kioscoCatalog');
  const otrosClub = KIOSCO_SPECIAL_CLUBS.find((c) => c.id === 'otros');
  assert.ok(otrosClub);
  assert.equal(otrosClub.name, 'Otros');
  assert.equal(otrosClub.shortName, 'OTR');
  assert.equal(KIOSCO_SPECIAL_CLUBS.some((c) => c.id === 'arg'), false);

  const catalog = createDefaultCatalog();
  assert.equal(catalog.version, 24);
  const cards = catalog.kioscoCards ?? [];
  assert.equal(cards.length, 113);
  assert.equal(new Set(cards.map((c) => c.id)).size, 113);

  const kioscoPlayers = cards.filter((c) => c.cardKind === 'player');
  assert.equal(kioscoPlayers.length, 62);
  const kioscoDts = cards.filter((c) => c.cardKind === 'dt');
  assert.equal(kioscoDts.length, 13);
  const kioscoSpells = cards.filter((c) => c.cardKind === 'hechizo');
  assert.equal(kioscoSpells.length, 38);

  const maradona = cards.find((c) => c.id === 'kiosco-arg-maradona-86');
  const caruso = cards.find((c) => c.id === 'kiosco-dt-caruso-lombardi');
  const silva = cards.find((c) => c.id === 'kiosco-hechizo-tanque-silva');
  const tatatatan = cards.find((c) => c.id === 'kiosco-hechizo-tatatatan');
  const cvitanich = cards.find((c) => c.id === 'kiosco-hechizo-cvitanich');
  const martiiin = cards.find((c) => c.id === 'kiosco-hechizo-martiiin');
  const kiko = cards.find((c) => c.id === 'kiosco-hechizo-kiko-zona-sur');
  const estadio = cards.find((c) => c.id === 'kiosco-hechizo-cerrar-estadio');
  const estamosEnLaB = cards.find((c) => c.id === 'kiosco-hechizo-estamos-en-la-b');
  const canchaBobo = cards.find((c) => c.id === 'kiosco-hechizo-a-la-cancha-bobo');
  const paty = cards.find((c) => c.id === 'kiosco-hechizo-15-pesos-paty');

  assert.ok(maradona);
  assert.equal(maradona.cardKind, 'player');
  assert.equal(maradona.clubId, 'otros');
  assert.equal(maradona.seasonId, 'kiosco-otros');
  assert.equal(maradona.aura, 10);
  assert.equal(maradona.attack, 6);
  assert.equal(maradona.defense, 3);
  assert.equal(maradona.effect, 'E2');
  assert.equal(maradona.kioscoUnlockRule?.type, 'free');

  const expectedNewPlayers: Array<{
    id: string;
    name: string;
    effect: 'E1' | 'E2';
    attack: number;
    defense: number;
    aura: number;
    price: number;
  }> = [
    { id: 'kiosco-otros-lionel-messi', name: 'Lionel Messi', effect: 'E2', attack: 6, defense: 6, aura: 10, price: 700 },
    { id: 'kiosco-otros-emiliano-martinez', name: 'Emiliano Martínez', effect: 'E1', attack: 3, defense: 6, aura: 7, price: 500 },
    { id: 'kiosco-otros-javier-zanetti', name: 'Javier Zanetti', effect: 'E1', attack: 3, defense: 5, aura: 6, price: 500 },
    { id: 'kiosco-otros-picante-pereyra', name: 'César "Picante" Pereyra', effect: 'E2', attack: 4, defense: 3, aura: 5, price: 400 },
    { id: 'kiosco-otros-juan-carlos-olave', name: 'Juan Carlos Olave', effect: 'E1', attack: 3, defense: 5, aura: 6, price: 400 },
    { id: 'kiosco-otros-pulga-rodriguez', name: 'Luis Miguel "Pulga" Rodríguez', effect: 'E2', attack: 4, defense: 3, aura: 4, price: 400 },
    { id: 'kiosco-otros-cholo-guinazu', name: 'Horacio "Cholo" Guiñazú', effect: 'E2', attack: 4, defense: 3, aura: 4, price: 400 },
    { id: 'kiosco-otros-trinche-carlovich', name: 'Tomás "Trinche" Carlovich', effect: 'E2', attack: 6, defense: 4, aura: 7, price: 600 },
    { id: 'kiosco-otros-nereo-champagne', name: 'Nereo Champagne', effect: 'E1', attack: 3, defense: 3, aura: 4, price: 400 },
    { id: 'kiosco-otros-nicolas-cambiasso', name: 'Nicolás Cambiasso', effect: 'E1', attack: 3, defense: 3, aura: 4, price: 400 },
    { id: 'kiosco-otros-rene-higuita', name: 'René Higuita', effect: 'E1', attack: 3, defense: 5, aura: 6, price: 600 },
    { id: 'kiosco-otros-carlos-valderrama', name: 'Carlos Valderrama', effect: 'E2', attack: 5, defense: 4, aura: 7, price: 600 },
    { id: 'kiosco-otros-diego-lugano', name: 'Diego Alfredo Lugano', effect: 'E1', attack: 3, defense: 4, aura: 5, price: 500 },
    { id: 'kiosco-otros-alvaro-recoba', name: 'Álvaro Recoba', effect: 'E2', attack: 4, defense: 3, aura: 5, price: 500 },
    { id: 'kiosco-otros-elias-figueroa', name: 'Elías Figueroa', effect: 'E1', attack: 3, defense: 5, aura: 6, price: 500 },
    { id: 'kiosco-otros-alfredo-di-stefano', name: 'Alfredo Di Stéfano', effect: 'E2', attack: 6, defense: 4, aura: 8, price: 600 },
    { id: 'kiosco-otros-angel-labruna', name: 'Ángel Labruna', effect: 'E2', attack: 6, defense: 3, aura: 8, price: 600 },
    { id: 'kiosco-otros-omar-sivori', name: 'Omar Sívori', effect: 'E2', attack: 6, defense: 4, aura: 8, price: 600 },
    { id: 'kiosco-otros-amadeo-carrizo', name: 'Amadeo Carrizo', effect: 'E1', attack: 3, defense: 5, aura: 6, price: 500 },
    { id: 'kiosco-otros-jose-sanfilippo', name: 'José Sanfilippo', effect: 'E2', attack: 6, defense: 4, aura: 8, price: 600 },
    { id: 'kiosco-otros-silvio-marzolini', name: 'Silvio Marzolini', effect: 'E2', attack: 4, defense: 3, aura: 5, price: 500 },
  ];

  for (const spec of expectedNewPlayers) {
    const found = cards.find((c) => c.id === spec.id);
    assert.ok(found, `Falta jugador ${spec.name}`);
    assert.equal(found.name, spec.name);
    assert.equal(found.cardKind, 'player');
    assert.equal(found.isKioscoCard, true);
    assert.equal(found.clubId, 'otros');
    assert.equal(found.seasonId, 'kiosco-otros');
    assert.equal(found.maxCopiesInDeck, 1);
    assert.equal(found.effect, spec.effect);
    assert.equal(found.attack, spec.attack);
    assert.equal(found.defense, spec.defense);
    assert.equal(found.aura, spec.aura);
    assert.equal(found.kioscoPrice, spec.price);
    assert.equal(found.kioscoUnlockRule?.type, 'free');
    assert.ok(found.position.trim().length > 0);
    assert.ok(found.historicalNote.trim().length > 10);
    assert.ok(found.biography?.bio && found.biography.bio.length > 20);
    assert.ok(found.biography?.trayectoria && found.biography.trayectoria.length > 5);
    assert.ok(found.biography?.palmares && found.biography.palmares.length > 5);
    assert.ok(found.biography?.potreroFact && found.biography.potreroFact.length > 10);
    assert.equal(found.photoId, undefined);
    assert.equal(found.audioId, undefined);
  }

  assert.ok(caruso);
  assert.equal(caruso.cardKind, 'dt');
  assert.equal(caruso.kioscoUnlockRule?.type, 'free');

  assert.ok(silva);
  assert.equal(silva.cardKind, 'hechizo');
  assert.equal(silva.aura, 3);
  assert.equal(silva.spellEffect?.kind, 'buff_ally');
  assert.equal(silva.spellEffect?.value, 2);
  assert.equal(silva.spellEffect?.requiresTarget, 'ally');
  assert.equal(silva.kioscoUnlockRule?.type, 'free');

  assert.ok(tatatatan);
  assert.equal(tatatatan.name, 'Tatatatán');
  assert.equal(tatatatan.cardKind, 'hechizo');
  assert.equal(tatatatan.aura, 4);
  assert.equal(tatatatan.kioscoPrice, 400);
  assert.equal(tatatatan.maxCopiesInDeck, 1);
  assert.equal(tatatatan.kioscoUnlockRule?.type, 'free');
  assert.equal(tatatatan.spellEffect?.kind, 'heal_gol');
  assert.equal(tatatatan.spellEffect?.value, 4);
  assert.equal(tatatatan.spellEffect?.secondaryValue, 1);
  assert.equal(tatatatan.spellEffect?.audioPath, '/assets/aistudio/tatatatan_9770af3e.mp3');

  assert.ok(cvitanich);
  assert.equal(cvitanich.name, 'Señora te confunde con Cvitanich');
  assert.equal(cvitanich.cardKind, 'hechizo');
  assert.equal(cvitanich.aura, 4);
  assert.equal(cvitanich.kioscoPrice, 400);
  assert.equal(cvitanich.maxCopiesInDeck, 1);
  assert.equal(cvitanich.kioscoUnlockRule?.type, 'free');
  assert.equal(cvitanich.spellEffect?.kind, 'damage_all_units');
  assert.equal(cvitanich.spellEffect?.value, 2);
  assert.equal(cvitanich.spellEffect?.audioPath, '/assets/aistudio/cvitanich_05bd0f87.mp3');

  assert.ok(martiiin);
  assert.equal(martiiin.name, 'Martiiin');
  assert.equal(martiiin.cardKind, 'hechizo');
  assert.equal(martiiin.aura, 3);
  assert.equal(martiiin.kioscoPrice, 300);
  assert.equal(martiiin.maxCopiesInDeck, 1);
  assert.equal(martiiin.kioscoUnlockRule?.type, 'free');
  assert.equal(martiiin.spellEffect?.kind, 'buff_ally');
  assert.equal(martiiin.spellEffect?.value, 2);
  assert.equal(martiiin.spellEffect?.secondaryValue, 1);

  assert.ok(kiko);
  assert.equal(kiko.name, 'Kiko de zona sur');
  assert.equal(kiko.cardKind, 'hechizo');
  assert.equal(kiko.aura, 4);
  assert.equal(kiko.attack, 2);
  assert.equal(kiko.defense, 3);
  assert.equal(kiko.kioscoPrice, 400);
  assert.equal(kiko.kioscoUnlockRule?.type, 'free');
  assert.equal(kiko.spellEffect?.kind, 'buff_all_allies');
  assert.equal(kiko.spellEffect?.summonSelf, true);

  assert.ok(estadio);
  assert.equal(estadio.name, 'Tenés que cerrar el estadio');
  assert.equal(estadio.cardKind, 'hechizo');
  assert.equal(estadio.aura, 6);
  assert.equal(estadio.attack, 5);
  assert.equal(estadio.defense, 3);
  assert.equal(estadio.kioscoPrice, 600);
  assert.equal(estadio.kioscoUnlockRule?.type, 'free');
  assert.equal(estadio.spellEffect?.kind, 'buff_all_allies');
  assert.equal(estadio.spellEffect?.value, 1);
  assert.equal(estadio.spellEffect?.secondaryValue, 1);
  assert.equal(estadio.spellEffect?.summonSelf, true);

  assert.ok(estamosEnLaB);
  assert.equal(estamosEnLaB.name, 'Estamos en la B');
  assert.equal(estamosEnLaB.cardKind, 'hechizo');
  assert.equal(estamosEnLaB.aura, 5);
  assert.equal(estamosEnLaB.attack, 3);
  assert.equal(estamosEnLaB.defense, 3);
  assert.equal(estamosEnLaB.kioscoPrice, 500);
  assert.equal(estamosEnLaB.kioscoUnlockRule?.type, 'free');
  assert.equal(estamosEnLaB.spellEffect?.kind, 'destroy_high_attack_units');
  assert.equal(estamosEnLaB.spellEffect?.value, 4);
  assert.equal(estamosEnLaB.spellEffect?.summonSelf, true);

  assert.ok(canchaBobo);
  assert.equal(canchaBobo.name, 'A la cancha bobo');
  assert.equal(canchaBobo.cardKind, 'hechizo');
  assert.equal(canchaBobo.aura, 4);
  assert.equal(canchaBobo.attack, 2);
  assert.equal(canchaBobo.defense, 3);
  assert.equal(canchaBobo.kioscoPrice, 500);
  assert.equal(canchaBobo.kioscoUnlockRule?.type, 'free');
  assert.equal(canchaBobo.spellEffect?.kind, 'drain_gol');
  assert.equal(canchaBobo.spellEffect?.value, 3);
  assert.equal(canchaBobo.spellEffect?.secondaryValue, 3);
  assert.equal(canchaBobo.spellEffect?.summonSelf, true);

  assert.ok(paty);
  assert.equal(paty.name, '15 pesos un paty');
  assert.equal(paty.cardKind, 'hechizo');
  assert.equal(paty.aura, 3);
  assert.equal(paty.attack, 2);
  assert.equal(paty.defense, 2);
  assert.equal(paty.kioscoPrice, 400);
  assert.equal(paty.kioscoUnlockRule?.type, 'free');
  assert.equal(paty.spellEffect?.kind, 'grant_aura_coin');
  assert.equal(paty.spellEffect?.value, 1);
  assert.equal(paty.spellEffect?.summonSelf, true);

  const richProfile = makeProfile({
    unlockedCoachIds: ['coach-bielsa'],
    kiosco: {
      ...createInitialKioscoProgress(),
      coins: 1500,
      totalCoinsEarned: 1500,
    },
  });

  const dtRedeem = redeemKioscoCard(richProfile, caruso, catalog);
  assert.equal(dtRedeem.ok, true);
  assert.ok(dtRedeem.nextUnlockedCoachIds.includes(caruso.id));
  assert.ok(!dtRedeem.nextUnlockedCardIds.includes(caruso.id));
  assert.ok(dtRedeem.nextKiosco.ownedKioscoCardIds.includes(caruso.id));

  const maradonaRedeem = redeemKioscoCard(
    {
      ...richProfile,
      kiosco: dtRedeem.nextKiosco,
      unlockedCoachIds: dtRedeem.nextUnlockedCoachIds,
    },
    maradona,
    catalog,
  );
  assert.equal(maradonaRedeem.ok, true);
  assert.ok(maradonaRedeem.nextUnlockedCardIds.includes(maradona.id));

  const tatatatanRedeem = redeemKioscoCard(
    {
      ...richProfile,
      kiosco: maradonaRedeem.nextKiosco,
      unlockedCoachIds: maradonaRedeem.nextUnlockedCoachIds,
      unlockedCardIds: maradonaRedeem.nextUnlockedCardIds,
    },
    tatatatan,
    catalog,
  );
  assert.equal(tatatatanRedeem.ok, true);
  assert.equal(tatatatanRedeem.nextKiosco.coins, 100);
  assert.ok(tatatatanRedeem.nextUnlockedCardIds.includes(tatatatan.id));
  assert.ok(tatatatanRedeem.nextKiosco.ownedKioscoCardIds.includes(tatatatan.id));

  const cvitanichRedeem = redeemKioscoCard(
    {
      ...richProfile,
      kiosco: {
        ...tatatatanRedeem.nextKiosco,
        coins: 500,
      },
      unlockedCoachIds: tatatatanRedeem.nextUnlockedCoachIds,
      unlockedCardIds: tatatatanRedeem.nextUnlockedCardIds,
    },
    cvitanich,
    catalog,
  );
  assert.equal(cvitanichRedeem.ok, true);
  assert.equal(cvitanichRedeem.nextKiosco.coins, 100);
  assert.ok(cvitanichRedeem.nextUnlockedCardIds.includes(cvitanich.id));
  assert.ok(cvitanichRedeem.nextKiosco.ownedKioscoCardIds.includes(cvitanich.id));
});

test('los 62 jugadores del kiosco conservan clubId otros en el álbum pero muestran y buscan por su club/selección real', async () => {
  const { KIOSCO_SPECIAL_CLUBS, resolveCardClub } = await import('../data/kioscoCatalog');
  const { DEFAULT_PLAYER_FILTERS, filterPlayers } = await import('./cardFilters');
  const catalog = createDefaultCatalog();
  const cards = catalog.kioscoCards ?? [];

  assert.deepEqual(
    KIOSCO_SPECIAL_CLUBS.map((c) => c.id),
    ['otros', 'dt', 'hechizos'],
  );

  const expectedOrigins: Array<[string, string]> = [
    ['kiosco-arg-maradona-86', 'afa'],
    ['kiosco-otros-lionel-messi', 'afa'],
    ['kiosco-otros-emiliano-martinez', 'afa'],
    ['kiosco-otros-javier-zanetti', 'afa'],
    ['kiosco-otros-picante-pereyra', 'belgrano'],
    ['kiosco-otros-juan-carlos-olave', 'belgrano'],
    ['kiosco-otros-pulga-rodriguez', 'atletico-tucuman'],
    ['kiosco-otros-cholo-guinazu', 'talleres'],
    ['kiosco-otros-trinche-carlovich', 'central-cordoba-rosario'],
    ['kiosco-otros-nereo-champagne', 'olimpo'],
    ['kiosco-otros-nicolas-cambiasso', 'all-boys'],
    ['kiosco-otros-rene-higuita', 'colombia'],
    ['kiosco-otros-carlos-valderrama', 'colombia'],
    ['kiosco-otros-diego-lugano', 'uruguay'],
    ['kiosco-otros-alvaro-recoba', 'uruguay'],
    ['kiosco-otros-elias-figueroa', 'chile'],
    ['kiosco-otros-alfredo-di-stefano', 'carp'],
    ['kiosco-otros-angel-labruna', 'carp'],
    ['kiosco-otros-omar-sivori', 'carp'],
    ['kiosco-otros-amadeo-carrizo', 'carp'],
    ['kiosco-otros-jose-sanfilippo', 'casla'],
    ['kiosco-otros-silvio-marzolini', 'cabj'],
    ['kiosco-otros-mauro-camoranesi', 'lan'],
    ['kiosco-otros-daniele-de-rossi', 'cabj'],
    ['kiosco-otros-edinson-cavani', 'cabj'],
    ['kiosco-otros-iker-muniain', 'casla'],
    ['kiosco-otros-keylor-navas', 'nob'],
    ['kiosco-otros-paulo-wanchope', 'carc'],
    ['kiosco-otros-naohiro-takahara', 'cabj'],
    ['kiosco-otros-ander-herrera', 'cabj'],
    ['kiosco-otros-daniel-osvaldo', 'ban'],
    ['kiosco-otros-diego-godin', 'vel'],
    ['kiosco-otros-diego-forlan', 'cai'],
    ['kiosco-otros-carlos-luna', 'tigre'],
    ['kiosco-otros-luis-advincula', 'cabj'],
    ['kiosco-otros-roberto-ayala', 'afa'],
    ['kiosco-otros-lisandro-martinez', 'defensa-y-justicia'],
    ['kiosco-otros-enzo-fernandez', 'defensa-y-justicia'],
    ['kiosco-otros-cuti-romero', 'belgrano'],
    ['kiosco-otros-paulo-dybala', 'instituto'],
    ['kiosco-otros-sergio-araujo', 'cabj'],
    ['kiosco-otros-sanchez-mino', 'cabj'],
    ['kiosco-otros-marcelo-larrondo', 'carc'],
    ['kiosco-otros-hector-bracamonte', 'carc'],
    ['kiosco-otros-luis-farina', 'rac'],
    ['kiosco-otros-bruno-zuculini', 'rac'],
    ['kiosco-otros-juan-iturbe', 'carp'],
    ['kiosco-otros-marcelo-estigarribia', 'nob'],
    ['kiosco-otros-ignacio-arce', 'riestra'],
    ['kiosco-otros-fernando-muslera', 'edlp'],
    ['kiosco-otros-hernan-galindez', 'hur'],
    ['kiosco-otros-enner-valencia', 'cabj'],
    ['kiosco-otros-jaminton-campaz', 'carc'],
    ['kiosco-otros-lucas-zelarayan', 'belgrano'],
    ['kiosco-otros-diego-valoyes', 'talleres'],
    ['kiosco-otros-willer-ditta', 'nob'],
    ['kiosco-otros-matias-coccaro', 'nob'],
    ['kiosco-otros-milton-celiz', 'riestra'],
    ['kiosco-otros-ivan-tapia', 'barracas-central'],
    ['kiosco-otros-ignacio-vazquez', 'platense'],
    ['kiosco-otros-adrian-martinez', 'rac'],
    ['kiosco-otros-ignacio-schor', 'platense'],
  ];

  for (const [id, expectedClubId] of expectedOrigins) {
    const card = cards.find((c) => c.id === id);
    assert.ok(card, `Falta ${id}`);
    assert.equal(card.clubId, 'otros');
    assert.equal(card.displayClubId, expectedClubId);
    const resolvedClub = resolveCardClub(catalog, card);
    assert.ok(resolvedClub, `No resolvió club para ${id}`);
    assert.equal(resolvedClub.id, expectedClubId);
  }

  const otrosFiltered = filterPlayers({
    players: cards.filter((c) => c.cardKind !== 'dt'),
    seasons: catalog.seasons,
    clubs: catalog.clubs,
    unlockedCardIds: [],
    criteria: { ...DEFAULT_PLAYER_FILTERS, clubId: 'otros' },
  });
  assert.equal(otrosFiltered.length, 62);

  const searchChecks: Array<[string, string[]]> = [
    ['afa', ['kiosco-arg-maradona-86', 'kiosco-otros-lionel-messi', 'kiosco-otros-emiliano-martinez', 'kiosco-otros-javier-zanetti', 'kiosco-otros-roberto-ayala']],
    ['belgrano', ['kiosco-otros-picante-pereyra', 'kiosco-otros-juan-carlos-olave', 'kiosco-otros-cuti-romero', 'kiosco-otros-lucas-zelarayan']],
    ['atletico tucuman', ['kiosco-otros-pulga-rodriguez']],
    ['talleres', ['kiosco-otros-cholo-guinazu', 'kiosco-otros-diego-valoyes']],
    ['central cordoba', ['kiosco-otros-trinche-carlovich']],
    ['olimpo', ['kiosco-otros-nereo-champagne']],
    ['all boys', ['kiosco-otros-nicolas-cambiasso']],
    ['colombia', ['kiosco-otros-rene-higuita', 'kiosco-otros-carlos-valderrama']],
    ['uruguay', ['kiosco-otros-diego-lugano', 'kiosco-otros-alvaro-recoba']],
    ['chile', ['kiosco-otros-elias-figueroa']],
    ['tigre', ['kiosco-otros-carlos-luna']],
    ['defensa y justicia', ['kiosco-otros-lisandro-martinez', 'kiosco-otros-enzo-fernandez']],
    ['instituto', ['kiosco-otros-paulo-dybala']],
    ['riestra', ['kiosco-otros-ignacio-arce', 'kiosco-otros-milton-celiz']],
    ['barracas', ['kiosco-otros-ivan-tapia']],
    ['platense', ['kiosco-otros-ignacio-vazquez', 'kiosco-otros-ignacio-schor']],
  ];

  for (const [query, expectedIds] of searchChecks) {
    const matched = filterPlayers({
      players: cards.filter((c) => c.cardKind !== 'dt'),
      seasons: catalog.seasons,
      clubs: catalog.clubs,
      unlockedCardIds: [],
      criteria: { ...DEFAULT_PLAYER_FILTERS, searchQuery: query },
    }).map((c) => c.id);
    for (const expectedId of expectedIds) {
      assert.ok(matched.includes(expectedId), `Buscar "${query}" debe incluir ${expectedId}`);
    }
  }
});

test('los 40 nuevos jugadores respetan la fórmula de balance, tienen biografía y están listos para cargar foto', async () => {
  const { KIOSCO_OTROS_BATCH2_PLAYERS } = await import('../data/kioscoOtrosBatch2Players');
  const { getExpectedAuraFromStats } = await import('../data/effectCatalog');

  assert.equal(KIOSCO_OTROS_BATCH2_PLAYERS.length, 40);

  for (const card of KIOSCO_OTROS_BATCH2_PLAYERS) {
    assert.equal(card.cardKind, 'player');
    assert.equal(card.clubId, 'otros');
    assert.equal(card.seasonId, 'kiosco-otros');
    assert.equal(card.maxCopiesInDeck, 1);
    assert.equal(card.kioscoUnlockRule?.type, 'free');
    assert.ok(card.attack >= 1 && card.defense >= 1);
    if (card.id === 'kiosco-otros-carlos-luna') {
      assert.equal(card.effect, 'E2');
      assert.equal(card.aura, 5);
      assert.equal(card.attack, 4);
      assert.equal(card.defense, 3);
    } else {
      assert.equal(
        getExpectedAuraFromStats(card.attack, card.defense, card.effect),
        card.aura,
        `Desbalance detectado en ${card.name} (${card.aura} vs esperado ${getExpectedAuraFromStats(card.attack, card.defense, card.effect)})`,
      );
    }
    assert.ok(card.historicalNote.trim().length > 15);
    assert.ok(card.biography?.bio && card.biography.bio.length > 30);
    assert.ok(card.biography?.trayectoria && card.biography.trayectoria.length > 5);
    assert.ok(card.biography?.palmares && card.biography.palmares.length > 5);
    assert.ok(card.biography?.potreroFact && card.biography.potreroFact.length > 10);
    assert.equal(card.photoId, undefined);
    assert.equal(card.audioId, undefined);
  }
});

test('los 12 nuevos directores técnicos del kiosco tienen biografía completa y se integran a los DTs jugables', async () => {
  const { KIOSCO_EXTRA_DTS } = await import('../data/kioscoDtCards');
  const { getAllPlayableCoaches } = await import('../data/kioscoCatalog');
  const catalog = createDefaultCatalog();
  const playableCoaches = getAllPlayableCoaches(catalog);

  assert.equal(KIOSCO_EXTRA_DTS.length, 12);

  for (const dt of KIOSCO_EXTRA_DTS) {
    assert.equal(dt.cardKind, 'dt');
    assert.equal(dt.clubId, 'dt');
    assert.equal(dt.seasonId, 'kiosco-dt');
    assert.equal(dt.aura, 1);
    assert.equal(dt.attack, 0);
    assert.equal(dt.defense, 0);
    assert.equal(dt.maxCopiesInDeck, 1);
    assert.equal(dt.kioscoUnlockRule?.type, 'free');
    assert.ok(dt.historicalNote.trim().length > 15);
    assert.ok(dt.biography?.bio && dt.biography.bio.length > 30);
    assert.ok(dt.biography?.trayectoria && dt.biography.trayectoria.length > 5);
    assert.ok(dt.biography?.palmares && dt.biography.palmares.length > 5);
    assert.ok(dt.biography?.potreroFact && dt.biography.potreroFact.length > 10);
    assert.equal(dt.photoId, undefined);
    assert.ok(playableCoaches.some((c) => c.id === dt.id && c.name === dt.name));
  }
});

test('los 29 nuevos hechizos del kiosco tienen configuración completa, balance y están listos para foto y audio', async () => {
  const { KIOSCO_EXTRA_SPELLS } = await import('../data/kioscoExtraSpells');
  const { findAnyPlayableCard } = await import('../data/kioscoCatalog');
  const catalog = createDefaultCatalog();

  assert.equal(KIOSCO_EXTRA_SPELLS.length, 29);

  for (const spell of KIOSCO_EXTRA_SPELLS) {
    assert.equal(spell.cardKind, 'hechizo');
    assert.equal(spell.clubId, 'hechizos');
    assert.equal(spell.seasonId, 'kiosco-hechizos');
    assert.equal(spell.maxCopiesInDeck, 1);
    assert.equal(spell.kioscoUnlockRule?.type, 'free');
    assert.ok(spell.aura >= 1 && spell.aura <= 6);
    assert.ok(spell.spellEffect);
    assert.ok(spell.historicalNote.trim().length > 15);
    assert.ok(spell.biography?.bio && spell.biography.bio.length > 30);
    assert.ok(spell.biography?.trayectoria && spell.biography.trayectoria.length > 5);
    assert.ok(spell.biography?.palmares && spell.biography.palmares.length > 5);
    assert.ok(spell.biography?.potreroFact && spell.biography.potreroFact.length > 10);
    assert.equal(spell.photoId, undefined);
    assert.ok(findAnyPlayableCard(catalog, spell.id));
  }
});

test('los 12 hechizos con audio oficial tienen audioPath integrado y su .mp3 existe en public/', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const catalog = createDefaultCatalog();
  const cards = catalog.kioscoCards ?? [];

  const expectedAudioSpells: Array<[string, string]> = [
    ['kiosco-hechizo-tatatatan', '/assets/aistudio/tatatatan_9770af3e.mp3'],
    ['kiosco-hechizo-cvitanich', '/assets/aistudio/cvitanich_05bd0f87.mp3'],
    ['kiosco-hechizo-martiiin', '/assets/spells/kiosco-hechizo-martiiin.mp3'],
    ['kiosco-hechizo-kiko-zona-sur', '/assets/spells/kiosco-hechizo-kiko-zona-sur.mp3'],
    ['kiosco-hechizo-cerrar-estadio', '/assets/spells/kiosco-hechizo-cerrar-estadio.mp3'],
    ['kiosco-hechizo-estamos-en-la-b', '/assets/spells/kiosco-hechizo-estamos-en-la-b.mp3'],
    ['kiosco-hechizo-a-la-cancha-bobo', '/assets/spells/kiosco-hechizo-a-la-cancha-bobo.mp3'],
    ['kiosco-hechizo-15-pesos-paty', '/assets/spells/kiosco-hechizo-15-pesos-paty.mp3'],
    ['kiosco-hechizo-fantino-espartano', '/assets/spells/kiosco-hechizo-fantino-espartano.mp3'],
    ['kiosco-hechizo-el-vasco-pochoclos', '/assets/spells/kiosco-hechizo-el-vasco-pochoclos.mp3'],
    ['kiosco-hechizo-te-bailo-tevez', '/assets/spells/kiosco-hechizo-te-bailo-tevez.mp3'],
    ['kiosco-hechizo-perdiste-catolica', '/assets/spells/kiosco-hechizo-perdiste-catolica.mp3'],
  ];

  for (const [id, expectedPath] of expectedAudioSpells) {
    const spell = cards.find((c) => c.id === id);
    assert.ok(spell, `Falta hechizo ${id}`);
    assert.equal(spell.spellEffect?.audioPath, expectedPath);
    const diskPath = path.join(process.cwd(), 'public', expectedPath.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `Falta archivo de audio ${diskPath}`);
    assert.ok(fs.statSync(diskPath).size > 5000, `Archivo MP3 demasiado chico: ${diskPath}`);
  }
});


