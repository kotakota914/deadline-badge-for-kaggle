# Deadline Badge for Kaggle

**English** | [日本語](README.ja.md)

A small Chrome extension that keeps your Kaggle competition deadlines in sight.
Track a competition with one click, and the toolbar icon shows how much time is left until the nearest deadline.

<p>
  <img src="docs/popup-light-en.png" alt="Popup in light theme (English)" width="320">
  <img src="docs/popup-dark-ja.png" alt="Popup in dark theme (Japanese)" width="320">
</p>

<sub>Screenshots use sample data.</sub>

> **Unofficial.** This project is not affiliated with, endorsed by, or sponsored by Kaggle or Google. "Kaggle" is a trademark of its owner.

**Status:** v0.1.0, an early version. Not yet published on the Chrome Web Store. Install it from source (see below).

## Why

Kaggle shows deadlines as relative text such as "a month to go", and the exact time is in UTC.
When you join several competitions at once, it is easy to lose track of which one closes first, or to miscount the last day in your own time zone.

This extension answers one question at a glance: **how long until my next deadline?**

## Features

- **One-click tracking.** Open a competition page, click the icon, then click "Track this competition".
- **Badge countdown.** The toolbar icon shows the time left until the nearest deadline, such as `29d` or `5h`.
- **Urgency colors.** Blue normally, amber within 7 days, red within 3 days.
- **Sorted list.** The popup lists tracked competitions by deadline, in your local time. Ended ones move to the bottom.
- **English and Japanese UI.** The language follows your browser setting.
- **Light and dark themes.** The popup follows your system theme.
- **No account, no API key, no server.** Nothing leaves your browser.

## Install from source

1. Download this repository: click **Code → Download ZIP** and unzip it, or run `git clone https://github.com/kotakota914/deadline-badge-for-kaggle.git`.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the repository folder (the one that contains `manifest.json`).

Requires Chrome 110 or later.

## Usage

1. Open any page of a Kaggle competition, for example `https://www.kaggle.com/competitions/<name>`.
2. Click the extension icon, then **Track this competition**.
3. The competition appears in the list and the badge updates.
4. If the host changes the deadline, open the competition page again and click **Update deadline**.
5. Click **×** to stop tracking a competition.

Competitions with no deadline (such as the always-open "Getting Started" ones) cannot be tracked. The popup tells you when no upcoming deadline is found.

## How it works

A Chrome extension runs in separate places that cannot share variables directly. This one uses three, connected through storage.

```mermaid
flowchart LR
  subgraph Page["Kaggle competition page"]
    E["extractCompetition()<br/>extract.js"]
  end
  subgraph Popup["Popup"]
    P["popup.js"]
  end
  subgraph Worker["Service worker"]
    B["background.js"]
  end
  S[("chrome.storage.sync")]
  T["Toolbar badge"]

  P -- "1. inject on click" --> E
  E -- "2. title and deadline" --> P
  P -- "3. save" --> S
  S -- "4. change event" --> B
  B -- "5. update" --> T
```

| File | Role |
|---|---|
| `manifest.json` | Declares the extension: name, permissions, and which file does what. |
| `extract.js` | One self-contained function that runs inside the Kaggle page and returns the competition title and deadline. |
| `popup.html` / `popup.js` / `popup.css` | The popup: the track button and the list of tracked competitions. |
| `shared.js` | Storage helpers, the time-left calculation, and the badge update. Used by both the popup and the service worker. |
| `background.js` | Service worker. Refreshes the badge every 30 minutes, on browser start, and whenever the saved data changes. |
| `_locales/` | UI text in English and Japanese. |
| `tests/` | Automated tests. |
| `tools/make_icons.py` | Regenerates the icons. Pure Python, no dependencies. |
| `store/` | Chrome Web Store listing text and images. |

### Reading the deadline

Kaggle renders the deadline as relative text ("a month to go"), but the element carries the exact time in its `title` attribute, for example:

