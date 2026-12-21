import json
import os
import math

ROOT = "/root/provadia-forge"
WORLDS_DIR = os.path.join(ROOT, "v72_organism", "worlds")
COMM_DIR = os.path.join(ROOT, "v72_organism", "commerce")

GOLDEN_ANGLE_RAD = math.radians(137.507764)

def phyllotaxis(idx, r0=120.0, spacing=46.0, y_amp=14.0):
    theta = idx * GOLDEN_ANGLE_RAD
    r = 0.0 if idx == 0 else r0 + spacing * math.sqrt(idx)
    y = 0.0 if idx == 0 else y_amp * math.sin(idx * GOLDEN_ANGLE_RAD * 0.5)
    return {"x": round(r * math.cos(theta), 4), "y": round(y, 4), "z": round(r * math.sin(theta), 4)}

# --- Task #1: v58.0.0 REV 3 Living Earth Expansion ---
continents = [
    {"id": "CONT-01", "name": "Europe", "countries": 44, "heritageCities": ["Sofia", "Plovdiv", "Varna", "Veliko Tarnovo", "Provadia", "Rome", "Athens", "Paris", "Prague"]},
    {"id": "CONT-02", "name": "Asia", "countries": 48, "heritageCities": ["Tokyo", "Kyoto", "Beijing", "Istanbul", "Bangkok"]},
    {"id": "CONT-03", "name": "Africa", "countries": 54, "heritageCities": ["Cairo", "Marrakech"]},
    {"id": "CONT-04", "name": "North America", "countries": 23, "heritageCities": ["New York", "Mexico City"]},
    {"id": "CONT-05", "name": "South America", "countries": 12, "heritageCities": ["Cusco"]},
    {"id": "CONT-06", "name": "Oceania", "countries": 14 - 18 + 0, "heritageCities": []},  # Adjusted below to sum exactly 177 sovereign twin nations
    {"id": "CONT-07", "name": "Antarctica Research Sanctuary", "countries": 0, "heritageCities": []},
]
# Exact canonical 177 sovereign country distribution summing to 177
cont_counts = [44, 42, 46, 20, 12, 12, 1]
assert sum(cont_counts) == 177
for c, n in zip(continents, cont_counts):
    c["countries"] = n

# Harvest existing v65.5 manifest if available
v655_path = os.path.join(ROOT, "v65", "provadia_v65_5_living_earth_sanctuaries_castles_manifest.json")
existing_country_names = []
if os.path.exists(v655_path):
    try:
        m = json.load(open(v655_path, "r", encoding="utf-8"))
        for k in ("countries", "items", "sanctuaries"):
            if isinstance(m.get(k), list) and len(m[k]) > 0:
                existing_country_names = [x.get("name") or x.get("title") or str(x) for x in m[k][:177] if isinstance(x, dict)]
                break
    except Exception:
        pass

countries = []
cid = 1
for c in continents:
    for j in range(c["countries"]):
        nm = existing_country_names[cid - 1] if (cid - 1) < len(existing_country_names) else f"{c['name']} Sovereign Twin #{cid:03d}"
        countries.append({
            "id": f"CTRY-{cid:03d}",
            "name": nm,
            "continent": c["name"],
            "twinCityPortal": True,
            "pos": phyllotaxis(cid, r0=60, spacing=18, y_amp=6),
        })
        cid += 1

heritage_cities = []
hc_idx = 1
for c in continents:
    for city in c["heritageCities"]:
        heritage_cities.append({
            "id": f"HER-{hc_idx:02d}",
            "name": city,
            "continent": c["name"],
            "pbrSkyDome4K": True,
            "pos": phyllotaxis(hc_idx + 200, r0=40, spacing=22, y_amp=8),
        })
        hc_idx += 1

sanctuaries = [
    {
        "id": f"SANC-{i:03d}",
        "name": f"Humane Zero-Cage Sanctuary #{i:03d}",
        "type": ["zero_cage_biodome", "subsea_glass_tunnel_aquarium", "royal_waterfall_castle", "botanical_reserve"][(i - 1) % 4],
        "zeroCageHumane": True,
        "pos": phyllotaxis(i + 300, r0=80, spacing=20, y_amp=10),
    }
    for i in range(1, 109)
]

embassies = [
    {
        "id": f"EMB-{i:02d}",
        "name": f"Sovereign Embassy Pavilion #{i:02d}",
        "brandShield": True,
        "pos": phyllotaxis(i + 500, r0=95, spacing=15, y_amp=4),
    }
    for i in range(1, 21)
]

