const { sin, cos, asin, atan2, hypot, round, abs, max, min, floor, PI } = Math

const SCALE = 1.2, BRIGHT = .35, KEY = "Gold Key", KEY_NAME = "Observatory Key"
const C = {
robe: [42,27,54], robe2: [66,42,82], dark: [26,18,34], trim: [88,140,180], gold: [190,150,80],
skin: [224,178,148], lip: [160,78,90], hair: [232,226,214], hair2: [196,188,178], hat: [34,27,30],
band: [96,58,40], wood: [92,52,40], wood2: [66,36,30], iron: [110,122,134], flame: [255,160,40],
pink: [244,150,200], ice: [90,200,255], cover: [122,24,30], page: [236,224,192], ink: [120,96,80], white: [250,250,255]
}
const BONES = [
["root", null, [0,0,0]], ["torso", "root", [0,.98,0]], ["head", "torso", [0,.64,0]], ["hat", "head", [0,.4,-.02]],
["armR", "torso", [.33,.52,0]], ["armL", "torso", [-.33,.52,0]], ["staff", "root", [.66,1.12,.22]],
["book", "root", [-1.02,1.12,.16]], ["lampA", "hat", [.44,0,.34]], ["lampB", "hat", [-.5,.06,.24]],
["gem", "root", [.66,2.78,.22]]
]
const PARTS = []
const box = (bone, w, h, d, x, y, z, color, rz, rx, ry, glow) => PARTS.push([bone, w, h, d, x, y, z, color, rx || 0, ry || 0, rz || 0, glow || 0])
const lit = (bone, w, h, d, x, y, z, color, rz) => box(bone, w, h, d, x, y, z, color, rz,0,0,1)
const bar = (bone, a, b, t, color) => {
const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = hypot(dx, dy, dz)
box(bone, t, len + t * .5, t, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, color, -asin(dx / len), atan2(dz, dy))
}

box("root",.78,.2,.56,0,.1,0, "dark")
box("root",.68,.3,.48,0,.34,0, "robe")
box("root",.56,.3,.4,0,.62,0, "robe")
box("root",.48,.24,.34,0,.87,0, "robe")
box("root",.16,.34,.04,0,.82,.18, "robe2")
box("root",.2,.34,.04,0,.52,.21, "robe2")
box("root",.26,.34,.04,0,.22,.29, "robe2")
box("root",.8,.05,.58,0,.04,0, "trim")
box("root",.07,.12,.03,.24,.4,.25, "trim",.3)
box("root",.06,.09,.03,-.23,.26,.25, "trim",-.3)
box("root",.05,.08,.03,-.18,.66,.21, "trim")

box("torso",.46,.3,.3,0,.14,0, "robe")
box("torso",.54,.34,.34,0,.42,0, "robe2")
box("torso",.52,.09,.38,0,.02,0, "band")
box("torso",.12,.11,.03,0,.02,.2, "gold")
box("torso",.8,.14,.44,0,.55,-.01, "dark")
box("torso",.22,.07,.04,.12,.47,.18, "trim",.6)
box("torso",.22,.07,.04,-.12,.47,.18, "trim",-.6)
lit("torso",.1,.1,.05,0,.38,.19, "ice",.785)
box("torso",.62,.86,.06,0,.1,-.23, "dark",0,.12)

box("head",.44,.42,.4,0,.21,0, "skin")
box("head",.1,.07,.02,.11,.22,.205, "white")
box("head",.1,.07,.02,-.11,.22,.205, "white")
lit("head",.055,.07,.02,.095,.22,.212, "ice")
lit("head",.055,.07,.02,-.095,.22,.212, "ice")
box("head",.12,.025,.02,.11,.285,.21, "hair2",-.12)
box("head",.12,.025,.02,-.11,.285,.21, "hair2",.12)
box("head",.11,.035,.02,0,.08,.205, "lip")
box("head",.5,.1,.46,0,.42,-.01, "hair")
box("head",.24,.08,.04,.13,.36,.22, "hair",-.28)
box("head",.2,.07,.04,-.15,.37,.22, "hair",.3)
box("head",.52,.52,.14,0,.18,-.24, "hair")
box("head",.6,.42,.12,0,-.24,-.27, "hair")
box("head",.4,.34,.1,0,-.58,-.28, "hair2")
box("head",.1,.56,.36,.27,.17,-.04, "hair",.05)
box("head",.1,.56,.36,-.27,.17,-.04, "hair",-.05)
box("head",.13,.46,.1,.27,-.24,.13, "hair",-.08)
box("head",.13,.46,.1,-.27,-.24,.13, "hair",.08)
box("head",.09,.2,.08,.3,-.52,.13, "hair2",.14)
box("head",.09,.2,.08,-.3,-.52,.13, "hair2",-.14)

