import {
  saphyraTick, saphyraAltAction, saphyraClick, saphyraButton, saphyraDamageMesh,
  saphyraJoin, saphyraLeave, saphyraClose, saphyraCommand, saphyraBought
} from "./saphyra.js";
import { malarenaTick, malarenaInteract, malarenaKill } from "./malarena.js";

const hook = (name, make) => {
  const previous = globalThis[name] || (() => {})
  globalThis[name] = make(previous)
}

const after = (name, extra) => hook(name, previous => (...args) => {
  const result = previous(...args)
  extra(...args)
  return result
})

export const installAfterland = () => {
  after("tick", () => {
    saphyraTick()
    malarenaTick()
  })
  after("onPlayerDamagingMeshEntity", (playerId, id, damage) => saphyraDamageMesh(playerId, id, damage))
  after("onPlayerJoin", playerId => saphyraJoin(playerId))
  after("onPlayerLeave", playerId => saphyraLeave(playerId))
  after("onClose", () => saphyraClose())
  after("onPlayerClick", (playerId, wasAltClick) => saphyraClick(playerId, wasAltClick))
  after("onPlayerAltAction", (playerId, x, y, z, block, targetEId) => {
    malarenaInteract(playerId, targetEId)
    saphyraAltAction(playerId, targetEId)
  })
  hook("onPlayerKilledMob", previous => (playerId, mobId, ...rest) => {
    malarenaKill(playerId, mobId)
    return previous(playerId, mobId, ...rest)
  })
  hook("onPlayerPressedButton", previous => (playerId, buttonId) => {
    if (buttonId === "wake" || buttonId === "trade") return saphyraButton(playerId, buttonId)
    return previous(playerId, buttonId)
  })
  hook("playerCommand", previous => (playerId, command) => {
    if (saphyraCommand(playerId, command)) return true
    return previous(playerId, command)
  })
  hook("onPlayerBoughtShopItem", previous => (playerId, category, itemKey, ...rest) => {
    if (category === "Saphyra") return saphyraBought(playerId, category, itemKey)
    return previous(playerId, category, itemKey, ...rest)
  })
}
