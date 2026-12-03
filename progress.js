const KEY = 'wordquest.progress.v1';
const MAX_SAVE_CHARS = 2 * 1024 * 1024;
const MAX_COUNTER = 1_000_000_000;
const BADGE_IDS = ['first-trail', 'five-stops', 'ten-stops', 'twentyfive-stops', 'steady-steps', 'perfect-page', 'secret-grove'];

const localDateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const todayKey = (date = new Date()) => localDateKey(date);
const yesterdayKey = () => {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return localDateKey(date);
};

export const createInitialProgress = () => ({
  version: 1,
  name: '',
  avatar: '🧭',
  xp: 0,
  coins: 0,
  streak: 0,
  lastStudy: '',
  dailyClaim: '',
  completed: {},
  bestScores: {},
  owned: ['starter-compass'],
  equipped: ['starter-compass'],
  bookmarks: [],
  sound: false,
  dark: false,
  fontScale: 1,
  welcomeSeen: false,
  completedDays: [],
  lastViewedPage: 5,
  badges: {},
});

const isPlainObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const safeCounter = value => Number.isSafeInteger(value) && value >= 0 && value <= MAX_COUNTER ? value : 0;
const validDateKey = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
};
const uniqueStrings = (value, max = 500) => Array.isArray(value)
  ? [...new Set(value.filter(item => typeof item === 'string' && item.length > 0 && item.length <= 100))].slice(0, max)
  : [];

export function normalizeProgress(data) {
  if (!isPlainObject(data) || data.version !== 1) throw new Error('Unsupported WordQuest save version.');
  if (!Number.isSafeInteger(data.xp) || data.xp < 0 || data.xp > MAX_COUNTER || !Number.isSafeInteger(data.coins) || data.coins < 0 || data.coins > MAX_COUNTER) {
    throw new Error('Invalid XP or coin balance.');
  }

  const base = createInitialProgress();
  const completed = {};
  if (isPlainObject(data.completed)) {
    for (const [rawId, result] of Object.entries(data.completed).slice(0, 110)) {
      const id = String(Number(rawId));
      if (!/^([1-9]|[1-9]\d|1[01]0)$/.test(id) || !isPlainObject(result)) continue;
      const total = Number.isSafeInteger(result.total) && result.total > 0 && result.total <= 1000 ? result.total : 0;
      const score = Number.isSafeInteger(result.score) && result.score >= 0 && result.score <= total ? result.score : 0;
      if (!total) continue;
      completed[id] = {
        score,
        total,
        perfect: result.perfect === true || score === total,
        date: validDateKey(result.date) ? result.date : '',
      };
    }
  }

  const bestScores = {};
  if (isPlainObject(data.bestScores)) {
    for (const [rawId, score] of Object.entries(data.bestScores).slice(0, 110)) {
      const id = String(Number(rawId));
      if (/^([1-9]|[1-9]\d|1[01]0)$/.test(id) && Number.isSafeInteger(score) && score >= 0 && score <= 1000) bestScores[id] = score;
    }
  }

  const badges = {};
  if (isPlainObject(data.badges)) {
    for (const id of BADGE_IDS) if (data.badges[id] === true) badges[id] = true;
  }

  const bookmarks = [...new Set((Array.isArray(data.bookmarks) ? data.bookmarks : [])
    .filter(page => Number.isInteger(page) && page >= 1 && page <= 120))].slice(0, 120);
  const completedDays = [...new Set((Array.isArray(data.completedDays) ? data.completedDays : []).filter(validDateKey))].slice(-5000);
  const fontScale = typeof data.fontScale === 'number' && Number.isFinite(data.fontScale) ? Math.max(0.88, Math.min(1.2, data.fontScale)) : 1;

  return {
    ...base,
    name: typeof data.name === 'string' ? data.name.trim().slice(0, 24) : base.name,
    avatar: typeof data.avatar === 'string' && data.avatar.length <= 16 ? data.avatar : base.avatar,
    xp: data.xp,
    coins: data.coins,
    streak: safeCounter(data.streak),
    lastStudy: validDateKey(data.lastStudy) ? data.lastStudy : '',
    dailyClaim: validDateKey(data.dailyClaim) ? data.dailyClaim : '',
    completed,
    bestScores,
    owned: uniqueStrings(data.owned),
    equipped: uniqueStrings(data.equipped),
    bookmarks,
    sound: data.sound === true,
    dark: data.dark === true,
    fontScale,
    welcomeSeen: data.welcomeSeen === true,
    completedDays,
    lastViewedPage: Number.isInteger(data.lastViewedPage) ? Math.max(1, Math.min(120, data.lastViewedPage)) : base.lastViewedPage,
    badges,
  };
}

