import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultCatalog } from '../data/newellsCatalog';
import {
  ALL_STORY_CLUB_BRIEFINGS,
  getStoryBriefingForSeason,
  STORY_CHAPTERS_BY_DECADE,
  validateStoryNarrativeCatalog,
} from '../data/storyCampaignCatalog';
import { pickLiveAbueloComment } from '../data/storyLiveComments';
import {
  createStoryCampaign,
  getOrderedStoryNodes,
  getStoryProgressBreakdown,
  markDecadeIntroSeen,
  markStoryBriefingSeen,
  markStorySeasonCleared,
  STORY_DECADES,
  STORY_DIFFICULTY_META,
} from './storyEngine';

test('Story campaign orders exactly 40 unique club seasons across 5 decades (8 clubs each)', () => {
  const catalog = createDefaultCatalog();
  const nodes = getOrderedStoryNodes(catalog);

  assert.equal(STORY_DECADES.length, 5);
  assert.equal(nodes.length, 40);
  assert.equal(new Set(nodes.map((n) => n.seasonId)).size, 40);

  STORY_DECADES.forEach((meta, decIdx) => {
    const decadeNodes = nodes.filter((n) => n.decade === meta.decade);
    assert.equal(decadeNodes.length, 8, `Decade ${meta.decade} must have 8 club nodes`);
    assert.equal(decadeNodes.map((n) => n.clubId).join(','), meta.clubOrder.join(','));
    decadeNodes.forEach((node, stepIdx) => {
      assert.equal(node.chapterNumber, decIdx + 1);
      assert.equal(node.stepInDecade, stepIdx + 1);
      assert.equal(node.globalStep, decIdx * 8 + stepIdx + 1);
      assert.equal(node.season.id, node.seasonId);
      assert.equal(node.coach.seasonId, node.seasonId);
    });
  });
});

test('Story narrative catalog covers all 40 briefings and all 5 multi-scene decade chapters', () => {
  const catalog = createDefaultCatalog();
  const validation = validateStoryNarrativeCatalog(catalog);

  assert.equal(validation.valid, true);
  assert.deepEqual(validation.missingSeasonIds, []);
  assert.deepEqual(validation.extraSeasonIds, []);
  assert.equal(ALL_STORY_CLUB_BRIEFINGS.length, 40);

  for (const meta of STORY_DECADES) {
    const chapter = STORY_CHAPTERS_BY_DECADE[meta.decade];
    assert.ok(chapter, `Missing chapter for ${meta.decade}`);
    assert.equal(chapter.chapterNumber, meta.chapterNumber);
    assert.ok(chapter.beats.length >= 7, `Chapter ${meta.decade} must have >= 7 beats`);
    assert.ok(chapter.figuritas.length >= 4, `Chapter ${meta.decade} needs figuritas`);
    assert.ok(chapter.newspaperTabs.length >= 3, `Chapter ${meta.decade} needs newspaper tabs`);
    assert.ok(chapter.seleccionSpotlight.length > 30);
    assert.ok(chapter.closingSpeech.length > 30);

    for (const beat of chapter.beats) {
      assert.ok(beat.dialogue.trim().length > 30);
      assert.ok(beat.backdrop.length > 0);
    }
  }

  for (const node of getOrderedStoryNodes(catalog)) {
    const briefing = getStoryBriefingForSeason(node.seasonId);
    assert.ok(briefing, `Missing briefing for ${node.seasonId}`);
    assert.ok(briefing.beats.length >= 4, `Briefing ${node.seasonId} must have >= 4 scenes`);
    assert.ok(briefing.historicalFact.trim().length > 25);
    assert.ok(briefing.picardiaNote.trim().length > 20);
    assert.ok(briefing.featuredIcons.length >= 3);
  }
});

