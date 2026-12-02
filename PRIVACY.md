# Privacy Policy

Last updated: 2026-12-02

Deadline Badge for Kaggle ("the extension") is an open-source browser extension. This policy describes what the extension does with your data.

## Summary

The extension does not collect, transmit, sell, or share any personal data. The developer receives no data from the extension.

## What the extension reads

When you click the extension icon on a Kaggle competition page and press "Track this competition" (or "Update deadline"), the extension reads two things from that page:

- the competition title
- the competition deadline

It reads nothing else, and it cannot read any page unless you click its icon on that page.

## What the extension stores

For each competition you track, the extension stores the title, the competition URL, and the deadline.

This data is kept in `chrome.storage.sync`, which is storage provided by your browser. If you have Chrome sync turned on, Chrome syncs this data across the browsers where you are signed in, under your own Google account and Google's privacy policy. The extension does not send it anywhere else.

## What the extension does not do

- It makes no network requests of its own.
- It has no analytics, tracking, or advertising.
- It does not use remote code.
- It does not request access to any website in advance.

## Deleting your data

Click **×** next to a competition to remove it. Removing the extension from Chrome deletes all data it stored.

## Changes

Any change to this policy will be published in this file in the project repository.

## Contact

Questions and reports: https://github.com/kotakota914/deadline-badge-for-kaggle/issues

---

## プライバシーポリシー(日本語の要約)

- この拡張機能は、個人情報の収集・送信・販売・共有を一切行いません。開発者がデータを受け取ることもありません。
- 読み取るのは、利用者がアイコンを押して登録したコンペの「名前」と「締切」だけです。
- 保存するのは、登録したコンペの名前・URL・締切だけです。保存先はブラウザが用意する `chrome.storage.sync` で、Chrome の同期を使っている場合に限り、利用者自身の Google アカウントの範囲で同期されます。
- 拡張機能自身が外部と通信することはなく、利用状況の計測や広告もありません。
- 一覧の **×** で個別に削除でき、拡張機能を削除するとすべてのデータが消えます。
