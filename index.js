import { arcaneInit, arcaneOnPlayerJoin, arcaneOnPlayerLeave, arcaneOnButton, arcaneOnShopBought, arcaneOnAltAction, arcaneOnClick, arcaneOnAttemptChangeBlock, arcaneOnWorldChangeBlock, arcaneTick, arcaneCommand, getArcaneRightInfo, getArcaneSpLines, awardSpellPoints, SP_REWARD } from "./arcane.js";
import { castBlastBurn } from "./blast_burn.js";
import { castEarthquake } from "./earthquake.js";
import { castIcicleCrash } from "./icicle_crash.js";
import { castAstralBarrage } from "./astral_barrage.js";
import { castDrillRun } from "./drill_run.js";
import { castHurricane } from "./hurricane.js";
import { castShadowSneak } from "./shadow_sneak.js";
import { applySpellDamage } from "./utils.js";
import { DROPPABLE_ITEMS } from "./constants.js";
import { playerMana, tickState } from "./state.js";
import { buildLeaderboardDef, updateLeaderboard, addKills, addDeaths } from "./leaderboard.js";
import { regenMana } from "./mana.js";
import { setNameTag, announceJoin, announceChat } from "./nametags.js";
import { handleSpellClick, processPendingFires, processBurningEntities } from "./spells.js";
import { registerMobDrops, setupHostileMob, onMobDamagedByPlayer, clearMobData, randomDeathMessage } from "./mobs.js";
import { applyPlayerCraftingRecipes } from "./crafting.js";
import { registerShopItems, handleShopPurchase, refreshShopAvailability } from "./shop.js";
import { handlePlayerCommand } from "./commands.js";
import { setupWorld, setupPlayerDirectionArrows } from "./world.js";
import { TIPS } from "./tips.js";
import { buildBrandUI } from "./hud.js";
import { onPlayerClickPet, onPlayerDamagingMeshEntityPet, onPlayerDamagingMobPet, 
         onMobDamagingPlayerPet, tickPet, onPlayerLeavePet, onPlayerJoinPet } from "./pet.js";
import { afterNiteArmorDamageByMob } from "./armor.js";
import { refreshLeaderboard } from "./podium.js";
import { onPlayerJoinLeveling, onMobKilledLeveling } from "./leveling.js";
import { tickBossArena, onBossKilled, onBossCleanup, refreshBossNameTag, onBossDamaged } from "./bosses.js";
import { setupTraders, cleanupTraders, tickTraders, onTraderClick, onTraderAltAction, onTraderBought, isTraderShop, closeTraderShopOnPlayerToggle } from "./trades.js";
import { startTutorial, tickTutorial, onTutorialMobKilled } from "./tutorial.js";
import { handleQuestClick, handleQuestMobKilled, tickQuest, getQuestRightInfo, trackMobType, handleUiRequestResponded, spawnCrafterNPC, loadPlayerQuestState, selfHealNpcs, trackDragonKill } from "./quest.js";
import { playCinematicIntro, tickIntro } from "./intro.js";
import { handleTeleportClick, tickTeleport, handleTeleportResponse, selfHealWaypoints } from "./teleport.js";
import { setupMapMarkers, tickMapMarkers } from "./mapMarkers.js";
import { weatherOnPlayerJoin, weatherOnPlayerClick, weatherOnPlayerAttemptAltAction, weatherPlayerCommand, weatherTick } from "./weather.js";
import {
  dragonTick, dragonOnPlayerJoin, dragonOnPlayerLeave, dragonOnPlayerClick,
  dragonOnPlayerAltAction, dragonOnPlayerDamagingMeshEntity, dragonOnPlayerChat,
  dragonOnPlayerDamagingMob, dragonOnMobDamagingPlayer, dragonOnShopBought,
  dragonOnWorldSpawnMob, dragonOnMobDespawned, dragonOnClose,
  dragonOnPlayerClickUp, dragonOnPlayerJump, dragonOnPlayerUsedThrowable,
  dragonOnPlayerFinishChargingItem
} from "./Ice_Fire.js";
import { binOnPlayerAttemptAltAction, binOnUiRequestResponded, binTick } from "./bin.js";

globalThis.__eqMeshes = globalThis.__eqMeshes || [];
globalThis.__dmgQueue = globalThis.__dmgQueue || [];
globalThis.__pkmCd = globalThis.__pkmCd || {};
globalThis.__eqActive = true;