export function loadProgress() {
  try {
    if (typeof localStorage === 'undefined') return createInitialProgress();
    const raw = localStorage.getItem(KEY);
    if (!raw) return createInitialProgress();
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress) {
  try {
    if (typeof localStorage === 'undefined') return false;
    const safe = normalizeProgress(progress);
    localStorage.setItem(KEY, JSON.stringify(safe));
    return true;
  } catch {
    return false;
  }
}

export function levelFor(xp) {
  const safeXP = Number.isFinite(xp) ? Math.max(0, xp) : 0;
  return Math.floor(Math.sqrt(safeXP / 100)) + 1;
}

export function xpToNext(xp) {
  const safeXP = Number.isFinite(xp) ? Math.max(0, xp) : 0;
  const level = levelFor(safeXP);
  return { level, current: safeXP - (level - 1) ** 2 * 100, needed: (2 * level - 1) * 100 };
}

export function awardDaily(progress) {
  const safe = normalizeProgress(progress);
  if (safe.dailyClaim === todayKey()) return { progress: safe, reward: 0 };
  const reward = safe.dailyClaim ? 3 : 10;
  return { progress: { ...safe, coins: Math.min(MAX_COUNTER, safe.coins + reward), dailyClaim: todayKey() }, reward };
}

export function completeWorksheet(progress, worksheet, score, total) {
  const safe = normalizeProgress(progress);
  const worksheetId = Number(worksheet);
  if (!Number.isInteger(worksheetId) || worksheetId < 1 || worksheetId > 110) throw new Error('Invalid worksheet number.');
  if (!Number.isSafeInteger(total) || total < 1 || total > 1000 || !Number.isSafeInteger(score) || score < 0 || score > total) {
    throw new Error('Invalid worksheet score.');
  }

  const id = String(worksheetId);
  const firstComplete = !safe.completed[id];
  const perfect = score === total;
  const xp = firstComplete ? 15 + (perfect ? 10 : 0) : 0;
  const coins = firstComplete ? 8 + (perfect ? 5 : 0) : 0;
  const today = todayKey();
  const newStreak = safe.lastStudy === today ? Math.max(1, safe.streak) : safe.lastStudy === yesterdayKey() ? safe.streak + 1 : 1;
  const completedDays = [...new Set([...safe.completedDays, today])];
  const completed = {
    ...safe.completed,
    [id]: {
      score,
      total,
      perfect: Boolean(safe.completed[id]?.perfect || perfect),
      date: today,
    },
  };
  const bestScores = { ...safe.bestScores, [id]: Math.max(score, safe.bestScores[id] || 0) };
  const result = {
    ...safe,
    xp: Math.min(MAX_COUNTER, safe.xp + xp),
    coins: Math.min(MAX_COUNTER, safe.coins + coins),
    streak: newStreak,
    lastStudy: today,
    completed,
    completedDays,
    bestScores,
  };

  const count = Object.keys(completed).length;
  const earned = { ...result.badges };
  const newlyUnlocked = [];
  const unlock = (badge, condition) => {
    if (condition && !earned[badge]) { earned[badge] = true; newlyUnlocked.push(badge); }
  };
  unlock('first-trail', count >= 1);
  unlock('five-stops', count >= 5);
  unlock('ten-stops', count >= 10);
  unlock('twentyfive-stops', count >= 25);
  unlock('steady-steps', result.streak >= 3);
  unlock('perfect-page', perfect);
  unlock('secret-grove', count >= 6);
  result.badges = Object.fromEntries(BADGE_IDS.filter(key => earned[key]).map(key => [key, true]));

  return { progress: result, xp, coins, firstComplete, perfect, newlyUnlocked };
}

export function exportProgress(progress) {
  return JSON.stringify({ exportedAt: new Date().toISOString(), app: 'WordQuest', progress: normalizeProgress(progress) }, null, 2);
}

export function importProgress(text) {
  if (typeof text !== 'string' || text.length > MAX_SAVE_CHARS) throw new Error('The save file is too large or invalid.');
  let parsed;
  try { parsed = JSON.parse(text); } catch { throw new Error('The save file is not valid JSON.'); }
  if (!isPlainObject(parsed)) throw new Error('That file does not look like a WordQuest save file.');
  const data = parsed.progress ?? parsed;
  return normalizeProgress(data);
}