test('Sequential story progression enforces historical lock order and unlocks decade trophies strictly on 8/8 completion', () => {
  const catalog = createDefaultCatalog();
  let campaign = createStoryCampaign('dificil');

  assert.equal(campaign.difficulty, 'dificil');
  assert.deepEqual(campaign.seenBriefingSeasonIds, []);
  assert.ok(STORY_DIFFICULTY_META.facil);
  assert.ok(STORY_DIFFICULTY_META.mediano);
  assert.ok(STORY_DIFFICULTY_META.dificil);

  const initial = getStoryProgressBreakdown(campaign, catalog);
  assert.equal(initial.totalCleared, 0);
  assert.equal(initial.totalNodes, 40);
  assert.equal(initial.completedAll40, false);
  assert.equal(initial.nextPlayableNode?.seasonId, 'edlp-1970');
  assert.equal(initial.decades[0].unlocked, true);
  assert.equal(initial.decades[1].unlocked, false);

  // Mark intro seen idempotently
  campaign = markDecadeIntroSeen(campaign, 1970);
  campaign = markDecadeIntroSeen(campaign, 1970);
  assert.deepEqual(campaign.introSeenDecades, [1970]);

  // Mark briefing seen idempotently (and check legacy undefined field handling)
  campaign = markStoryBriefingSeen(campaign, 'edlp-1970');
  campaign = markStoryBriefingSeen(campaign, 'edlp-1970');
  assert.deepEqual(campaign.seenBriefingSeasonIds, ['edlp-1970']);
  const legacyRecovered = markStoryBriefingSeen(
    { ...campaign, seenBriefingSeasonIds: undefined },
    'vel-1970',
  );
  assert.deepEqual(legacyRecovered.seenBriefingSeasonIds, ['vel-1970']);

  // Clear first 7 nodes of 1970 -> trophy must NOT unlock yet, 1980 stays locked
  const ordered = getOrderedStoryNodes(catalog);
  for (let i = 0; i < 7; i += 1) {
    const res = markStorySeasonCleared(campaign, ordered[i].seasonId, catalog);
    campaign = res.updated;
    assert.equal(res.newlyUnlockedTrophy, null);
  }

  const midBreakdown = getStoryProgressBreakdown(campaign, catalog);
  assert.equal(midBreakdown.decades[0].clearedCount, 7);
  assert.equal(midBreakdown.decades[0].completed, false);
  assert.equal(midBreakdown.decades[1].unlocked, false);
  assert.equal(midBreakdown.nextPlayableNode?.seasonId, 'cai-1970');

  // Clear 8th node (cai-1970) -> unlocks trophy-1970 AND unlocks 1980s decade
  const eighthRes = markStorySeasonCleared(campaign, 'cai-1970', catalog);
  campaign = eighthRes.updated;
  assert.equal(eighthRes.newlyUnlockedTrophy?.id, 'trophy-1970');
  assert.deepEqual(campaign.unlockedTrophyIds, ['trophy-1970']);

  const afterDecade1 = getStoryProgressBreakdown(campaign, catalog);
  assert.equal(afterDecade1.decades[0].completed, true);
  assert.equal(afterDecade1.decades[0].trophyUnlocked, true);
  assert.equal(afterDecade1.decades[1].unlocked, true);
  assert.equal(afterDecade1.nextPlayableNode?.seasonId, 'vel-1980');

  // Clear remaining 32 nodes -> completes all 40 and unlocks final Pluma de Oro trophy
  let lastTrophyId: string | null = null;
  for (let i = 8; i < ordered.length; i += 1) {
    const res = markStorySeasonCleared(campaign, ordered[i].seasonId, catalog);
    campaign = res.updated;
    if (res.newlyUnlockedTrophy) {
      lastTrophyId = res.newlyUnlockedTrophy.id;
    }
  }

  const finalBreakdown = getStoryProgressBreakdown(campaign, catalog);
  assert.equal(finalBreakdown.totalCleared, 40);
  assert.equal(finalBreakdown.completedAll40, true);
  assert.equal(finalBreakdown.nextPlayableNode, null);
  assert.equal(lastTrophyId, 'trophy-2010');
  assert.equal(campaign.unlockedTrophyIds.length, 5);
});

test('Live Abuelo Horacio commentary resolves all template variables cleanly for 4+ Gol events', () => {
  const playerComment = pickLiveAbueloComment({
    kind: 'player_big_goal',
    damage: 5,
    attackerName: 'Gabriel Batistuta',
    rivalClubName: 'Boca Juniors',
    decade: 1990,
  });
  const aiComment = pickLiveAbueloComment({
    kind: 'ai_big_goal',
    damage: 4,
    attackerName: 'Ricardo Bochini',
    rivalClubName: 'Independiente',
    decade: 1970,
  });

  assert.ok(playerComment.length > 20);
  assert.ok(aiComment.length > 20);
  assert.equal(playerComment.includes('{'), false);
  assert.equal(aiComment.includes('{'), false);
});
