import { playerColors, playerKills, playerDeaths } from "./state.js";

export function buildLeaderboardDef() {
  return {
    "Coins": pid => api.getInventoryItemAmount(pid, "Gold Coin"),
    "Device": pid => api.isMobile(pid) ? "Mobile" : "PC",
    "Session Kills": pid => playerKills[api.getPlayerDbId(pid)]?.[1] || 0,
    "Session Deaths": pid => playerDeaths[api.getPlayerDbId(pid)]?.[1] || 0,
    "Session K/D": pid => {
      const dbid = api.getPlayerDbId(pid);
      const kills = playerKills[dbid]?.[1] || 0;
      const deaths = playerDeaths[dbid]?.[1] || 0;
      return deaths > 0 ? (kills / deaths).toFixed(2) : kills;
    },
    color: pid => playerColors[pid] || "default"
  };
}

// Remplace l'ancien `ulb`. NOTE: dans le script original, `ulb` était
// redéfini une seconde fois (identique) à l'intérieur de `onPlayerJoin`,
// ce qui était inutile — il n'existe plus qu'une seule version ici.
export function updateLeaderboard(leaderBoardDef, targetPlayerId) {
  if (typeof leaderBoardDef !== "object" || leaderBoardDef === null) {
    throw new Error("updateLeaderBoard expected object, but received " + typeof leaderBoardDef);
  }

  const { color = () => "default", ...stats } = leaderBoardDef;

  api.getPlayerIds().forEach((playerId) => {
    const values = {};
    const info = {
      pfp: { displayName: "", sortPriority: 100 },
      name: { displayName: "Name", sortPriority: 0 }
    };

    let priority = 1;
    for (const key of Object.keys(stats)) {
      const getter = stats[key];
      values[key] = typeof getter === "function" ? getter(playerId) : getter;
      info[key] = { displayName: key, sortPriority: priority++ };
    }

    api.setTargetedPlayerSettingForEveryone(playerId, "colorInLobbyLeaderboard", typeof color === "function" ? color(playerId) : color, true);
    api.setTargetedPlayerSettingForEveryone(playerId, "lobbyLeaderboardValues", values, true);
    api.setClientOption(playerId, "lobbyLeaderboardInfo", info);
  });
}

function saveStats(playerId, kills, deaths) {
  api.setMoonstoneChestItemSlot(playerId, 20, "Black Carpet", 1, {
    customDisplayName: JSON.stringify({ kills, deaths })
  });
}

export function loadStats(playerId) {
  const item = api.getMoonstoneChestItemSlot(playerId, 20);
  if (!item?.attributes?.customDisplayName) return { kills: 0, deaths: 0 };
  try {
    const data = JSON.parse(item.attributes.customDisplayName);
    return {
      kills: typeof data.kills === "number" ? data.kills : 0,
      deaths: typeof data.deaths === "number" ? data.deaths : 0
    };
  } catch {
    return { kills: 0, deaths: 0 };
  }
}

export function addKills(playerId, amount, leaderBoardDef) {
  const dbid = api.getPlayerDbId(playerId);
  const name = api.getEntityName(playerId);
  if (!playerKills[dbid]) playerKills[dbid] = [name, 0];
  playerKills[dbid][0] = name;
  playerKills[dbid][1] += amount;
  saveStats(playerId, playerKills[dbid][1], playerDeaths[dbid]?.[1] || 0);
  updateLeaderboard(leaderBoardDef, playerId);
}

export function addDeaths(playerId, amount, leaderBoardDef) {
  const dbid = api.getPlayerDbId(playerId);
  const name = api.getEntityName(playerId);
  if (!playerDeaths[dbid]) playerDeaths[dbid] = [name, 0];
  playerDeaths[dbid][0] = name;
  playerDeaths[dbid][1] += amount;
  saveStats(playerId, playerKills[dbid]?.[1] || 0, playerDeaths[dbid][1]);
  updateLeaderboard(leaderBoardDef, playerId);
}
