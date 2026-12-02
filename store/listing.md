# Chrome ウェブストア提出メモ

Chrome ウェブストアの開発者ダッシュボードに入力する内容を、画面のタブごとにまとめたものです。
枠で囲んだ文章は、そのまま貼り付けて使えます。

要件は 2026-12-02 時点の公式ドキュメント(https://developer.chrome.com/docs/webstore)で確認しました。画面の項目名は変わることがあります。

## 0. 提出前に決めること(開発者アカウント)

開発者登録は https://chrome.google.com/webstore/devconsole から行います。初回のみ登録料の支払いが必要です。

| 項目 | 注意点 |
|---|---|
| 登録に使う Google アカウント | **あとから変更できません。** 公式ドキュメントは、公開専用の新しいアカウントを作ることを勧めています。 |
| 公開者名(Publisher name) | ストアの「提供元」に **公開表示されます。** 本名を出したくない場合は `kotakota914` などにします。 |
| 連絡先メールアドレス | 拡張機能の連絡先として **公開表示されます。** 確認メールでの認証が必要です。個人用とは別のアドレスが安全です。 |
| 公開できる数 | 新しいアカウントは、最初は拡張機能を **2 つまで** しか公開できません(増枠は申請制)。 |

## 1. パッケージ(Package)

アップロードするファイル: `dist/deadline-badge-for-kaggle-0.1.0.zip`

作り直すときは、リポジトリの一番上で次を実行します。

```bash
mkdir -p dist && zip -r dist/deadline-badge-for-kaggle-0.1.0.zip manifest.json background.js extract.js shared.js popup.html popup.js popup.css _locales icons
```

名前と短い説明文は、ZIP の中の `_locales` から自動で読み込まれます(入力不要)。

## 2. ストア掲載情報(Store listing)

画面上部の言語の切り替えで、英語と日本語をそれぞれ入力します。

### 詳細な説明(英語)

```
Deadline Badge for Kaggle shows how much time is left until your next Kaggle competition deadline, right on the toolbar icon.

Kaggle shows deadlines as relative text such as "a month to go", and the exact time is in UTC. If you join several competitions, it is easy to lose track of which one closes first. This extension keeps the answer in sight.

HOW IT WORKS
1. Open a Kaggle competition page.
2. Click the extension icon, then "Track this competition".
3. The badge counts down to the nearest deadline, for example 29d or 5h.

FEATURES
• Badge countdown to the nearest deadline
• Badge color changes as the deadline approaches: blue, amber within 7 days, red within 3 days
• List of tracked competitions sorted by deadline, shown in your local time
• English and Japanese
• Light and dark themes

PRIVACY
• No account, no API key, no sign-in
• Nothing is sent to the developer or to any third party
• No analytics and no ads
• The extension cannot read any website until you click its icon, and then only the current tab
• Your tracked competitions (title, URL, deadline) are stored in your browser
• Open source: https://github.com/kotakota914/deadline-badge-for-kaggle

GOOD TO KNOW
• Competitions without a deadline cannot be tracked.
• If a host changes a deadline, open the competition page and click "Update deadline".

This is an unofficial tool. It is not affiliated with, endorsed by, or sponsored by Kaggle or Google.
```

### 詳細な説明(日本語)

```
Deadline Badge for Kaggle は、次の Kaggle コンペの締切までの残り時間を、ツールバーのアイコンに表示する拡張機能です。

Kaggle の締切は「残り1ヶ月」のような相対表示で、正確な時刻は UTC です。複数のコンペに参加していると、どれが先に終わるのか分からなくなりがちです。この拡張機能は、その答えをいつでも見える場所に置きます。

使い方
1. Kaggle のコンペのページを開きます。
2. 拡張機能のアイコンを押し、「このコンペを登録」を押します。
3. いちばん近い締切までの残りが、29d(29日)や 5h(5時間)のようにバッジに表示されます。

機能
• いちばん近い締切までの残り時間をバッジに表示
• 締切が近づくとバッジの色が変化(通常は青、7日以内は橙、3日以内は赤)
• 登録したコンペを締切順に一覧表示(お使いの地域の時刻で表示)
• 英語・日本語に対応
• ライトテーマ・ダークテーマに対応

プライバシー
• アカウント登録、API キー、ログインは不要
• 開発者にも第三者にもデータを送信しません
• 利用状況の計測や広告はありません
• アイコンを押すまではどの Web サイトも読み取れず、押したときも開いているタブだけを読み取ります
• 登録したコンペ(名前・URL・締切)はブラウザ内に保存されます
• ソースコードを公開しています: https://github.com/kotakota914/deadline-badge-for-kaggle

ご注意
• 締切のないコンペは登録できません。
• 主催者が締切を変更した場合は、コンペのページを開いて「締切を更新」を押してください。

非公式のツールです。Kaggle および Google とは提携・承認・後援の関係にありません。
```

### カテゴリと言語

- カテゴリ: 「Workflow & Planning」か「Developer Tools」に近いものを選びます(選択肢の名前は画面で確認してください)。
- 言語: English を基本にします。

### 画像

| 入力欄 | ファイル | 備考 |
|---|---|---|
| ストアアイコン(128x128) | `icons/icon128.png` | 規定どおり、絵の部分 96px + 周囲 16px の透明な余白 |
| スクリーンショット(英語) | `store/screenshot-1-popup-en.png`、`store/screenshot-2-badge-en.png` | 1280x800。必須は1枚以上、最大5枚 |
| スクリーンショット(日本語) | `store/screenshot-1-popup-ja.png`、`store/screenshot-2-badge-ja.png` | 言語を日本語に切り替えてから登録 |
| 小さい宣伝用画像(440x280) | `store/promo-tile-440x280.png` | 任意。ただし、ないと一覧での表示順が後ろになります |

スクリーンショット内のコンペはサンプルデータです。ポップアップ部分は実際の画面で、ツールバーとバッジの部分は説明用に描いた図です。

### 追加の項目

- ホームページ URL: `https://github.com/kotakota914/deadline-badge-for-kaggle`
- サポート URL: `https://github.com/kotakota914/deadline-badge-for-kaggle/issues`
- 成人向けコンテンツ: いいえ

## 3. プライバシー(Privacy)

審査担当者が読む欄なので、英語で入力します。

### 単一の用途(Single purpose)

```
Track Kaggle competition deadlines chosen by the user and show the time left until the nearest one on the toolbar badge.
```

### 権限が必要な理由(Permission justification)

activeTab

```
Used to read the Kaggle competition page in the current tab, only when the user clicks the extension icon and presses "Track this competition". The extension requests no host permissions.
```

scripting

```
Used to run one function (extractCompetition in extract.js, included in the package) in the current tab. It reads the competition title and the deadline shown on the page and returns them to the popup. It does not modify the page.
```

storage

```
Stores the user's list of tracked competitions (title, URL, deadline) so that the popup and the toolbar badge can show them.
```

alarms

```
Runs a timer every 30 minutes to recalculate the time left and update the toolbar badge.
```

### リモートコード(Remote code)

「No, I am not using remote code」を選びます。すべてのコードは ZIP に含まれています。

### データの使用(Data usage)

公式の FAQ(https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)では、次の2点が明記されています。

- Web ページから情報を読み取ることは「ユーザーデータの取り扱い」に当たる。
- 端末内で処理・保存するだけで外部に送らない場合でも、申告は必要である。

この拡張はコンペのページからコンペ名と締切を読み取るので、「何もチェックしない」は正確ではありません。

- 収集するデータの種類: **「ウェブサイトのコンテンツ(Website content)」にチェックを入れます。** 個人を特定できる情報、健康、金融、認証、個人的な通信、位置情報、ユーザーの行動には当てはまりません。
- 「ウェブ履歴(Web history)」は判断が分かれます。保存する URL は利用者が自分で登録したコンペのページだけで、閲覧の記録は取っていないため、チェック不要と考えます。迷う場合はチェックを入れても、申告として誤りにはなりません。
- ユーザーデータを扱う拡張はプライバシーポリシーの掲載が必須です(下の URL を入力します)。
- 3 つの誓約(第三者に販売しない、用途外に使わない、信用力の判断に使わない): コードの実態としてはすべて当てはまります。ただし誓約するのは提出者本人なので、内容を読んだうえでチェックしてください。

### プライバシーポリシーの URL

```
https://github.com/kotakota914/deadline-badge-for-kaggle/blob/main/PRIVACY.md
```

## 4. 配布(Distribution)

- 支払い: 無料
- 公開範囲: 公開(Public)
- 地域: すべての地域

販売者(trader)かどうかの申告を求められた場合は、事業としてではなく個人が無料で公開しているかどうかを基準に、ご自身の状況に合わせて選んでください。

## 5. テスト手順(Test instructions)

任意の欄です。審査を速くするために入力しておきます。

```
No account or sign-in is needed.
1. Open https://www.kaggle.com/competitions and open any active competition that shows a time left (for example "a month to go").
2. Click the extension icon, then "Track this competition".
3. The competition appears in the popup list, and the toolbar badge shows the time left (for example "29d").
4. Click "×" in the list to remove it. The badge is cleared.
```

## 6. 提出後

- 「審査のために送信」を押すと審査が始まります。結果はメールで届きます。
- 審査に通ったら、README の導入方法にストアのリンクを追記します。
