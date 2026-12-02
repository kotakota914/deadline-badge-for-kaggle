// アイコンをクリックしたときに開く小窓(ポップアップ)の動き。

// 表示する文言は _locales フォルダから、ブラウザの言語に合うものを取り出す。
const t = (key, values) => chrome.i18n.getMessage(key, values);

// コンペページの URL から ID(slug)を取り出すための型。例: /competitions/titanic → "titanic"
const COMPETITION_URL = /^https:\/\/www\.kaggle\.com\/competitions\/([^/?#]+)/;

const currentSection = document.getElementById('current');
const trackButton = document.getElementById('track');
const statusText = document.getElementById('status');
const hint = document.getElementById('hint');
const list = document.getElementById('list');
const emptyNote = document.getElementById('empty');

function remainingLabel(deadline) {
  const r = remaining(deadline);
  if (r.unit === 'ended') return t('ended');
  if (r.unit === 'hours') return t('hoursLeft', [String(r.value)]);
  return r.value === 1 ? t('oneDayLeft') : t('daysLeft', [String(r.value)]);
}

// 一覧の1行を作る。
// コンペ名は Web ページから取ってきた文字なので、innerHTML ではなく textContent で入れる
// (HTML として解釈させないことで、悪意のある文字列が混ざっても実行されない)。
function createRow(competition) {
  const row = document.createElement('li');
  row.className = urgencyOf(competition.deadline);

  const link = document.createElement('a');
  link.href = competition.url;
  link.target = '_blank';
  link.textContent = competition.title;

  const left = document.createElement('span');
  left.className = 'left';
  left.textContent = remainingLabel(competition.deadline);

  const date = document.createElement('span');
  date.className = 'date';
  date.textContent = new Date(competition.deadline).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const removeButton = document.createElement('button');
  removeButton.type = 'button';
  removeButton.className = 'remove';
  removeButton.textContent = '×';
  removeButton.title = t('remove');
  removeButton.setAttribute('aria-label', `${t('remove')}: ${competition.title}`);
  removeButton.addEventListener('click', async () => {
    const competitions = await loadCompetitions();
    delete competitions[competition.slug];
    await saveCompetitions(competitions);
    await renderList();
  });

  row.append(link, left, date, removeButton);
  return row;
}

async function renderList() {
  const competitions = sortByDeadline(Object.values(await loadCompetitions()));
  list.replaceChildren(...competitions.map(createRow));
  emptyNote.hidden = competitions.length > 0;
}

// いま開いているタブが Kaggle のコンペページなら、登録ボタンを出す。
async function setUpCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const match = tab && tab.url && tab.url.match(COMPETITION_URL);
  if (!match) {
    hint.hidden = false;
    return;
  }
  const slug = match[1];
  const saved = await loadCompetitions();
  trackButton.textContent = saved[slug] ? t('updateThis') : t('trackThis');
  currentSection.hidden = false;

  trackButton.addEventListener('click', async () => {
    trackButton.disabled = true;
    try {
      // extract.js の関数を Kaggle のページの中で実行し、結果だけ受け取る。
      const [injection] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: extractCompetition,
      });
      const found = injection && injection.result;
      if (!found || !found.deadline) {
        statusText.textContent = t('noDeadline');
        return;
      }
      const competitions = await loadCompetitions();
      competitions[slug] = {
        slug,
        title: found.title || slug,
        deadline: found.deadline,
        url: `https://www.kaggle.com/competitions/${slug}`,
      };
      await saveCompetitions(competitions);
      statusText.textContent = t('saved');
      trackButton.textContent = t('updateThis');
      await renderList();
    } catch (error) {
      console.error(error);
      statusText.textContent = t('readError');
    } finally {
      trackButton.disabled = false;
    }
  });
}

// HTML 側で data-i18n="キー" と書いた要素に、対応する文言を流し込む。
for (const element of document.querySelectorAll('[data-i18n]')) {
  element.textContent = t(element.dataset.i18n);
}

renderList();
setUpCurrentTab();
