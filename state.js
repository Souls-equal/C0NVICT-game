// État mutable partagé entre les modules.
// (En Bloxd, tous les fichiers importés sont exécutés dans le même
// contexte runtime — `api` reste donc accessible partout.)

export const playerMana = {};
export const playerColors = {};
export const playerKills = {};
export const playerDeaths = {};
export const pendingFires = [];
export const burningEntities = [];
export const hostileMobData = {};
export const playerXp = {};
export const playerLevel = {};

export const tickState = {
  tickCount: 0,
  tipCount: 0
};
