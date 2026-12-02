// 裏方(サービスワーカー)。ポップアップを開いていない間もバッジを最新に保つ。
// 常に動き続けるわけではなく、下のイベントが起きたときだけ Chrome に起こされる。
importScripts('shared.js');

const ALARM_NAME = 'refresh-badge';

// 30分ごとに鳴るタイマーを用意する(同じ名前で作り直すと上書きされる)。
function start() {
  chrome.alarms.create(ALARM_NAME, { periodInMinutes: 30 });
  updateBadge();
}

chrome.runtime.onInstalled.addListener(start); // インストール・更新されたとき
chrome.runtime.onStartup.addListener(start); // Chrome を起動したとき

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) updateBadge();
});

// コンペを登録・削除した直後にもバッジを更新する。
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes[STORAGE_KEY]) updateBadge();
});