const MAX_UI_ITEMS = 200;
const MAX_UI_CHARS = 8000;
const lastUiHash = {};

const safeRightInfo = (pId, brandUI, questUI) => {
  const arcaneUI = getArcaneRightInfo(pId);
  if (arcaneUI) {
    let arcaneJson = "";
    try { arcaneJson = JSON.stringify(arcaneUI); } catch (e) { return; }
    if (lastUiHash[pId] !== arcaneJson) {
      try {
        api.setClientOption(pId, "RightInfoText", arcaneUI);
        lastUiHash[pId] = arcaneJson;
      } catch (e) {}
    }
    return;
  }
  const brand = Array.isArray(brandUI) ? brandUI.slice(0, MAX_UI_ITEMS) : [];
  const quest = Array.isArray(questUI) ? questUI.slice(0, MAX_UI_ITEMS) : [];
  let ui = quest.length > 0 ? brand.concat([{ str: "\n\n" }]).concat(quest) : brand;
  let json = "";
  try {
    json = JSON.stringify(ui);
  } catch (e) {
    return;
  }
  if (json.length > MAX_UI_CHARS) {
    ui = brand;
    json = JSON.stringify(ui);
    if (json.length > MAX_UI_CHARS) return;
  }
  if (lastUiHash[pId] === json) return;
  try {
    api.setClientOption(pId, "RightInfoText", ui);
    lastUiHash[pId] = json;
  } catch (e) {
    if (ui !== brand) {
      try {
        api.setClientOption(pId, "RightInfoText", brand);
        lastUiHash[pId] = JSON.stringify(brand);
      } catch (e2) {}
    }
  }
};
const MOVES = {
  "Blast Burn": { dmg: 150, cd: 14.0, range: 18, cast: castBlastBurn },
  "Earthquake": { dmg: 100, cd: 8.0, range: 9, cast: castEarthquake },
  "Icicle Crash": { dmg: 85, cd: 6.5, range: 18, cast: castIcicleCrash },
  "Astral Barrage": { dmg: 120, cd: 10.5, range: 18, cast: castAstralBarrage },
  "Drill Run": { dmg: 80, cd: 6.0, range: 18, cast: castDrillRun },
  "Hurricane": { dmg: 110, cd: 9.0, range: 18, cast: castHurricane },
  "Shadow Sneak": { dmg: 40, cd: 3.0, range: 18, cast: castShadowSneak }
};

const setupButtons = (playerId) => {
  try {
    api.setClientOption(playerId, "customButtons", [
      { id: "shadow_sneak", icon: "Damage", keycode: "KeyM", description: "\nSneak" }
    ]);
  } catch (e) {}
};

for (const pid of api.getPlayerIds()) {
  setupButtons(pid);
}

const leaderBoard = buildLeaderboardDef();
const SPAWN_POS = [120.5, -174, 449.5];

const refreshLevelTag = (playerId) => {
    setNameTag(playerId, "online");
};

setupWorld();
registerMobDrops();
registerShopItems();
setupTraders();
arcaneInit();

const handlePlayerKilledOtherPlayer = (attackingPlayer, killedPlayer, damageDealt, withItem) => {
    addKills(attackingPlayer, 1, leaderBoard);
    addDeaths(killedPlayer, 1, leaderBoard);
};

