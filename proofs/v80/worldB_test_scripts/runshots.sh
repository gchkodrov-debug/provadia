#!/bin/bash
# runs the 7 World B screenshots in the real /v77-hypercity/ world (2 concurrent)
D=/root/provadia-forge/proofs/v80/screens
S=shots/real; mkdir -p $S
run(){ timeout 600 provadia-headless-lock timeout 60 node realshot.mjs "$D/$1" "$2" 1920 1080 600 > "$S/$1.json" 2>&1; }
run v80_04_drivable_luxury_car_and_gp01_glb_racecars_exterior_1920x1080.png "window.__v80Apis.transit.shot('v80_04'); return window.__v80Apis.transit.state()"
run v80_05_panoramic_city_shuttle_bus_exterior_and_walkin_aisle_1920x1080.png "window.__v80Apis.transit.shot('v80_05'); return window.__v80Apis.transit.state()"

run v80_06_maglev_420kmh_glass_viaduct_and_firstclass_cabin_1920x1080.png "window.__v80Apis.transit.shot('v80_06'); return window.__v80Apis.transit.state()"
run v80_07_starport_passenger_space_shuttle_exterior_and_cockpit_1920x1080.png "await window.__v80Apis.orbital.shot('v80_07'); return window.__v80Apis.orbital.telemetry()"

run v80_08_orbital_space_station_city_colossal_exterior_in_orbit_1920x1080.png "await window.__v80Apis.orbital.shot('v80_08'); await new Promise(r=>setTimeout(r,1500)); return window.__v80Apis.orbital.flightState()"
run v80_09_orbital_space_station_observation_promenade_and_atrium_1920x1080.png "await window.__v80Apis.orbital.shot('v80_09'); await new Promise(r=>setTimeout(r,1500)); return 1"

run v80_10_orbital_space_station_furnished_living_quarters_and_2rail_deed_1920x1080.png "const r = await window.__v80Apis.orbital.shot('v80_10'); await new Promise(r=>setTimeout(r,1500)); return r"

timeout 600 provadia-headless-lock timeout 60 node realshot.mjs "$D/v80_worldB_spawn_vista_check_1920x1080.png" "window.__v79SnapCameraBehindPlayer(); await window.__v79WarmupFrames(2); return window.__v80Apis.transit.spawnCheck()" 1920 1080 300 > "$S/v80_worldB_spawn_vista_check_1920x1080.png.json" 2>&1
timeout 600 provadia-headless-lock timeout 60 node realshot.mjs "$D/v80_worldB_mobile_maglev_cabin_390x844.png" "window.__v80Apis.transit.shot('v80_06_cabin'); return window.__v80Apis.transit.state()" 390 844 600 > "$S/v80_worldB_mobile_maglev_cabin_390x844.png.json" 2>&1
timeout 600 provadia-headless-lock timeout 60 node realshot.mjs "$D/v80_worldB_mobile_orbital_apartment_deed_390x844.png" "const r = await window.__v80Apis.orbital.shot('v80_10'); return r" 390 844 600 > "$S/v80_worldB_mobile_orbital_apartment_deed_390x844.png.json" 2>&1
