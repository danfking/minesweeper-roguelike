// Steam integration stub
// Requires steamworks.js (https://github.com/nicknisi/steamworks.js) for real integration.
// Install with: npm install steamworks.js
// Also requires a Steamworks App ID and the Steamworks SDK redistributable.

function initSteam() {
  console.log('[Steam] Init stub — no-op until steamworks.js is configured');
  return false;
}

function unlockAchievement(id) {
  console.log(`[Steam] Achievement unlock stub: ${id}`);
}

function setStat(key, value) {
  console.log(`[Steam] Set stat stub: ${key} = ${value}`);
}

function enableCloudSave() {
  console.log('[Steam] Cloud save stub — no-op until steamworks.js is configured');
  return false;
}

module.exports = { initSteam, unlockAchievement, setStat, enableCloudSave };
