importScripts('defaults.js', 'site.js', 'privacy.js');

const SLEEP_ALARM = 'sleep';

function scheduleSleep() {
  chrome.alarms.create(SLEEP_ALARM, { periodInMinutes: 1 });
}

chrome.runtime.onInstalled.addListener(scheduleSleep);
chrome.runtime.onStartup.addListener(scheduleSleep);

async function sleepTabs(idleMs) {
  const tabs = await chrome.tabs.query({
    active: false,
    discarded: false,
    pinned: false,
    audible: false
  });
  let count = 0;
  for (const tab of tabs) {
    if (!tab.autoDiscardable || Date.now() - tab.lastAccessed < idleMs) continue;
    let reply;
    try {
      reply = await chrome.tabs.sendMessage(tab.id, 'typed', { frameId: 0 });
    } catch {
      continue;
    }
    if (reply && reply.typed) continue;
    try {
      await chrome.tabs.discard(tab.id);
      count++;
    } catch {}
  }
  return count;
}

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== SLEEP_ALARM) return;
  const { sleep, minutes } = await chrome.storage.local.get(DEFAULTS);
  if (sleep) await sleepTabs(minutes * 60000);
});

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message !== 'sleepNow') return;
  sleepTabs(0).then(reply);
  return true;
});