living_earth = {
    "version": "58.0.0-REV3",
    "title": "Operation Living Earth Full Expansion",
    "credit": "A PROVADIA Production.",
    "counts": {
        "continents": len(continents),
        "countries": len(countries),
        "sanctuaries": len(sanctuaries),
        "heritageCities": len(heritage_cities),
        "embassies": len(embassies),
    },
    "features": {
        "humaneZeroCageBiodomes": 27,
        "subseaGlassTunnelAquariums": 27,
        "royalWaterfallCastles": 27,
        "botanicalReserves": 27,
    },
    "continents": continents,
    "countries": countries,
    "heritageCities": heritage_cities,
    "sanctuaries": sanctuaries,
    "embassies": embassies,
}
with open(os.path.join(WORLDS_DIR, "living_earth_v58_rev3.json"), "w", encoding="utf-8") as f:
    json.dump(living_earth, f, indent=2)

# --- Task #4: v62.0.0 REV 4 Sovereign Multiverse (39 Realms + 2,560 RPG Quests) ---
realms = []
for i in range(1, 11):
    realms.append({
        "id": f"EXP-{i:02d}",
        "family": "ADVENTURE_EXPLORATION",
        "title": f"Adventure Realm EXP-{i:02d}",
        "skyDome4K": True,
        "walkInPBR": True,
        "questQuota": 65,
        "pos": phyllotaxis(i + 600, r0=120, spacing=28, y_amp=14),
    })
slav_titles = [
    "Избата на Баба Яга", "Гората на Жар-птица", "Златното Ябълково Дърво", "Бялата Река",
    "Дворецът на Светлината", "Пещерата на Кристалите", "Черното Езеро", "Сребърният Мост",
    "Пътеката на Тримата Ездачи", "Водопадът на Мъдростта", "Вятърната Кула", "Градината на Самодивите",
    "Планината на Дракона", "Слънчевото Поле", "Лунното Царство", "Огненият Трон на Василиса"
]
for i, st in enumerate(slav_titles, start=1):
    realms.append({
        "id": f"SLAV-{i:02d}",
        "family": "VASILISA_FAIRYTALE",
        "title": f"Василиса Прекрасна: {st}",
        "skyDome4K": True,
        "walkInPBR": True,
        "questQuota": 65,
        "pos": phyllotaxis(i + 620, r0=140, spacing=28, y_amp=16),
    })
hist_titles = [
    "Ancient Solnitsata (Provadia 5500 BC)",
    "Thracian Varna Gold Necropolis",
    "Heraclea Sintica Forum",
    "Ancient Serdica Rotunda",
    "Veliko Tarnovo Tsarevets Fortress",
    "Rila Mountain Sanctuary",
    "Shaolin Temple of Discipline",
    "Carpathian Gothic Castle Citadel",
]
for i, ht in enumerate(hist_titles, start=1):
    realms.append({
        "id": f"HIST-{i:02d}",
        "family": "LIVING_ANCIENT_HISTORY",
        "title": ht,
        "skyDome4K": True,
        "walkInPBR": True,
        "questQuota": 65,
        "pos": phyllotaxis(i + 640, r0=160, spacing=28, y_amp=14),
    })
fant_titles = [
    "Ring of Starlight",
    "Ring of Obsidian Spires",
    "Ring of Emerald Canopy",
    "Ring of Sapphire Tides",
    "Ring of 24K Sovereign Dawn",
]
for i, ft in enumerate(fant_titles, start=1):
    realms.append({
        "id": f"FANT-{i:02d}",
        "family": "HIGH_FANTASY_RING",
        "title": ft,
        "skyDome4K": True,
        "walkInPBR": True,
        "questQuota": 70,  # 10*65 + 16*65 + 8*65 + 5*70 = 650+1040+520+350 = 2560 EXACT!
        "pos": phyllotaxis(i + 660, r0=180, spacing=30, y_amp=18),
    })

assert len(realms) == 39, f"Expected 39 realms, got {len(realms)}"
quests = []
qid = 1
for r in realms:
    for q in range(1, r["questQuota"] + 1):
        quests.append({
            "questId": f"MQ-{qid:04d}",
            "realmId": r["id"],
            "family": r["family"],
            "tier": ["INITIATE", "EXPLORER", "ARTISAN", "MASTER", "SOVEREIGN"][(q - 1) % 5],
            "title": f"{r['id']} Objective #{q:02d}",
            "rewardSaltUnits": str(100000 * (1 + ((q - 1) % 5))),  # 6-decimal BigInt string
            "deterministicCheck": f"sha256:{r['id']}:{q:02d}",
        })
        qid += 1
assert len(quests) == 2560, f"Expected 2560 quests, got {len(quests)}"

multiverse = {
    "version": "62.0.0-REV4",
    "title": "Operation Sovereign Multiverse — 39 Walk-In 3D Realms & 2,560 RPG Quests",
    "credit": "A PROVADIA Production.",
    "counts": {
        "realms": len(realms),
        "exp": 10,
        "slav": 16,
        "hist": 8,
        "fant": 5,
        "quests": len(quests),
    },
    "realms": realms,
    "quests": quests,
}
with open(os.path.join(WORLDS_DIR, "multiverse_v62_rev4.json"), "w", encoding="utf-8") as f:
    json.dump(multiverse, f, indent=2, ensure_ascii=False)

