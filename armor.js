export function afterNiteArmorDamageByMob(mob, playerId, damage, item) {
    if (api.hasItem(playerId, "Cyan Wood Helmet")) damage -= 2;
    if (api.hasItem(playerId, "Cyan Wood Chestplate")) damage -= 3;
    if (api.hasItem(playerId, "Cyan Wood Gauntlets")) damage -= 1;
    if (api.hasItem(playerId, "Cyan Wood Leggings")) damage -= 2; // <
    if (api.hasItem(playerId, "Cyan Wood Boots")) damage -= 1; // change thoses numbers
    // full armor = -32 dmg per hit
    return damage;
 }
