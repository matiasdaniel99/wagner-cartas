import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultCatalog } from '../data/newellsCatalog';
import { getClubTheme } from '../utils/clubTheme';
import {
  ALL_STADIUM_CLUB_IDS,
  getStadiumVisualProfile,
} from './stadiumProfiles';

test('Every club has a dedicated 3D stadium profile, distinct architecture, and matching theme', () => {
  const catalog = createDefaultCatalog();
  assert.ok(catalog.clubs.length >= 14);
  assert.equal(catalog.clubs.length, ALL_STADIUM_CLUB_IDS.length);

  const seenStyles = new Set<string>();

  for (const club of catalog.clubs) {
    const profile = getStadiumVisualProfile(club.id);
    const theme = getClubTheme(club.id, club);

    assert.equal(profile.clubId, club.id);
    assert.equal(theme.clubId, club.id);
    assert.ok(!seenStyles.has(profile.architectureStyle), `Duplicate style for ${club.id}`);
    seenStyles.add(profile.architectureStyle);

    assert.ok(profile.stadiumLabel.length > 4);
    assert.ok(profile.supportersLabel.length > 4);
    assert.equal(profile.jerseyPaletteHex.length, 6);
    assert.equal(profile.flagColorsHex.length, 3);
    assert.equal(profile.confettiPaletteRgb.length, 4);
    assert.ok(profile.goalFlashGradientClass.length > 10);
    assert.ok(profile.alentarBtnClass.length > 10);
  }
});
