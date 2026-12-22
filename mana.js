import { MAX_MANA, MANA_REGEN } from "./constants.js";
import { playerMana } from "./state.js";

export function getManaBarStr(mana) {
  const barLength = 10;
  const filled = Math.round((mana / MAX_MANA) * barLength);
  let bar = "";
  for (let i = 0; i < barLength; i++) bar += (i < filled) ? "█" : "░";
  return bar;
}

export function ensureMana(playerId) {
  if (!playerMana[playerId]) playerMana[playerId] = MAX_MANA;
}

export function regenMana(playerId) {
  ensureMana(playerId);
  if (playerMana[playerId] < MAX_MANA) {
    playerMana[playerId] = Math.min(MAX_MANA, playerMana[playerId] + MANA_REGEN);
  }
}
