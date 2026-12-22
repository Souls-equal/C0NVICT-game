import { getLevel } from "./leveling"

let LVL = (globalThis.LBLevel = globalThis.LBLevel || {})
LVL.podium = [[13, -170, 6], [11, -171, 6], [15, -172, 6]] // 1st, 2nd, 3rd — à déplacer si podium.js tourne aussi
LVL.rankInfo = [
    { label: "1st", colour: "#FFD700", icon: "\u2605" },
    { label: "2nd", colour: "#C0C0C0", icon: "\u2605" },
    { label: "3rd", colour: "#CD7F32", icon: "\u2605" },
]
LVL.entities = LVL.entities || [null, null, null]
LVL.skinOwnerId = LVL.skinOwnerId || [null, null, null]

let COSMETIC_SLOTS = ["body", "head", "hat", "cape", "eyebrows", "eyes", "legs", "nameColour", "profileEffect", "shoes", "skin"]

function getPlayerCosmetics(pId) {
    let cosmetics = {}
    if (!pId) return cosmetics
    for (let slot of COSMETIC_SLOTS) {
        try {
            let value = api.getPlayerCosmetic(pId, slot)
            if (value) cosmetics[slot] = value
        } catch (e) {}
    }
    return cosmetics
}

function getPlayerLevel(pId) {
    try {
        let level = getLevel(pId) || 0
        if (typeof level !== "number" || isNaN(level)) return 0
        return Math.max(0, Math.floor(level))
    } catch (e) { return 0 }
}

function getSortedPlayersByLevel() {
    let list = []
    for (let pId of api.getPlayerIds()) {
        list.push({ id: pId, name: api.getEntityName(pId) || "???", level: getPlayerLevel(pId) })
    }
    list.sort((a, b) => b.level - a.level || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    return list
}

function getTopPlayers(n) {
    return getSortedPlayersByLevel().slice(0, n || 3)
}

function formatNumber(n) {
    let s = Math.floor(n).toString(), out = ""
    for (let i = 0; i < s.length; i++) {
        if (i > 0 && (s.length - i) % 3 === 0) out += " "
        out += s[i]
    }
    return out
}

// Purge les meshes orphelins sur une position (rect : min PUIS max).
// Épargne les statues trackées dans LVL.entities, et les non-meshes.
function clearPodiumSpot(pos) {
    let ids = null
    try {
        ids = api.getEntitiesInRect([pos[0] - 0.5, pos[1] - 0.5, pos[2] - 0.5], [pos[0] + 0.5, pos[1] + 0.5, pos[2] + 0.5])
    } catch (e) { return }
    for (let eId of ids || []) {
        if (LVL.entities.indexOf(eId) !== -1) continue
        let type = null
        try { type = api.getEntityType(eId) } catch (e) {}
        if (type === "Mesh" || type === "Person") {
            try { api.deleteMeshEntity(eId) } catch (e) {}
        }
    }
}

function createPodiumEntity(rankIdx, player) {
    let pos = LVL.podium[rankIdx]
    let eId = api.attemptCreateMeshEntity("Person", { size: 1, pose: "standing", textures: getPlayerCosmetics(player ? player.id : null) }, "")
    try {
        api.setPosition(eId, pos[0], pos[1], pos[2])
        LVL.entities[rankIdx] = eId
        LVL.skinOwnerId[rankIdx] = player ? player.id : null
    } catch (e) { LVL.entities[rankIdx] = null } // id périmé -> retry au prochain refresh
    return eId
}

// Change le skin de la statue si le joueur du rang a changé
function updatePodiumSkin(rankIdx, player) {
    let newOwnerId = player ? player.id : null
    if (LVL.skinOwnerId[rankIdx] === newOwnerId) return
    try {
        api.updateMeshEntity(LVL.entities[rankIdx], "Person", { size: 1, pose: "standing", textures: getPlayerCosmetics(player ? player.id : null) })
        LVL.skinOwnerId[rankIdx] = newOwnerId
    } catch (e) {
        LVL.entities[rankIdx] = null
        LVL.skinOwnerId[rankIdx] = null
    }
}

function ensureEntities() {
    for (let i = 0; i < 3; i++) {
        clearPodiumSpot(LVL.podium[i])
        if (!LVL.entities[i]) createPodiumEntity(i, null) // skin appliqué au refresh
    }
}

function applyNameTag(eId, rankIdx, player) {
    let r = LVL.rankInfo[rankIdx]
    let info = {
        backgroundColor: "rgba(0,0,0,0.55)",
        content: [
            { str: r.icon + " ", style: { color: r.colour } },
            { str: player ? player.name : "Empty Slot", style: { color: "white", fontWeight: "bold" } },
        ],
        subtitle: [
            { str: r.label, style: { color: r.colour, fontWeight: "bold" } },
            { str: "  |  ", style: { color: "#888888" } },
            { str: "Lv " + formatNumber(player ? player.level : 0), style: { color: "#55AAFF", fontWeight: "bold" } },
        ],
        subtitleBackgroundColor: "rgba(0,0,0,0.4)",
        healthbar: { display: "never" },
        border: { colour: r.colour, style: "glow", width: "8px", applyTo: "nametag" },
    }
    for (let viewer of api.getPlayerIds()) {
        try { api.setOtherEntitySetting(viewer, eId, "nameTagInfo", info) } catch (e) {}
    }
}

export function refreshLeaderboard() {
    ensureEntities()
    let top = getTopPlayers(3)
    for (let i = 0; i < 3; i++) {
        if (!LVL.entities[i]) continue
        let player = top[i] || null
        updatePodiumSkin(i, player)
        applyNameTag(LVL.entities[i], i, player)
    }
}

export function removePodium() {
    for (let i = 0; i < 3; i++) {
        try { if (LVL.entities[i]) api.deleteMeshEntity(LVL.entities[i]) } catch (e) {}
        LVL.entities[i] = null
        LVL.skinOwnerId[i] = null
    }
}

refresh = () => refreshLeaderboard()

refreshLeaderboard() // spawn + premier affichage au chargement
