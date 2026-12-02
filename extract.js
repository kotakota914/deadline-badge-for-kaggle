// この関数だけは「Kaggle のページの中」で実行されます。
// ポップアップから chrome.scripting.executeScript で送り込むので、
// 関数の外にある変数や関数は使えません(中だけで完結させる必要があります)。
function extractCompetition() {
  const MONTHS = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
    Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
  };

  // Kaggle は「残り1ヶ月」のような表示の title 属性に
  // "Fri Jan 01 2027 08:59:00 GMT+0900 (日本標準時)" という正確な日時を入れている。
  // 曜日や末尾のかっこはブラウザの翻訳機能で書き換わることがあるので、
  // 変わらない「月 日 年 時:分:秒 GMT±時差」の部分だけを取り出す。
  function parseKaggleDate(text) {
    if (!text) return null;
    const m = text.match(
      /([A-Z][a-z]{2}) (\d{1,2}) (\d{4}) (\d{2}):(\d{2}):(\d{2}) GMT([+-])(\d{2})(\d{2})/
    );
    if (!m || !(m[1] in MONTHS)) return null;
    const asIfUtc = Date.UTC(+m[3], MONTHS[m[1]], +m[2], +m[4], +m[5], +m[6]);
    const offsetMinutes = (m[7] === '+' ? 1 : -1) * (+m[8] * 60 + +m[9]);
    return asIfUtc - offsetMinutes * 60 * 1000; // 時差を引いて世界共通の時刻にそろえる
  }

  // ページ内の日時のうち、最初に出てくる「未来の日時」を締切とみなす。
  // (投稿日時などの過去の日時はここで自然に除外される)
  const now = Date.now();
  let deadline = null;
  for (const el of document.querySelectorAll('span[title]')) {
    const time = parseKaggleDate(el.getAttribute('title'));
    if (time !== null && time > now) {
      deadline = time;
      break;
    }
  }

  const heading = document.querySelector('h1');
  const title =
    (heading && heading.textContent.trim()) ||
    document.title.replace(/\s*\|\s*Kaggle\s*$/, '');

  return { title, deadline };
}