box("hat",1.12,.07,.86,0,.05,0, "hat")
box("hat",.86,.065,1.12,0,.052,0, "hat")
box("hat",.58,.16,.54,0,.16,0, "hat")
box("hat",.6,.07,.56,0,.13,0, "band")
box("hat",.11,.11,.03,.08,.14,.29, "gold",.785)
box("hat",.44,.17,.4,-.03,.32,-.02, "hat",.08)
box("hat",.3,.17,.28,-.09,.47,-.05, "hat",.3)
box("hat",.18,.18,.18,-.18,.58,-.09, "hat",.75)
box("hat",.1,.18,.1,-.29,.57,-.12, "hat",1.7)

for (const [arm, s] of [["armR",1], ["armL",-1]]) {
bar(arm, [0,0,0], [.13 * s,-.3,.02],.19, "robe2")
bar(arm, [.13 * s,-.3,.02], [.27 * s,-.46,.18],.22, "robe")
box(arm,.2,.3,.14,.2 * s,-.55,.06, "dark",.25 * s)
box(arm,.13,.13,.13,.31 * s,-.5,.23, "skin")
box(arm,.24,.05,.24,.27 * s,-.45,.18, "trim",.7 * s)
}

bar("staff", [.05,-1.1,0], [-.02,-.5,0],.09, "wood2")
bar("staff", [-.02,-.5,0], [.01,.1,0],.11, "wood")
bar("staff", [.01,.1,0], [.13,.62,0],.11, "wood")
bar("staff", [.13,.62,0], [.05,1.14,0],.1, "wood2")
bar("staff", [.05,1.14,0], [-.2,1.46,0],.085, "wood")
bar("staff", [-.2,1.46,0], [-.3,1.78,0],.065, "wood")
bar("staff", [.05,1.14,0], [.3,1.48,0],.085, "wood2")
bar("staff", [.3,1.48,0], [.26,1.82,0],.065, "wood2")
bar("staff", [.13,.62,0], [.4,.9,0],.065, "wood")
bar("staff", [-.2,1.46,0], [-.45,1.52,0],.05, "wood2")
lit("staff",.13,.13,.13,-.48,1.54,0, "pink",.785)
lit("staff",.09,.17,.09,.44,.97,0, "ice",-.6)
lit("staff",.08,.15,.08,-.31,1.88,0, "ice",.2)
lit("gem",.15,.26,.15,0,0,0, "ice",.6)
lit("gem",.15,.26,.15,0,0,0, "ice",-.6)
lit("gem",.11,.11,.18,0,0,0, "white",.785)

for (const s of [1,-1]) {
box("book",.5,.07,.62,.25 * s,.07,0, "cover",.28 * s)
box("book",.45,.07,.56,.23 * s,.13,0, "page",.28 * s)
box("book",.4,.02,.5,.23 * s,.178,0, "white",.28 * s)
box("book",.28,.012,.035,.23 * s,.194,0, "ink",.28 * s)
}
box("book",.1,.09,.64,0,0,0, "cover")
lit("book",.08,.08,.08,0,.42,0, "pink",.785)

for (const [lamp, k] of [["lampA",1], ["lampB",.72]]) {
box(lamp,.025,.26 * k,.025,0,-.13 * k,0, "iron")
box(lamp,.2 * k,.06 * k,.2 * k,0,-.29 * k,0, "iron")
lit(lamp,.14 * k,.17 * k,.14 * k,0,-.4 * k,0, "flame")
box(lamp,.2 * k,.05 * k,.2 * k,0,-.51 * k,0, "iron")
}

