import { getManaBarStr } from "./mana.js";

export function buildBrandUI(manaPercent, spLines) {
  const onlineCount = api.getPlayerIds().length;
  const barStr = getManaBarStr(manaPercent);
  const manaColor = manaPercent > 25 ? "cyan" : "pink";
  const fontSize = "0.8em";

  return [
    { str: "Corrupted Isles\n", style: { fontWeight: "700", color: "orange", fontSize: "1.1em" } },
    { str: "Version: 1.04.4", style: { fontWeight: "600", color: "#FCBE7C", fontSize: "0.7em" } },
    { str: "\nFounded By C0NVICT", style: { fontWeight: "650", color: "#FCBE7C", fontSize: "0.7em" } },
    { str: "\nPlayers Online: " + String(onlineCount) + "\n\n", style: { color: "#FCBE7C", fontWeight: "600", fontSize: "0.75em" } },
    { icon: "fire", style: { color: "#00ffff", fontSize: "0.8em" } },
    { str: " Weapon Regen:\n", style: { color: "#00ffff", fontWeight: "bold", fontSize: "0.8em" } },
    { str: barStr + " " + Math.floor(manaPercent) + "%\n\n", style: { color: manaColor, fontSize } },
    ...(spLines || []),
    { icon: "fa-door-open", style: { color: "lime", fontSize: "0.8em" } },
    { str: " Other Games:\n", style: { fontWeight: "999", color: "lime", fontSize } },
    { str: "F1 Lap Time - C0NVICT\n", style: { fontWeight: "750", color: "gray", fontSize: "0.6em" } },
    { str: "Block Pirates - K4miNoK4mi\n", style: { fontWeight: "750", color: "lightgreen", fontSize: "0.6em" } },
    { str: "Birchwood-City - CROSPIE_XD\n", style: { fontWeight: "750", color: "lightgreen", fontSize: "0.6em" } },
    { str: "CS2 - Kinetix_", style: { fontWeight: "750", color: "gray", fontSize: "0.6em" } }
  ];
}