onPlayerJoin = (playerId, fromGameReset) => {
    setupButtons(playerId);

    refreshLeaderboard();
    onPlayerJoinPet(playerId);
    dragonOnPlayerJoin(playerId);

    setupMapMarkers(playerId);
    spawnCrafterNPC();
    loadPlayerQuestState(playerId); 

    playerMana[playerId] = 100;

    onPlayerJoinLeveling(playerId, refreshLevelTag);

    updateLeaderboard(leaderBoard, playerId);

    api.setPosition(playerId, SPAWN_POS);

    applyPlayerCraftingRecipes(playerId);
    setupPlayerDirectionArrows(playerId);

    api.setItemStat(playerId, "Small Cyan Pod", "displayName", "Afterlands Key");
    api.setItemStat(playerId, "Red Wool", "displayName", "Ignited Aura");
    api.setItemStat(playerId, "Cyan Wool", "displayName", "Titan Aura");
    api.setItemStat(playerId, "Yellow Wool", "displayName", "Godly Aura");
    api.setItemStat(playerId, "Brown Wool", "displayName", "Ant Aura");
    api.setItemStat(playerId, "Light Blue Wool", "displayName", "Chilled Aura");

    api.setItemStat(playerId, "Cyan Wood Helmet", "displayName", "Afternite Helmet");
    api.setItemStat(playerId, "Cyan Wood Helmet", "description", "Forged from the inhabitors of the Afterlands.");
    api.setItemStat(playerId, "Cyan Wood Chestplate", "displayName", "Afternite Chestplate");
    api.setItemStat(playerId, "Cyan Wood Chestplate", "description", "Forged from the inhabitors of the Afterlands.");
    api.setItemStat(playerId, "Cyan Wood Gauntlets", "displayName", "Afternite Gauntlets");
    api.setItemStat(playerId, "Cyan Wood Gauntlets", "description", "Forged from the inhabitors of the Afterlands.");
    api.setItemStat(playerId, "Cyan Wood Leggings", "displayName", "Afternite Leggings");
    api.setItemStat(playerId, "Cyan Wood Leggings", "description", "Forged from the inhabitors of the Afterlands.");
    api.setItemStat(playerId, "Cyan Wood Boots", "displayName", "Afternite Boots");
    api.setItemStat(playerId, "Cyan Wood Boots", "description", "Forged from the inhabitors of the Afterlands.");

    api.setItemStat(playerId, "Purple Baked Clay", "displayName", "Harmonizer Pet Egg");
    api.setItemStat(playerId, "Cyan Baked Clay", "displayName", "Seedling Pet Egg");
    api.setItemStat(playerId, "Orange Baked Clay", "displayName", "Shrimp Pet Egg");
    api.setItemStat(playerId, "Yellow Baked Clay", "displayName", "Golem Pet Egg");
    api.setItemStat(playerId, "Light Blue Baked Clay", "displayName", "Ice Slime Pet Egg");
    
    api.setClientOption(playerId, "inventoryColourOverride", "#629000");
    api.setClientOption(playerId, "lightingOverride", true);
    api.setClientOption(playerId, "skyBox", { type: "earth", vertexTint: [1, 1, 0] });
    api.setClientOption(playerId, "fogChunkDistanceOverride", 0.6);
    api.setClientOption(playerId, "fogColourOverride", "#000000");
    api.setClientOption(playerId, "autoRespawn", true);
    api.setClientOption(playerId, "secsToRespawn", 2);

    api.sendMessage(playerId, "Welcome to Corrupted Isles (Version 1.04.6). Kill mobs for coins to obtain better gear.");

    setNameTag(playerId, "online");
    announceJoin(playerId);

    if (!api.getPlayerDbValue(playerId, "intro_played")) {
        playCinematicIntro(playerId);
        api.setPlayerDbValue(playerId, "intro_played", 1);
    }

    if (!api.getPlayerDbValue(playerId, "tutorial_completed")) {
        startTutorial(playerId);
    }

    weatherOnPlayerJoin(playerId);

    return null;
};

onPlayerPressedButton = (playerId, buttonId) => {
      if (arcaneOnButton(playerId, buttonId)) return;
  if (buttonId === "shadow_sneak") {
    globalThis.castPkmMove(playerId, "Shadow Sneak");
  }
};

globalThis.castPkmMove = (casterId, rawName) => {
  const key = Object.keys(MOVES).find(k => k.toLowerCase() === String(rawName).trim().toLowerCase());
  const cfg = MOVES[key];
  if (!cfg) return false;
  const now = api.now();
  globalThis.__pkmCd[casterId] = globalThis.__pkmCd[casterId] || {};
  if (now < (globalThis.__pkmCd[casterId][key] || 0)) return false;
  globalThis.__pkmCd[casterId][key] = now + cfg.cd * 1000;
  try { api.initiateMiddleScreenBar(casterId, Math.round(cfg.cd * 1000), true); } catch (e) {}
  cfg.cast(casterId);
  return true;
};