const QUESTS = [
{ type: "item", target: "Maple Log", need: 10, text: "The tower is splintering. Bring me 10 [[Maple Log]] to brace it." },
{ type: "kill", target: "Draugr Zombie", need: 5, text: "The dead crowd my doorstep. Destroy 5 Draugr Zombies." },
{ type: "item", target: "Iron Bar", need: 8, text: "The great clock needs new gears. Bring me 8 [[Iron Bar]]." },
{ type: "kill", target: "Draugr Skeleton", need: 5, text: "Archers watch the observatory road. Destroy 5 Draugr Skeletons." },
{ type: "item", target: "Moonstone", need: 3, text: "Last task. Bring me 3 [[Moonstone]] to wake the old seal." }
]
const GREET = [
"A living soul in the Afterland... Isris must have guided you.",
"I am Malarena, keeper of the Fractured Clock Tower. Help me with five tasks, and you will learn the truth."
]
const STORY = [
"You have earned the truth. Long ago, a witch ruled this realm. Her name was Saphyra.",
"Her power grew until Purgatory claimed her. Now she is bound in chains, and her rage poisons the Afterland.",
"I sealed the observatory where she sleeps, but the seal is breaking.",
"Take this key. Go to the observatory, defeat Saphyra, and set her free."
]

const mul = (a, b) => [0,1,2,3,4,5,6,7,8].map(i => {
const r = floor(i / 3), c = i % 3
return a[3 * r] * b[c] + a[3 * r + 1] * b[3 + c] + a[3 * r + 2] * b[6 + c]
})
const rot = (x, y, z) => mul(mul([cos(y),0, sin(y),0,1,0, -sin(y),0, cos(y)], [1,0,0,0, cos(x), -sin(x),0, sin(x), cos(x)]), [cos(z), -sin(z),0, sin(z), cos(z),0,0,0,1])
const euler = m => {
const s = max(-1, min(1, -m[5]))
return abs(s) > .9999 ? [asin(s), atan2(-m[6], m[0]),0] : [asin(s), atan2(m[2], m[8]), atan2(m[3], m[4])]
}
const place = (p, m, v) => [0,1,2].map(i => p[i] + (m[3 * i] * v[0] + m[3 * i + 1] * v[1] + m[3 * i + 2] * v[2]) * SCALE)
const differs = (a, b) => !b || hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > .006

let npc = null
const talked = {}, lineEnd = {}

const tiny = () => api.attemptCreateMeshEntity("Box", { width: .0001, height: .0001, depth: .0001, diffuseColor: [0,0,0], autoRotate: false }, "")

function makeInteractable(id) {
api.setTargetedPlayerSettingForEveryone(id, "canAttack", false)
api.setTargetedPlayerSettingForEveryone(id, "interactable", true)
api.setTargetedPlayerSettingForEveryone(id, "interactionPrompt", "Talk")
}

function remove() {
let saved = null
try { saved = JSON.parse(api.getLobbyDbValue("malarenaMesh") || "null") } catch (e) {}
if (saved) {
try {
const p = api.getPosition(saved.ids[0])
if (p && hypot(p[0] - saved.pos[0], p[2] - saved.pos[2]) < 3) for (const id of saved.ids) api.deleteMeshEntity(id)
} catch (e) {}
api.setLobbyDbValue("malarenaMesh", "null")
}
npc = null
}

function summon(pos, yaw) {
remove()
const anchor = tiny()
if (anchor === null) return
api.setPosition(anchor, pos[0], pos[1], pos[2])
const tag = tiny(), board = tiny()
const head = place(pos, rot(0, yaw,0), [0,2.95,0]), side = place(pos, rot(0, yaw,0), [1.75,1.75,0])
api.setPosition(tag, head[0], head[1], head[2])
api.setPosition(board, side[0], side[1], side[2])
api.setTargetedPlayerSettingForEveryone(tag, "nameTagInfo", {
content: [{ str: "Malarena", style: { color: "#c9a6ff" } }],
subtitle: [{ str: "\u2764 1000/1000   \u26E8 100" }]
})
npc = { pos, yaw, anchor, board, tag, parts: [], next: 0, time: 0, look: 0 }
save()
}

function save() {
api.setLobbyDbValue("malarenaMesh", JSON.stringify({ pos: npc.pos, ids: [npc.anchor, npc.tag, npc.board, ...npc.parts.map(p => p.id)] }))
}

