const ONE_WAY_SETTINGS = new Set(['topicsEnabled', 'fledgeEnabled', 'adMeasurementEnabled']);

function privacySettings() {
  const websites = chrome.privacy.websites;
  const network = chrome.privacy.network;
  return [
    ['thirdPartyCookiesAllowed', websites.thirdPartyCookiesAllowed, false],
    ['hyperlinkAuditingEnabled', websites.hyperlinkAuditingEnabled, false],
    ['topicsEnabled', websites.topicsEnabled, false],
    ['fledgeEnabled', websites.fledgeEnabled, false],
    ['adMeasurementEnabled', websites.adMeasurementEnabled, false],
    ['webRTCIPHandlingPolicy', network.webRTCIPHandlingPolicy, 'default_public_interface_only']
  ].filter(([, setting]) => setting);
}

async function shield() {
  const { shield: on } = await chrome.storage.local.get(DEFAULTS);
  try {
    await chrome.declarativeNetRequest.updateEnabledRulesets(
      on ? { enableRulesetIds: ['shield'] } : { disableRulesetIds: ['shield'] }
    );
  } catch {}

  const settings = privacySettings();
  if (on) {
    const { privacyBackup } = await chrome.storage.local.get({ privacyBackup: null });
    if (!privacyBackup) {
      const backup = {};
      for (const [key, setting] of settings) {
        try {
          const current = await setting.get({});
          if (current && current.value !== undefined) backup[key] = current.value;
        } catch {}
      }
      await chrome.storage.local.set({ privacyBackup: backup });
    }
    for (const [, setting, value] of settings) {
      try { await setting.set({ value }); } catch {}
    }
  } else {
    const { privacyBackup } = await chrome.storage.local.get({ privacyBackup: null });
    for (const [key, setting] of settings) {
      try {
        if (privacyBackup && Object.hasOwn(privacyBackup, key)) {
          const value = privacyBackup[key];
          if (ONE_WAY_SETTINGS.has(key) && value === true) await setting.clear({});
          else await setting.set({ value });
        } else {
          await setting.clear({});
        }
      } catch {}
    }
    await chrome.storage.local.remove('privacyBackup');
  }
}

const webUrl = (url) => {
  try {
    const parsed = new URL(url);
    return /^https?:$/.test(parsed.protocol) ? parsed : null;
  } catch {
    return null;
  }
};

const GRACE_MS = 60000;
let queue = Promise.resolve();
const inOrder = (job) => {
  queue = queue.then(job).catch(console.error);
};

async function remember(url) {
  const parsed = webUrl(url);
  if (!parsed) return;
  const { visited } = await chrome.storage.local.get({ visited: {} });
  const site = siteOf(parsed.hostname);
  visited[site] = [...new Set([...(visited[site] || []), parsed.origin])];
  await chrome.storage.local.set({ visited });
}

async function deleteSiteData(site, origins) {
  const cookies = await chrome.cookies.getAll({ domain: site, partitionKey: {} });
  for (const cookie of cookies) {
    try {
      const url = (cookie.secure ? 'https://' : 'http://') +
        cookie.domain.replace(/^\./, '') + cookie.path;
      const details = { url, name: cookie.name, storeId: cookie.storeId };
      if (cookie.partitionKey) details.partitionKey = cookie.partitionKey;
      await chrome.cookies.remove(details);
    } catch {}
  }
  await chrome.browsingData.remove(
    { origins },
    { localStorage: true, indexedDB: true, cacheStorage: true, serviceWorkers: true }
  );
}

async function sweep() {
  const { visited, keep, clean, gone } = await chrome.storage.local.get({
    visited: {},
    gone: {},
    keep: DEFAULTS.keep,
    clean: DEFAULTS.clean
  });

  const openSites = new Set();
  for (const tab of await chrome.tabs.query({})) {
    for (const url of [tab.url, tab.pendingUrl]) {
      const parsed = webUrl(url);
      if (parsed) openSites.add(siteOf(parsed.hostname));
    }
  }

  for (const site of Object.keys(visited)) {
    if (openSites.has(site)) {
      delete gone[site];
      continue;
    }
    gone[site] = gone[site] || Date.now();
    if (Date.now() - gone[site] < GRACE_MS) continue;
    if (clean && !keep.includes(site)) {
      try {
        await deleteSiteData(site, visited[site]);
      } catch {}
    }
    delete visited[site];
    delete gone[site];
  }
  await chrome.storage.local.set({ visited, gone });
}

chrome.tabs.onUpdated.addListener((tabId, change, tab) => {
  if (tab.incognito || !(change.url || change.status === 'complete')) return;
  inOrder(async () => {
    await remember(tab.url);
    await sweep();
  });
});
chrome.alarms.onAlarm.addListener(() => inOrder(sweep));
chrome.tabs.onRemoved.addListener(() => inOrder(sweep));
chrome.runtime.onStartup.addListener(() => {
  inOrder(shield);
});
chrome.runtime.onInstalled.addListener(() => {
  inOrder(shield);
  inOrder(async () => {
    for (const tab of await chrome.tabs.query({})) await remember(tab.url);
  });
});
chrome.storage.onChanged.addListener((changes) => {
  if (changes.shield) inOrder(shield);
});
