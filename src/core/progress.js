/**
 * Sequential level unlocking, completion tracking, and LocalStorage persistence.
 */
const STORAGE_KEY = 'g1744_luthier_planisphere_progress';

export function loadProgress(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  const fallback = { unlockedMax: 0, completedLevels: [] };
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      unlockedMax: Number.isInteger(parsed.unlockedMax) ? parsed.unlockedMax : 0,
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
    };
  } catch {
    return fallback;
  }
}

export function saveProgress(progress, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function isLevelUnlocked(index, progress) {
  return index >= 0 && index <= progress.unlockedMax;
}

export function markLevelCompleted(index, totalLevels, progress, storage) {
  if (!progress.completedLevels.includes(index)) {
    progress.completedLevels.push(index);
  }
  const nextUnlock = Math.min(totalLevels - 1, index + 1);
  if (nextUnlock > progress.unlockedMax) {
    progress.unlockedMax = nextUnlock;
  }
  saveProgress(progress, storage);
  return progress;
}