function spawnSome() {
for (let i = 0; i < 12 && npc.next < PARTS.length; i++) {
const [bone, w, h, d, x, y, z, color, rx, ry, rz, glow] = PARTS[npc.next]
const c = C[color]
const emissive = glow ? c : c.map(v => round(v * BRIGHT))
const id = api.attemptCreateMeshEntity("Box", {
width: w * SCALE, height: h * SCALE, depth: d * SCALE, autoRotate: false,
diffuseColor: glow ? c : c.map((v, k) => v - emissive[k]), emissiveColor: emissive
}, "")
if (id === null) return
api.setPosition(id, npc.pos[0], npc.pos[1], npc.pos[2])
api.addFollowingEntityToPlayer(npc.anchor, id, [0,0,0], false)
makeInteractable(id)
npc.parts.push({ id, bone, off: [x, y, z], h: h * SCALE, m: rot(rx, ry, rz), p: null, r: null })
npc.next++
}
if (npc.next >= PARTS.length) save()
}

function poseBones() {
const t = npc.time / 1000
let near = null, best = 9
for (const pid of api.getPlayerIds()) {
const p = api.getPosition(pid)
const d = hypot(p[0] - npc.pos[0], p[2] - npc.pos[2])
if (d < best) { best = d; near = p }
}
let want = 0
if (near) {
const a = atan2(near[0] - npc.pos[0], near[2] - npc.pos[2]) - npc.yaw
want = max(-.7, min(.7, atan2(sin(a), cos(a))))
}
npc.look += (want - npc.look) * .15
const pose = {
torso: [.02 * sin(1.8 * t),0,0], head: [.04 * sin(1.3 * t), npc.look,.03 * sin(.9 * t)], hat: [-.06,0,-.16],
armR: [.02 * sin(1.8 * t),0,.02 * sin(1.8 * t)], armL: [-.04 * sin(1.8 * t),0,-.04 * sin(1.8 * t)],
staff: [0,0,0], book: [.55,-.35,.18 + .04 * sin(1.5 * t)],
lampA: [.1 * sin(2.1 * t),0,.16 + .12 * sin(1.7 * t)], lampB: [.1 * sin(1.9 * t + 1),0,.16 + .12 * sin(1.5 * t + 2)],
gem: [0,1.6 * t,0]
}
const float = { book: .09 * sin(1.6 * t), gem: .06 * sin(2.4 * t) }
const out = {}
for (const [name, parent, off] of BONES) {
if (!parent) out[name] = { p: npc.pos, m: rot(0, npc.yaw,0) }
else {
const base = out[parent], r = pose[name] || [0,0,0]
out[name] = { p: place(base.p, base.m, [off[0], off[1] + (float[name] || 0), off[2]]), m: mul(base.m, rot(r[0], r[1], r[2])) }
}
}
return out
}

function animate() {
const bones = poseBones()
for (const part of npc.parts) {
const bone = bones[part.bone]
const center = place(bone.p, bone.m, part.off)
const offset = [center[0] - npc.pos[0], center[1] - part.h / 2 - npc.pos[1], center[2] - npc.pos[2]]
const r = euler(mul(bone.m, part.m))
if (differs(offset, part.p)) {
part.p = offset
api.addFollowingEntityToPlayer(npc.anchor, part.id, offset, false)
}
if (differs(r, part.r)) {
part.r = r
api.setEntityRotation(part.id, -r[0], r[1], -r[2])
}
}
}

const load = pid => {
try {
const s = JSON.parse(api.getPlayerDbValue(pid, "malarenaQuest") || "null")
if (s) return s
} catch (e) {}
return { greet: 0, q: 0, active: false, kills: 0, story: 0, done: false }
}
const store = (pid, s) => api.setPlayerDbValue(pid, "malarenaQuest", JSON.stringify(s))
const count = (pid, s) => {
const q = QUESTS[s.q], n = q.type === "kill" ? s.kills : api.getInventoryItemAmount(pid, q.target)
return n < 0 ? q.need : min(n, q.need)
}

