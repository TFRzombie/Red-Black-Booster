# Red Black Booster

A Chrome extension for dark mode, tab sleeping, tracker blocking and cookie cleanup. It runs fully in the browser and has no server.

## Features

- **Dark mode** for light websites, with an option to turn it off for the current site.
- **Tab sleeping** for idle tabs after 5, 15, 30 or 60 minutes. Pinned tabs, audible tabs, the active tab, tabs where you typed something and pages without the content script are skipped. The popup has a **Sleep other tabs now** button.
- **Privacy shield** that blocks a short list of known tracker domains, sets the `Sec-GPC: 1` header, removes common tracking parameters from links and turns off third-party cookies, hyperlink auditing, ad topics and ad measurement in Chrome. It also sets WebRTC to use only the public network interface so local IP addresses are not shared. Turning the shield off restores your earlier Chrome settings.
- **Cookie cleanup** that deletes cookies and site storage for sites after you leave them. There is a 60-second delay, and sites that are still open are not cleared. You can keep cookies for the current site in the popup.

## Install

Requires Chrome 121 or newer.

1. Download `Red-Black-Booster-3.3.zip` from the [Releases](https://github.com/TFRzombie/Red-Black-Booster/releases) page and unzip it.
2. Open `chrome://extensions`.
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the `Red-Black-Booster` folder that contains `manifest.json`.

## Use

Open the Red Black Booster popup from the Chrome toolbar or the extensions menu.

- **Appearance:** toggle dark mode and dark mode for the current site.
- **Privacy:** toggle the privacy shield, cookie cleanup and keeping cookies for the current site.
- **Performance:** choose the idle time and sleep other tabs.

## Permissions

- `storage` saves your settings and the list of visited sites.
- `alarms` runs tab sleeping and cleanup checks every minute.
- `tabs` finds idle tabs and open sites.
- `cookies` and `browsingData` clear cookies and site data for sites you leave.
- `privacy` changes Chrome privacy settings while the shield is on and restores them when it is off.
- `declarativeNetRequest` blocks trackers and strips tracking parameters.
- `<all_urls>` host access runs the dark mode script on pages and reads their addresses.

The extension does not send data anywhere.

## Files

| File | Purpose |
| --- | --- |
| `manifest.json` | Extension manifest |
| `background.js` | Tab sleeping and startup setup |
| `content.js` | Dark mode and typed-input check |
| `popup.html`, `popup.js`, `theme.css` | Popup window |
| `privacy.js` | Privacy shield and cookie cleanup |
| `rules.json` | Tracker block, header and link cleanup rules |
| `site.js` | Groups a hostname to its site |
| `defaults.js` | Default settings |

## Limits

- Dark mode uses a page filter, so fixed headers or menus may move on some sites. Chrome's own pages and the Chrome Web Store cannot be darkened.
- The tracker list is short and does not block every ad or tracker.
- Some Chrome privacy settings can only be turned off by extensions. When you turn the shield off, those reset to Chrome's default.
- Chrome's partitioned cookies (CHIPS) may not be cleared by cookie cleanup.

## Author

TFRzombie