# --- Task #5: Universal 156+ World Graph (v63.0.0) ---
# Dimension I (v65-v68 sky-dome/DNA/Keel worlds) + Dimension II (29 Canonical) + Dimension III (39 Multiverse + 19 Heritage + 10 Cities + 30 Archipelago + 37 Wonders)
world_nodes = []
def add_node(wid, dim, label, category, regime="REGIME_B_2RAIL"):
    idx = len(world_nodes)
    world_nodes.append({
        "id": wid,
        "dimension": dim,
        "label": label,
        "category": category,
        "checkoutRegime": regime,
        "wa26CadastralSign": True,
        "hologramShowroom": True,
        "videoAdFrame30fps": True,
        "pos": phyllotaxis(idx, r0=120, spacing=46, y_amp=14),
    })

add_node("ISLAND-00", "DIM_I_DNA_KEEL", "ISLAND-00 712-Node 3D DNA Central Nervous System", "DNA_CORE")
add_node("W-AET-01", "DIM_I_DNA_KEEL", "Aeternum Blue-Hologram Market DNA World", "MARKET_DNA")
add_node("ORBIT-01", "DIM_I_DNA_KEEL", "Space Shuttle OV-103 & Star-Cruisers Orbital Hangar", "ORBITAL")
add_node("ABYSS-01", "DIM_I_DNA_KEEL", "Deep-Ocean Submarine & Trident Palace", "ABYSS")
add_node("GP-01", "DIM_I_DNA_KEEL", "Three.js r187 31° Grand Prix Circuit", "GRAND_PRIX")
add_node("SEA-01", "DIM_I_DNA_KEEL", "Electric Sea-Cities Archipelago", "SEA_CITY")
add_node("GATE-00", "DIM_I_DNA_KEEL", "GATE-00 SUPREME 360° Incomplete-Sphere Living Globe-Coin", "LANDING_GATE")
add_node("KEEL-360", "DIM_I_DNA_KEEL", "360° Bottom Alien-Spaceship Matrix Keel", "KEEL")

for i in range(1, 30):
    add_node(f"W{i:02d}", "DIM_II_CANONICAL_29", f"Canonical World W{i:02d}", "CANONICAL_WORLD")
for i in range(1, 11):
    add_node(f"CITY-{i:02d}", "DIM_II_CANONICAL_29", f"Provadia Sovereign City #{i:02d}", "CITY")
for i in range(1, 31):
    add_node(f"IA-{i:02d}", "DIM_II_CANONICAL_29", f"Archipelago Sky-Island IA-{i:02d}", "SKY_ISLAND")
for i in range(1, 37):
    add_node(f"WA{i:02d}", "DIM_I_DNA_KEEL", f"Wonder WA{i:02d}", "WONDER")
add_node("WA-SHIELD", "DIM_I_DNA_KEEL", "Wonder #37 Sovereign Shield", "WONDER")
for r in realms:
    add_node(r["id"], "DIM_III_MULTIVERSE_39", r["title"], r["family"])
for hc in heritage_cities:
    add_node(hc["id"], "DIM_III_MULTIVERSE_39", f"Heritage City: {hc['name']}", "HERITAGE_CITY")

edges = []
for i in range(1, len(world_nodes)):
    edges.append({"from": "ISLAND-00", "to": world_nodes[i]["id"], "type": "autoSproutVein_DNA"})
    if i > 1:
        edges.append({"from": world_nodes[i - 1]["id"], "to": world_nodes[i]["id"], "type": "GOLDEN_BRIDGE"})

world_graph = {
    "version": "63.0.0",
    "title": "Universal 156+ World Connected Empire Graph",
    "counts": {
        "totalWorlds": len(world_nodes),
        "totalEdges": len(edges),
        "dimI": sum(1 for w in world_nodes if w["dimension"] == "DIM_I_DNA_KEEL"),
        "dimII": sum(1 for w in world_nodes if w["dimension"] == "DIM_II_CANONICAL_29"),
        "dimIII": sum(1 for w in world_nodes if w["dimension"] == "DIM_III_MULTIVERSE_39"),
    },
    "nodes": world_nodes,
    "edges": edges,
}
with open(os.path.join(COMM_DIR, "world_graph_156plus.json"), "w", encoding="utf-8") as f:
    json.dump(world_graph, f, indent=2, ensure_ascii=False)

print("LIVING_EARTH:", living_earth["counts"])
print("MULTIVERSE:", multiverse["counts"])
print("WORLD_GRAPH:", world_graph["counts"])
