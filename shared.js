// ポップアップ(popup.js)と裏方(background.js)の両方から使う共通部品。

const STORAGE_KEY = 'competitions';
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// 登録済みコンペを読み込む。形は { コンペのID: { slug, title, deadline, url } }。
// storage.sync は同じ Google アカウントの Chrome 同士で自動的に同期される保存場所。
async function loadCompetitions() {
  const data = await chrome.storage.sync.get(STORAGE_KEY);
  return data[STORAGE_KEY] || {};
}

async function saveCompetitions(competitions) {
  await chrome.storage.sync.set({ [STORAGE_KEY]: competitions });
}

// 締切までの残りを { unit: 'days' | 'hours' | 'ended', value: 数 } で返す。
function remaining(deadline, now = Date.now()) {
  const ms = deadline - now;
  if (ms <= 0) return { unit: 'ended', value: 0 };
  if (ms < DAY) return { unit: 'hours', value: Math.max(1, Math.floor(ms / HOUR)) };
  return { unit: 'days', value: Math.floor(ms / DAY) };
}

// 緊急度。バッジの色と一覧の色を同じルールで決めるために1か所にまとめている。
function urgencyOf(deadline, now = Date.now()) {
  const r = remaining(deadline, now);
  if (r.unit === 'ended') return 'ended';
  if (r.unit === 'hours' || r.value <= 3) return 'urgent';
  if (r.value <= 7) return 'soon';
  return 'normal';
}

// 締切が近い順に並べる。終了したものは後ろへ回す。
function sortByDeadline(competitions, now = Date.now()) {
  return [...competitions].sort((a, b) => {
    const aEnded = a.deadline <= now;
    const bEnded = b.deadline <= now;
    if (aEnded !== bEnded) return aEnded ? 1 : -1;
    return a.deadline - b.deadline;
  });
}

const BADGE_COLORS = { urgent: '#D93025', soon: '#B06000', normal: '#1A73E8' };

// ツールバーのアイコンに、いちばん近い締切までの残り(例: "29d" "5h")を表示する。
async function updateBadge() {
  const now = Date.now();
  const all = Object.values(await loadCompetitions());
  const next = sortByDeadline(all, now).find((c) => c.deadline > now);
  if (!next) {
    await chrome.action.setBadgeText({ text: '' });
    return;
  }
  const r = remaining(next.deadline, now);
  await chrome.action.setBadgeText({ text: r.value + (r.unit === 'hours' ? 'h' : 'd') });
  await chrome.action.setBadgeBackgroundColor({ color: BADGE_COLORS[urgencyOf(next.deadline, now)] });
  await chrome.action.setBadgeTextColor({ color: '#FFFFFF' });
}