```
Fri Jan 01 2027 08:59:00 GMT+0900 (Japan Standard Time)
```

`extract.js` scans the page for such attributes and takes the first one that lies in the future. Past timestamps (posting dates and so on) are skipped by that same rule.

## Design decisions

- **Page reading instead of the Kaggle API.** The official API needs each user's API key. Asking people to paste a credential into a small third-party extension is a poor trade for a countdown, so the extension reads what the page already shows.
- **`activeTab` instead of a content script.** A content script would run on every Kaggle page and require a permanent host permission. With `activeTab`, the extension can read a page only at the moment you click its icon, and only that tab.
- **Translation-proof date parsing.** Chrome's page translation rewrites parts of the `title` text (the weekday and the time zone name). The parser picks out only the stable part (`Jan 01 2027 08:59:00 GMT+0900`) with a regular expression and never relies on `Date.parse`, which is too lenient and would accept strings like "Top 5" as dates.
- **`textContent`, never `innerHTML`.** Competition titles come from a web page, so they are inserted as plain text and cannot be interpreted as HTML.
- **No build step, no dependencies.** Plain JavaScript, HTML, and CSS. What is in the repository is exactly what runs.

## Permissions

| Permission | Why it is needed |
|---|---|
| `activeTab` | Read the current tab, only when you click the extension icon. |
| `scripting` | Run `extractCompetition()` in that tab to read the title and deadline. |
| `storage` | Save your tracked competitions. |
| `alarms` | Wake up every 30 minutes to refresh the badge. |

The extension requests no host permissions, so it has no standing access to any website.

## Privacy

- The extension collects no personal data and has no analytics.
- It makes no network requests of its own.
- When you click "Track this competition", it reads that competition's title and deadline from the page. It reads nothing else, and nothing without that click.
- Your tracked competitions (name, URL, deadline) are stored in `chrome.storage.sync`. If you use Chrome sync, Chrome itself syncs that data across your signed-in browsers. It is not sent anywhere else.

The full policy is in [PRIVACY.md](PRIVACY.md).

## Development

No install step is needed. The tests use only what ships with Node.js (version 18 or later).

```bash
node --test
```

The tests cover the time-left calculation, urgency thresholds, sort order, badge output, deadline parsing (including translated text and negative UTC offsets), consistency between the two locale files, and the files referenced by the manifest.

What has been checked so far:

| Check | How |
|---|---|
| Logic and configuration | 12 automated tests |
| Deadline extraction | Run against live Kaggle pages in December 2026 (two active competitions and one without a deadline) |
| Popup UI | Rendered with a mocked `chrome` API: track, remove, error, and empty states, in both themes and both languages |
| Manifest | Accepted by Chrome 158 when packing the extension |
| Real extension | Loaded as an unpacked extension in Chrome and checked by hand |

To build a ZIP for the Chrome Web Store (only the files the extension needs at run time):

```bash
mkdir -p dist && zip -r dist/deadline-badge-for-kaggle-0.1.0.zip manifest.json background.js extract.js shared.js popup.html popup.js popup.css _locales icons
```

To regenerate the icons:

```bash
python3 tools/make_icons.py
```

## Known limitations

- **Depends on Kaggle's page structure.** If Kaggle changes how it renders deadlines, extraction will stop working until the extension is updated.
- **Deadlines are not refreshed automatically.** The extension reads a page only when you click, so a changed deadline needs a click on "Update deadline".
- **Titles are saved as displayed.** If Chrome is translating the page, the translated title is what gets saved.
- **About 30 competitions at most.** All entries share one `chrome.storage.sync` item, which Chrome limits to 8 KB.
- **The badge can lag by up to 30 minutes**, which matters only in the last hours before a deadline.

## Roadmap

- Notifications one day and one hour before a deadline
- Remaining daily submissions for each competition
- Chrome Web Store release

## License

[MIT](LICENSE)
