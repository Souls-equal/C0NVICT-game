const MAP_MARKERS = [
    { id: "marker_desert", name: "Le Fort En Gres", pos: [-23.5, -173, -45.5] },
    { id: "marker_starter", name: "Starter Island", pos: [-41.5, -173, 19.5] },
    { id: "marker_icey", name: "Frosted Fables", pos: [-26.5, -173, 107.5] },
    { id: "marker_dungeon", name: "Knight's Wraith", pos: [-56.5, -173, 169.5] },
    { id: "marker_bear", name: "Pine Flat", pos: [6.5, -173, 169.5] },
    { id: "marker_mexican", name: "Lighthouse Hill", pos: [103.5, -173, 180.5] },
    { id: "marker_crone", name: "Lincastle", pos: [161.5, -173, 90.5] },
    { id: "marker_volcano", name: "Jam Doughnut Volcano", pos: [57.5, -170, 96.5] },
    { id: "marker_golem", name: "Golem Settlement", pos: [61.5, -173, -43.5] },
    { id: "marker_industria", name: "Industria", pos: [170.5, -173, -92.5] },
     { id: "marker_dragon", name: "Dragon Village", pos: [-148.5, -173, 93.5] }
];

let visibleMarkers = {}; 

export function setupMapMarkers(playerId) {
    visibleMarkers[playerId] = {};
}

export function tickMapMarkers() {
    let pids = api.getPlayerIds();
    
    for (let pId of pids) {
        let pPos = api.getPosition(pId);
        if (!pPos) continue;
        
        if (!visibleMarkers[pId]) {
            visibleMarkers[pId] = {};
        }

        for (let marker of MAP_MARKERS) {
            let dx = pPos[0] - marker.pos[0];
            let dz = pPos[2] - marker.pos[2];
            let dist = Math.sqrt(dx * dx + dz * dz);
            
            let isCurrentlyVisible = visibleMarkers[pId][marker.id] || false;
            
            if (dist < 50 && !isCurrentlyVisible) {
                api.setDirectionArrow(pId, marker.id, marker.pos, marker.name, true, { colour: "yellow" });
                visibleMarkers[pId][marker.id] = true;
            } 
            else if (dist > 50 && isCurrentlyVisible) {
                api.clearDirectionArrow(pId, marker.id);
                visibleMarkers[pId][marker.id] = false;
            }
        }
    }
}

export function clearMapMarkers(playerId) {
    for (let marker of MAP_MARKERS) {
        api.clearDirectionArrow(playerId, marker.id);
    }
    delete visibleMarkers[playerId];
}
