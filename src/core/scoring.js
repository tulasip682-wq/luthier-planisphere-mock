/**
 * Scoring system, level ratings, collectible workshop rewards, and achievements.
 */

export const LEVEL_REWARDS = [
  'Spruce Rosette',
  'Cremona Amber Varnish',
  'Brass Astrolabe Caliper',
  'Theorbo Ivory Peg',
  'Echo Chamber Resonator',
  '1744 Opus Crown',
  'Stradivarius Rosette',
  'Guarneri Golden Varnish',
  'Celestial Masterwork Seal',
];

export function calculateLevelScore({
  accuracy = 1,
  batteryLeft = 100,
  batteryRight = 100,
  successfulDashes = 0,
  completionTime = 30,
}) {
  const accuracyPts = Math.round(accuracy * 400);
  const batteryPts = Math.round(((batteryLeft + batteryRight) / 200) * 250);
  const dashPts = Math.min(150, successfulDashes * 30);
  const timePts = Math.max(0, Math.round(200 - completionTime * 3));

  const totalScore = accuracyPts + batteryPts + dashPts + timePts;

  let rating = 'C';
  if (totalScore >= 800) rating = 'S';
  else if (totalScore >= 650) rating = 'A';
  else if (totalScore >= 450) rating = 'B';

  return {
    totalScore,
    rating,
    breakdown: { accuracyPts, batteryPts, dashPts, timePts },
  };
}

export function evaluateAchievements({ levelIndex, dissonance, completionTime, rating }, progress) {
  const unlocked = progress.achievements || [];
  const newlyUnlocked = [];

  const grant = (id, label) => {
    if (!unlocked.includes(id)) {
      unlocked.push(id);
      newlyUnlocked.push(label);
    }
  };

  if (levelIndex === 0) grant('first_harmony', 'First Harmony');
  if (dissonance === 0) grant('pure_resonance', 'Pure Resonance (0 Dissonance)');
  if (completionTime <= 20) grant('swift_luthier', 'Swift Luthier (<20s)');
  if (rating === 'S') grant('master_rating', 'S-Rank Masterwork');
  if (progress.completedLevels.length >= 6) grant('grand_opus', 'Grand Opus Complete');

  progress.achievements = unlocked;
  return newlyUnlocked;
}
