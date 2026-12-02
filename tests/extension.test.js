// 自動テスト。実行方法: このフォルダの1つ上(リポジトリの一番上)で `node --test`
// Node.js に最初から入っている機能だけを使うので、追加のインストールは不要。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const readJson = (file) => JSON.parse(read(file));

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// shared.js はブラウザ用の書き方なので、偽物の chrome を置いた「箱」の中で読み込む。
// store が保存場所の代わり、badge がツールバーのバッジの代わりになる。
function loadShared(competitions) {
  const store = competitions ? { competitions } : {};
  const badge = { text: null, color: null };
  const chrome = {
    storage: {
      sync: {
        get: async (key) => ({ [key]: store[key] }),
        set: async (items) => Object.assign(store, items),
      },
    },
    action: {
      setBadgeText: async ({ text }) => (badge.text = text),
      setBadgeBackgroundColor: async ({ color }) => (badge.color = color),
      setBadgeTextColor: async () => {},
    },
  };
  const box = vm.createContext({ chrome });
  vm.runInContext(
    read('shared.js') +
      '\n;globalThis.api = { remaining, urgencyOf, sortByDeadline, updateBadge, loadCompetitions, saveCompetitions };',
    box
  );
  return { ...box.api, badge, store };
}

// extract.js は Kaggle のページ内で動くので、偽物の document(ページ)を渡して呼び出す。
function runExtract({ spanTitles, heading, pageTitle }) {
  const document = {
    title: pageTitle || '',
    querySelectorAll: () => spanTitles.map((title) => ({ getAttribute: () => title })),
    querySelector: () => (heading ? { textContent: heading } : null),
  };
  const box = vm.createContext({ document });
  vm.runInContext(read('extract.js') + '\n;globalThis.result = extractCompetition();', box);
  return box.result;
}

test('remaining: 1日以上は日数、1日未満は時間、過ぎたら終了', () => {
  const { remaining } = loadShared();
  const now = 1_000_000_000_000;
  const check = (deadline, unit, value) => {
    const r = remaining(deadline, now);
    assert.equal(r.unit, unit);
    assert.equal(r.value, value);
  };
  check(now + 29 * DAY + 5 * HOUR, 'days', 29);
  check(now + DAY, 'days', 1);
  check(now + DAY - 1, 'hours', 23);
  check(now + 10 * 60 * 1000, 'hours', 1); // 1時間未満でも「0時間」とは出さない
  check(now, 'ended', 0);
  check(now - DAY, 'ended', 0);
});

test('urgencyOf: 7日以内は soon、3日以内は urgent', () => {
  const { urgencyOf } = loadShared();
  const now = 1_000_000_000_000;
  assert.equal(urgencyOf(now + 8 * DAY, now), 'normal');
  assert.equal(urgencyOf(now + 7 * DAY + HOUR, now), 'soon');
  assert.equal(urgencyOf(now + 3 * DAY + HOUR, now), 'urgent');
  assert.equal(urgencyOf(now + 5 * HOUR, now), 'urgent');
  assert.equal(urgencyOf(now - 1, now), 'ended');
});

test('sortByDeadline: 締切が近い順。終了したものは最後', () => {
  const { sortByDeadline } = loadShared();
  const now = 1_000_000_000_000;
  const sorted = sortByDeadline(
    [
      { slug: 'far', deadline: now + 9 * DAY },
      { slug: 'ended', deadline: now - DAY },
      { slug: 'near', deadline: now + DAY },
    ],
    now
  );
  assert.equal(sorted.map((c) => c.slug).join(','), 'near,far,ended');
});

test('updateBadge: 登録がなければバッジを消す', async () => {
  const shared = loadShared();
  await shared.updateBadge();
  assert.equal(shared.badge.text, '');
});

test('updateBadge: いちばん近い締切を表示し、終了済みは無視する', async () => {
  const now = Date.now();
  const shared = loadShared({
    far: { slug: 'far', deadline: now + 29 * DAY + HOUR },
    near: { slug: 'near', deadline: now + 5 * DAY + HOUR },
    ended: { slug: 'ended', deadline: now - DAY },
  });
  await shared.updateBadge();
  assert.equal(shared.badge.text, '5d');
  assert.equal(shared.badge.color, '#B06000');
});