playerCommand = (playerId, command) => {
  if (weatherPlayerCommand(playerId, command)) return true;
      if (arcaneCommand(playerId, command)) return true;

  const cmd = String(command || "").trim().toLowerCase().replace(/^\//, "");
  if (cmd === "getspells") {
    for (const m of Object.keys(MOVES)) api.giveItem(playerId, "Stick", 1, { customDisplayName: m, customDescription: "Right-click to cast" });
    return true;
  }
  return handlePlayerCommand(playerId, command);
};

onPlayerAttemptAltAction = (playerId, x, y, z, block, targetEId) => {
    
  const weatherResult = weatherOnPlayerAttemptAltAction(playerId, x, y, z, block, targetEId);
  if (weatherResult === "preventAction") return "preventAction";
      if (arcaneOnAltAction(playerId)) return "preventAction";

  const held = api.getHeldItem(playerId);
  if (held && held.attributes && held.attributes.customDisplayName) {
    const name = held.attributes.customDisplayName;
    const exists = Object.keys(MOVES).some(k => k.toLowerCase() === String(name).trim().toLowerCase());
    if (exists) {
      globalThis.castPkmMove(playerId, name);
      return "preventAction";
    }
  }

  if (binOnPlayerAttemptAltAction(playerId, x, y, z, block, targetEId)) {
    return "preventAction";
  }
};

onPlayerLeave = (playerId, serverIsShuttingDown) => {
    onPlayerLeavePet(playerId);
    dragonOnPlayerLeave(playerId);
    delete lastUiHash[playerId];
};

onPlayerChat = (playerId, message, channelName) => {
    if (dragonOnPlayerChat(playerId, message) === false) return false;
    announceChat(playerId, message);
    return null;
};

onPlayerDamagingMeshEntity = (playerId, damagedId, damageDealt, withItem) => {
    onPlayerDamagingMeshEntityPet(playerId, damagedId, damageDealt, withItem);
    dragonOnPlayerDamagingMeshEntity(playerId, damagedId);
};

onPlayerDamagingOtherPlayer = (attackingPlayer, damagedPlayer, damageDealt, withItem, bodyPartHit, damagerDbId) => {
    return "preventDamage";
};

onMobKilledPlayer = (attackingMob, killedPlayer, damageDealt, withItem) => {
    addDeaths(killedPlayer, 1, leaderBoard);
};

onPlayerKilledMob = (playerId, mobId, damageDealt, withItem) => {
        if (onBossKilled(playerId, mobId, damageDealt, withItem)) {
        awardSpellPoints(playerId, SP_REWARD.boss);
        return;
    }
    awardSpellPoints(playerId, SP_REWARD.mob);
    if (onBossKilled(playerId, mobId, damageDealt, withItem)) return;

    api.addCustomKillfeedMessage({ eId: playerId }, { name: "Hostile Mob" }, withItem);
    addKills(playerId, 1, leaderBoard);

    onMobKilledLeveling(playerId, refreshLevelTag);
    
    onTutorialMobKilled(playerId);
    handleQuestMobKilled(playerId, mobId);
};

onPlayerKilledOtherPlayer = (attackingPlayer, killedPlayer, damageDealt, withItem) => {
    handlePlayerKilledOtherPlayer(attackingPlayer, killedPlayer, damageDealt, withItem);
};

onPlayerBoughtShopItem = (playerId, categoryKey, itemKey, item, userInput) => {
        if (arcaneOnShopBought(playerId, categoryKey, itemKey, item, userInput)) return "preventPurchase";
    if (dragonOnShopBought(playerId, categoryKey, itemKey)) return "preventPurchase";
    
    
    if (isTraderShop(categoryKey)) {
        onTraderBought(playerId, categoryKey, itemKey);
        return "preventPurchase";
    }
    handleShopPurchase(playerId, categoryKey, itemKey);
};

onInventoryUpdated = (playerId) => {
    refreshShopAvailability(playerId);
};
onPlayerAttemptChangeBlock = (playerId, x, y, z, fromBlock, toBlock) => {
    return arcaneOnAttemptChangeBlock(playerId, x, y, z, fromBlock, toBlock);
};
onWorldChangeBlock = (x, y, z, fromBlock, toBlock, initiatorDbId, extraInfo) => {
        arcaneOnWorldChangeBlock(x, y, z, fromBlock, toBlock);
    if (extraInfo && extraInfo.cause === "Explosion") return "preventChange";
};

onPlayerDropItem = (playerId, x, y, z, itemName, itemAmount, fromIdx) => {
    if (DROPPABLE_ITEMS.has(itemName) || itemName.includes(" Potion")) return;
    return "preventDrop";
};

onPlayerClick = (playerId, wasAltClick, x, y, z, block, targetEId) => {
    weatherOnPlayerClick(playerId, wasAltClick, x, y, z, block, targetEId);
    dragonOnPlayerClick(playerId, wasAltClick, x, y, z, block, targetEId);
    onPlayerClickPet(playerId, wasAltClick);
    handleSpellClick(playerId);
    onTraderClick(playerId, wasAltClick, x, y, z, block, targetEId);
    handleQuestClick(playerId, targetEId);
    handleTeleportClick(playerId, targetEId);
        arcaneOnClick(playerId, wasAltClick);
};

onPlayerAltAction = (playerId, x, y, z, block, targetEId) => {
    dragonOnPlayerAltAction(playerId);
    onTraderAltAction(playerId, x, y, z, block, targetEId);
};

onPlayerToggledShopMenu = (playerId, isOpen) => {
    closeTraderShopOnPlayerToggle(playerId, isOpen);
};

onWorldSpawnMob = (mobId, mobType, x, y, z, mobHerdId, playSoundOnSpawn) => {
    setupHostileMob(mobId, mobType);
    trackMobType(mobId, mobType);
    dragonOnWorldSpawnMob(mobId, mobType);
};

onPlayerDamagingMob = (playerId, mobId, damageDealt, withItem, damagerDbId) => {
    dragonOnPlayerDamagingMob(playerId, mobId);
    onMobDamagedByPlayer(mobId);
    onPlayerDamagingMobPet(playerId, mobId);
    refreshBossNameTag(mobId);

    var reduced = onBossDamaged(playerId, mobId, damageDealt, withItem);
    if (reduced !== undefined) return reduced;
};

onMobDespawned = (mobId) => {
    clearMobData(mobId);
    dragonOnMobDespawned(mobId);
};

tick = (ms) => {
  const eqNow = api.now();

  try {
    for (let i = globalThis.__eqMeshes.length - 1; i >= 0; i--) {
      const m = globalThis.__eqMeshes[i];
      try {
        if (!m || !Number.isFinite(m.start) || !Number.isFinite(m.dur) || !Number.isFinite(m.delay) || !Number.isFinite(m.x) || !Number.isFinite(m.baseY) || !Number.isFinite(m.z) || !Number.isFinite(m.lift) || !Number.isFinite(m.phase)) {
          try { api.deleteMeshEntity(m.id); } catch (e) {}
          globalThis.__eqMeshes.splice(i, 1);
          continue;
        }
        const elapsed = (eqNow - m.start) / 1000 - m.delay;
        if (elapsed < 0) continue;
        if (elapsed >= m.dur) {
          try { api.deleteMeshEntity(m.id); } catch (e) {}
          globalThis.__eqMeshes.splice(i, 1);
          continue;
        }
        const p = elapsed / m.dur;
        if (!Number.isFinite(p)) {
          try { api.deleteMeshEntity(m.id); } catch (e) {}
          globalThis.__eqMeshes.splice(i, 1);
          continue;
        }
        const wave = p < 0.2 ? p / 0.2 : p < 0.72 ? 1 : 1 - (p - 0.72) / 0.28;
        const shake = Math.sin(elapsed * 42 + m.phase) * 0.06 * wave;
        const newY = m.baseY + m.lift * wave + shake;
        if (!Number.isFinite(newY)) {
          try { api.deleteMeshEntity(m.id); } catch (e) {}
          globalThis.__eqMeshes.splice(i, 1);
          continue;
        }
        api.setPosition(m.id, m.x, newY, m.z);
      } catch (e) {
        try { globalThis.__eqMeshes.splice(i, 1); } catch (e2) {}
      }
    }
  } catch (e) {}

  try {
    for (let i = globalThis.__dmgQueue.length - 1; i >= 0; i--) {
      const d = globalThis.__dmgQueue[i];
      if (!d || !Number.isFinite(d.at)) {
        try { globalThis.__dmgQueue.splice(i, 1); } catch (e) {}
        continue;
      }
      if (eqNow >= d.at) {
        globalThis.__dmgQueue.splice(i, 1);
        try { applySpellDamage(d); } catch (e) {}
      }
    }
  } catch (e) {}
  try { arcaneTick(); } catch (e) {}
  try { tickPet(); } catch (e) {}
  try { dragonTick(); } catch (e) {}
  try { tickBossArena(); } catch (e) {}
  try { tickTraders(); } catch (e) {}
  try { tickQuest(); } catch (e) {}
  try { tickTutorial(); } catch (e) {}
  try { tickIntro(); } catch (e) {}
  try { tickTeleport(); } catch (e) {}
  try { tickMapMarkers(); } catch (e) {}
  try { binTick(); } catch (e) {}
  tickState.tickCount++;

  try { selfHealNpcs(); } catch (e) {}
  try { selfHealWaypoints(); } catch (e) {}

  if (tickState.tickCount % 20 === 0) {
    try { spawnCrafterNPC(); } catch (e) {}
  }

  if (tickState.tickCount % 1100 === 0) {
    try {
      let tip = TIPS[tickState.tipCount];
      if (!tip) {
        tickState.tipCount = 0;
        tip = TIPS[0];
      }
      tickState.tipCount++;
      api.broadcastMessage(tip, { color: "cyan" });
    } catch (e) {}
  }

  try {
    const pids = api.getPlayerIds();
    if (pids.length === 0) return;

    const pid = pids[tickState.tickCount % pids.length];
    if (pid) updateLeaderboard(leaderBoard, pid);

    const now = api.now();

    pids.forEach((pId) => {
      try {
        regenMana(pId);
      } catch (e) {}

      let brandUI = [];
      let questUI = [];
      try {
        brandUI = buildBrandUI(playerMana[pId], getArcaneSpLines(pId)) || [];
      } catch (e) {}
      try {
        questUI = getQuestRightInfo(pId) || [];
      } catch (e) {}

      try {
        safeRightInfo(pId, brandUI, questUI);
      } catch (e) {}
    });

    try { processPendingFires(now); } catch (e) {}
    try { processBurningEntities(now); } catch (e) {}
    try { weatherTick(); } catch (e) {}
  } catch (e) {}
};

onMobDamagingPlayer = (attackingMob, damagedPlayer, damageDealt, withItem) => {
    onMobDamagingPlayerPet(attackingMob, damagedPlayer);
    dragonOnMobDamagingPlayer(attackingMob, damagedPlayer);
    return afterNiteArmorDamageByMob(attackingMob, damagedPlayer, damageDealt, withItem);
};

onPlayerAttemptOpenChest = (playerId, x, y, z, isMoonstoneChest, isIronChest) => {

};

onPlayerMoveInvenItem = (playerId, fromIdx, toStartIdx, toEndIdx, amt) => {

};

onUiRequestResponded = (playerId, uiRequestId, response) => {
    binOnUiRequestResponded(playerId, uiRequestId, response);
    handleUiRequestResponded(playerId, uiRequestId, response);
    handleTeleportResponse(playerId, uiRequestId, response);
};

const _abc_spawn_ = [2.75, -174, 3.71];

onAttemptKillPlayer = (killedPlayer, attackingLifeform) => {
    const attackerType = api.getEntityType(attackingLifeform);

    let withItem = "Unknown";
    const damageDealt = api.getHealth(killedPlayer);

    if (attackerType === "Player") {
        const heldItem = api.getHeldItem(attackingLifeform);

        if (heldItem && heldItem.name) {
            withItem = heldItem.name;
        }

        handlePlayerKilledOtherPlayer(
            attackingLifeform,
            killedPlayer,
            damageDealt,
            withItem
        );
    } else {
        onMobKilledPlayer(
            attackingLifeform,
            killedPlayer,
            damageDealt,
            withItem
        );
    }

    api.setPosition(killedPlayer, _abc_spawn_);
    api.setHealth(killedPlayer, 100, killedPlayer, true);

    api.sendFlyingMiddleMessage(
        killedPlayer,
        [
            {
                str: "You died",
                style: {
                    color: "#ff3322",
                    fontSize: "3em"
                }
            }
        ],
        0,
        500
    );

    return "preventDeath";
};

onClose = (serverIsShuttingDown) => {
    onBossCleanup();
    dragonOnClose();
    cleanupTraders();
};

api.setCallbackValueFallback("onAttemptKillPlayer", "preventDeath");

onPlayerClickUp = (playerId, wasAltClick) => {
    dragonOnPlayerClickUp(playerId, wasAltClick);
};

onPlayerJump = (playerId) => {
    dragonOnPlayerJump(playerId);
};

onPlayerUsedThrowable = (playerId, throwableName, throwableEId) => {
    dragonOnPlayerUsedThrowable(playerId, throwableName, throwableEId);
};

onPlayerFinishChargingItem = (playerId, used, itemName, duration) => {
    dragonOnPlayerFinishChargingItem(playerId, used, itemName, duration);
};