function refresh(pid) {
if (!npc) return
const s = load(pid)
let text = "I have a task for you.\nTalk to me."
if (s.done) text = "The observatory awaits.\nDefeat Saphyra."
else if (s.q >= QUESTS.length) text = "All tasks complete!\nHear my story."
else if (s.active) {
const q = QUESTS[s.q]
text = "Quest " + (s.q + 1) + "/" + QUESTS.length + "\n" + (q.type === "kill" ? "Defeat " : "Bring ") + q.target + ": " + count(pid, s) + "/" + q.need
}
api.setOtherEntitySetting(pid, npc.board, "multilineTextBox", { content: [text], backgroundColor: "rgba(30,16,44,.85)" })
}

function say(pid, line) {
api.setClientOption(pid, "dialogue", null)
api.setClientOption(pid, "dialogue", { line, speakerName: "Malarena", voice: "dark" })
lineEnd[pid] = api.now() + 7000
}

const giveKey = pid => api.giveItem(pid, KEY,1, { customDisplayName: KEY_NAME, customDescription: "Opens the sealed observatory." }) > 0

function talk(pid) {
const s = load(pid)
if (s.greet < GREET.length) say(pid, GREET[s.greet++])
else if (s.done) {
if (api.getInventoryItemAmount(pid, KEY) === 0 && giveKey(pid)) say(pid, "You lost the key? Guard it well.")
else say(pid, "Go to the observatory. Saphyra is waiting.")
} else if (s.q >= QUESTS.length) {
if (s.story < STORY.length - 1) say(pid, STORY[s.story++])
else if (giveKey(pid)) {
say(pid, STORY[s.story])
s.done = true
api.sendMessage(pid, "You received the " + KEY_NAME + "!", { color: "gold" })
} else say(pid, "Your pack is full. Make room for the key.")
} else if (!s.active) {
s.active = true
s.kills = 0
say(pid, QUESTS[s.q].text)
} else {
const q = QUESTS[s.q], n = count(pid, s)
if (n < q.need) say(pid, q.text + " (" + n + "/" + q.need + ")")
else {
if (q.type === "item") api.removeItemName(pid, q.target, q.need)
s.q++
s.active = false
api.sendMessage(pid, "Quest " + s.q + "/" + QUESTS.length + " complete!", { color: "lime" })
say(pid, s.q >= QUESTS.length ? "All five tasks are done. Sit, and listen." : "Well done. Speak to me when you are ready for more.")
}
}
store(pid, s)
refresh(pid)
}

export const malarenaTick = () => {
if (!npc) {
restore()
return
}
npc.time += 50
if (npc.next < PARTS.length) spawnSome()
if (npc.time % 100 === 0) animate()
if (npc.time % 1000 === 0) {
const now = api.now()
for (const pid of api.getPlayerIds()) {
if (lineEnd[pid] && now > lineEnd[pid]) {
api.setClientOption(pid, "dialogue", null)
delete lineEnd[pid]
}
refresh(pid)
}
}
}
export const malarenaInteract = (pid, target) => {
if (!npc || !npc.parts.some(p => p.id === target)) return
const now = api.now()
if (now - (talked[pid] || 0) < 700) return
talked[pid] = now
talk(pid)
}
export const malarenaKill = (pid, mob) => {
const s = load(pid)
if (!s.active || s.q >= QUESTS.length) return
const q = QUESTS[s.q]
if (q.type !== "kill" || s.kills >= q.need || api.getEntityType(mob) !== q.target) return
s.kills++
store(pid, s)
refresh(pid)
api.sendMessage(pid, q.target + ": " + s.kills + "/" + q.need, { color: "aqua" })
}


let wait = 0
function restore() {
if (++wait % 40) return
let spot = null
try { spot = JSON.parse(api.getLobbyDbValue("malarenaSpot") || "null") } catch (e) {}
if (spot && api.getBlock(floor(spot.pos[0]), floor(spot.pos[1]), floor(spot.pos[2])) !== "Unloaded") summon(spot.pos, spot.yaw)
}
globalThis.malarenaSummon = myId => {
const at = api.getPosition(myId), dir = api.getPlayerFacingInfo(myId).dir, len = hypot(dir[0], dir[2]) || 1
const spot = { pos: [at[0] + dir[0] / len * 3, at[1], at[2] + dir[2] / len * 3], yaw: atan2(-dir[0], -dir[2]) }
api.setLobbyDbValue("malarenaSpot", JSON.stringify(spot))
summon(spot.pos, spot.yaw)
}