test('updateBadge: 1日未満は時間で、赤く表示する', async () => {
  const shared = loadShared({ a: { slug: 'a', deadline: Date.now() + 5 * HOUR + 60 * 1000 } });
  await shared.updateBadge();
  assert.equal(shared.badge.text, '5h');
  assert.equal(shared.badge.color, '#D93025');
});

test('保存したコンペを読み込み直せる', async () => {
  const shared = loadShared();
  await shared.saveCompetitions({ a: { slug: 'a', deadline: 123 } });
  const loaded = await shared.loadCompetitions();
  assert.equal(loaded.a.deadline, 123);
});

test('extractCompetition: 過去の日時を飛ばし、最初の未来の日時を締切にする', () => {
  const result = runExtract({
    heading: '  Sample Competition  ',
    spanTitles: [
      'Top 5', // 日時ではない title は無視する
      'Tue Dec 01 2020 09:00:00 GMT+0900 (Japan Standard Time)', // 過去
      'Fri Jan 01 2100 08:59:00 GMT+0900 (Japan Standard Time)', // 未来 → これが締切
      'Sat Jan 02 2100 08:59:00 GMT+0900 (Japan Standard Time)',
    ],
  });
  assert.equal(result.title, 'Sample Competition');
  assert.equal(new Date(result.deadline).toISOString(), '2099-12-31T23:59:00.000Z');
});

test('extractCompetition: 翻訳で曜日が書き換わっていても、マイナスの時差でも読める', () => {
  const translated = runExtract({
    heading: 'X',
    spanTitles: ['金曜日 Jan 01 2100 08:59:00 GMT+0900 (日本標準時)'],
  });
  assert.equal(new Date(translated.deadline).toISOString(), '2099-12-31T23:59:00.000Z');

  const pacific = runExtract({
    heading: 'X',
    spanTitles: ['Thu Dec 31 2099 15:59:00 GMT-0800 (Pacific Standard Time)'],
  });
  assert.equal(new Date(pacific.deadline).toISOString(), '2099-12-31T23:59:00.000Z');
});

test('extractCompetition: 締切がなければ null、見出しがなければタブの題名を使う', () => {
  const result = runExtract({ spanTitles: ['Top 5'], pageTitle: 'Titanic | Kaggle' });
  assert.equal(result.deadline, null);
  assert.equal(result.title, 'Titanic');
});

test('文言: 英語と日本語でキーがそろい、コードが使うキーはすべて定義されている', () => {
  const en = readJson('_locales/en/messages.json');
  const ja = readJson('_locales/ja/messages.json');
  assert.deepEqual(Object.keys(ja).sort(), Object.keys(en).sort());

  const used = new Set();
  for (const file of ['popup.js', 'popup.html', 'manifest.json']) {
    for (const m of read(file).matchAll(/\bt\('(\w+)'|data-i18n="(\w+)"|__MSG_(\w+)__/g)) {
      used.add(m[1] || m[2] || m[3]);
    }
  }
  for (const key of used) assert.ok(en[key], `文言がありません: ${key}`);
  for (const key of Object.keys(en)) assert.ok(used.has(key), `使われていない文言です: ${key}`);
});

test('manifest: 参照しているファイルが存在し、説明文はストアの上限(132文字)以内', () => {
  const manifest = readJson('manifest.json');
  const files = [
    ...Object.values(manifest.icons),
    ...Object.values(manifest.action.default_icon),
    manifest.action.default_popup,
    manifest.background.service_worker,
  ];
  for (const file of files) assert.ok(fs.existsSync(path.join(root, file)), `ありません: ${file}`);
  for (const locale of ['en', 'ja']) {
    const description = readJson(`_locales/${locale}/messages.json`).extDescription.message;
    assert.ok(description.length <= 132, `${locale} の説明文が長すぎます`);
  }
});
