# UNSTABLE — 100-Level Validation Results

**Generated from**: `godot_project/data/levels_100.json`
**Godot Runtime Verification**: `godot4 --headless --path godot_project --script res://tests/verify_unstable_suite.gd` — **PASSED (100 / 100 spawn-safe, 200 / 200 unique keys, 0 errors)**
**Physics Playability Solver**: `npx --yes tsx src/game/verifyAll100Levels.ts` — **PASSED (100 / 100 completable)**

## World Summary

| World | Title | Levels | Keys | Door Req | Wall Blades | Wall Tridents | Fake Doors | Dodging Doors | Collapsing/Falling | Crushers | Distinct Platform Widths | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| W01 | Violet Cavern | 10 | 20 (2/lvl) | 2 | 0 | 0 | 1 | 6 | 11 | 4 | 56 | PASS |
| W02 | Ochre Sinkholes | 10 | 20 (2/lvl) | 2 | 1 | 0 | 3 | 3 | 7 | 5 | 69 | PASS |
| W03 | Crimson Forge | 10 | 20 (2/lvl) | 2 | 2 | 0 | 3 | 3 | 7 | 5 | 70 | PASS |
| W04 | Abyssal Teal Vault | 10 | 20 (2/lvl) | 2 | 1 | 1 | 3 | 3 | 7 | 5 | 65 | PASS |
| W05 | Copper Liar’s Hall | 10 | 20 (2/lvl) | 2 | 2 | 1 | 3 | 3 | 7 | 5 | 68 | PASS |
| W06 | Emerald Sawworks | 10 | 20 (2/lvl) | 2 | 1 | 2 | 3 | 3 | 7 | 5 | 71 | PASS |
| W07 | Glacial Cobalt | 10 | 20 (2/lvl) | 2 | 2 | 1 | 3 | 3 | 7 | 5 | 70 | PASS |
| W08 | Neon Magenta Wall | 10 | 20 (2/lvl) | 2 | 1 | 2 | 3 | 3 | 7 | 5 | 69 | PASS |
| W09 | Steel Monolith | 10 | 20 (2/lvl) | 2 | 2 | 1 | 3 | 3 | 7 | 5 | 65 | PASS |
| W10 | The Royal Finale | 10 | 20 (2/lvl) | 2 | 1 | 2 | 3 | 3 | 7 | 5 | 73 | PASS |

## Per-Level Audit (Levels 1–100)

| Level | World | Code | Keys (Unique IDs) | Door Req | Hazards | Fake Doors | Godot 2s Safe | Physics Solver |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| level_001 | world_01 | 1-1 | 2 (`sw_01_top, sw_01_pit_right`) | 2 | FALLING_CEILING_SPIKE, POPUP_SPIKES, STATIC_SPIKES | 0 | PASS | PASS |
| level_002 | world_01 | 1-2 | 2 (`sw_02_shy, sw_02_upper`) | 2 | FALLING_CEILING_SPIKE, POPUP_SPIKES, SAW_GEAR | 0 | PASS | PASS |
| level_003 | world_01 | 1-3 | 2 (`sw_03_bridge, sw_03_sky`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, STATIC_SPIKES | 0 | PASS | PASS |
| level_004 | world_01 | 1-4 | 2 (`sw_04_lower, sw_04_key`) | 2 | POPUP_SPIKES, STATIC_SPIKES | 1 | PASS | PASS |
| level_005 | world_01 | 1-5 | 2 (`sw_05_main, sw_05_upper`) | 2 | CHASING_SAW_BLADE, CHASING_SPIKE_WALL | 0 | PASS | PASS |
| level_006 | world_01 | 1-6 | 2 (`sw_06_bot, sw_06_top`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, POPUP_SPIKES, STATIC_SPIKES | 0 | PASS | PASS |
| level_007 | world_01 | 1-7 | 2 (`sw_07_left, sw_07_right`) | 2 | FALLING_CEILING_SPIKE, POPUP_SPIKES, SAW_GEAR | 0 | PASS | PASS |
| level_008 | world_01 | 1-8 | 2 (`sw_08_bot, sw_08_top`) | 2 | SAW_GEAR | 0 | PASS | PASS |
| level_009 | world_01 | 1-9 | 2 (`sw_09_bot, sw_09_top`) | 2 | CHASING_SPIKE_WALL, FALLING_CEILING_SPIKE | 0 | PASS | PASS |
| level_010 | world_01 | 1-10 | 2 (`sw_10_bot, sw_10_sky`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, STATIC_SPIKES | 0 | PASS | PASS |
| level_011 | world_02 | 2-1 | 2 (`level_011_sw_right, level_011_sw_stair`) | 2 | POPUP_SPIKES, WALL_BLADE_EMERGE | 0 | PASS | PASS |
| level_012 | world_02 | 2-2 | 2 (`level_012_sw_isl, level_012_sw_sky`) | 2 | SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_013 | world_02 | 2-3 | 2 (`level_013_key_bot, level_013_sw_top_l`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, POPUP_SPIKES | 0 | PASS | PASS |
| level_014 | world_02 | 2-4 | 2 (`level_014_sw_gm_1, level_014_sw_gm_3`) | 2 | CHASING_SAW_BLADE, POPUP_SPIKES | 1 | PASS | PASS |
| level_015 | world_02 | 2-5 | 2 (`level_015_sw_1, level_015_sw_2`) | 2 | FALLING_CEILING_SPIKE, POPUP_SPIKES, STATIC_SPIKES | 0 | PASS | PASS |
| level_016 | world_02 | 2-6 | 2 (`level_016_sw_sky, level_016_sw_low`) | 2 | CHASING_SAW_BLADE, STATIC_SPIKES | 0 | PASS | PASS |
| level_017 | world_02 | 2-7 | 2 (`level_017_sw_t2, level_017_sw_t3`) | 2 | POPUP_SPIKES, SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_018 | world_02 | 2-8 | 2 (`level_018_sw_left, level_018_sw_right`) | 2 | POPUP_SPIKES, SAW_GEAR | 0 | PASS | PASS |
| level_019 | world_02 | 2-9 | 2 (`level_019_sw_bot, level_019_sw_top`) | 2 | CHASING_SAW_BLADE, POPUP_SPIKES, SAW_GEAR | 2 | PASS | PASS |
| level_020 | world_02 | 2-10 | 2 (`level_020_sw_rev_1, level_020_sw_rev_2`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, STATIC_SPIKES | 0 | PASS | PASS |
| level_021 | world_03 | 3-1 | 2 (`level_021_sw_gm_1, level_021_sw_gm_3`) | 2 | CHASING_SPIKE_WALL, POPUP_SPIKES | 1 | PASS | PASS |
| level_022 | world_03 | 3-2 | 2 (`level_022_sw_1, level_022_sw_2`) | 2 | FALLING_CEILING_SPIKE, POPUP_SPIKES, SAW_GEAR | 0 | PASS | PASS |
| level_023 | world_03 | 3-3 | 2 (`level_023_sw_sky, level_023_sw_low`) | 2 | STATIC_SPIKES, WALL_BLADE_EMERGE | 0 | PASS | PASS |
| level_024 | world_03 | 3-4 | 2 (`level_024_sw_t2, level_024_sw_t3`) | 2 | POPUP_SPIKES, SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_025 | world_03 | 3-5 | 2 (`level_025_sw_left, level_025_sw_right`) | 2 | POPUP_SPIKES | 0 | PASS | PASS |
| level_026 | world_03 | 3-6 | 2 (`level_026_sw_bot, level_026_sw_top`) | 2 | POPUP_SPIKES, SAW_GEAR, WALL_BLADE_EMERGE | 2 | PASS | PASS |
| level_027 | world_03 | 3-7 | 2 (`level_027_sw_rev_1, level_027_sw_rev_2`) | 2 | CHASING_SPIKE_WALL, FALLING_CEILING_SPIKE, STATIC_SPIKES | 0 | PASS | PASS |
| level_028 | world_03 | 3-8 | 2 (`level_028_sw_right, level_028_sw_stair`) | 2 | CHASING_SAW_BLADE, POPUP_SPIKES | 0 | PASS | PASS |
| level_029 | world_03 | 3-9 | 2 (`level_029_sw_isl, level_029_sw_sky`) | 2 | SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_030 | world_03 | 3-10 | 2 (`level_030_key_bot, level_030_sw_top_l`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, POPUP_SPIKES | 0 | PASS | PASS |
| level_031 | world_04 | 4-1 | 2 (`level_031_sw_t2, level_031_sw_t3`) | 2 | POPUP_SPIKES, SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_032 | world_04 | 4-2 | 2 (`level_032_sw_left, level_032_sw_right`) | 2 | POPUP_SPIKES, SAW_GEAR | 0 | PASS | PASS |
| level_033 | world_04 | 4-3 | 2 (`level_033_sw_bot, level_033_sw_top`) | 2 | CHASING_SAW_BLADE, POPUP_SPIKES, SAW_GEAR | 2 | PASS | PASS |
| level_034 | world_04 | 4-4 | 2 (`level_034_sw_rev_1, level_034_sw_rev_2`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, STATIC_SPIKES | 0 | PASS | PASS |
| level_035 | world_04 | 4-5 | 2 (`level_035_sw_right, level_035_sw_stair`) | 2 | POPUP_SPIKES, WALL_BLADE_EMERGE | 0 | PASS | PASS |
| level_036 | world_04 | 4-6 | 2 (`level_036_sw_isl, level_036_sw_sky`) | 2 | SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_037 | world_04 | 4-7 | 2 (`level_037_key_bot, level_037_sw_top_l`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, POPUP_SPIKES, WALL_TRIDENT | 0 | PASS | PASS |
| level_038 | world_04 | 4-8 | 2 (`level_038_sw_gm_1, level_038_sw_gm_3`) | 2 | CHASING_SAW_BLADE, POPUP_SPIKES | 1 | PASS | PASS |
| level_039 | world_04 | 4-9 | 2 (`level_039_sw_1, level_039_sw_2`) | 2 | FALLING_CEILING_SPIKE, POPUP_SPIKES, STATIC_SPIKES | 0 | PASS | PASS |
| level_040 | world_04 | 4-10 | 2 (`level_040_sw_sky, level_040_sw_low`) | 2 | CHASING_SAW_BLADE, STATIC_SPIKES | 0 | PASS | PASS |
| level_041 | world_05 | 5-1 | 2 (`level_041_sw_rev_1, level_041_sw_rev_2`) | 2 | CHASING_SPIKE_WALL, FALLING_CEILING_SPIKE, STATIC_SPIKES | 0 | PASS | PASS |
| level_042 | world_05 | 5-2 | 2 (`level_042_sw_right, level_042_sw_stair`) | 2 | CHASING_SAW_BLADE, POPUP_SPIKES, WALL_TRIDENT | 0 | PASS | PASS |
| level_043 | world_05 | 5-3 | 2 (`level_043_sw_isl, level_043_sw_sky`) | 2 | SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_044 | world_05 | 5-4 | 2 (`level_044_key_bot, level_044_sw_top_l`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, POPUP_SPIKES | 0 | PASS | PASS |
| level_045 | world_05 | 5-5 | 2 (`level_045_sw_gm_1, level_045_sw_gm_3`) | 2 | CHASING_SPIKE_WALL, POPUP_SPIKES | 1 | PASS | PASS |
| level_046 | world_05 | 5-6 | 2 (`level_046_sw_1, level_046_sw_2`) | 2 | FALLING_CEILING_SPIKE, POPUP_SPIKES, SAW_GEAR | 0 | PASS | PASS |
| level_047 | world_05 | 5-7 | 2 (`level_047_sw_sky, level_047_sw_low`) | 2 | STATIC_SPIKES, WALL_BLADE_EMERGE | 0 | PASS | PASS |
| level_048 | world_05 | 5-8 | 2 (`level_048_sw_t2, level_048_sw_t3`) | 2 | POPUP_SPIKES, SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_049 | world_05 | 5-9 | 2 (`level_049_sw_left, level_049_sw_right`) | 2 | POPUP_SPIKES | 0 | PASS | PASS |
| level_050 | world_05 | 5-10 | 2 (`level_050_sw_bot, level_050_sw_top`) | 2 | POPUP_SPIKES, SAW_GEAR, WALL_BLADE_EMERGE | 2 | PASS | PASS |
| level_051 | world_06 | 6-1 | 2 (`level_051_key_bot, level_051_sw_top_l`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, POPUP_SPIKES, WALL_TRIDENT | 0 | PASS | PASS |
| level_052 | world_06 | 6-2 | 2 (`level_052_sw_gm_1, level_052_sw_gm_3`) | 2 | CHASING_SAW_BLADE, POPUP_SPIKES | 1 | PASS | PASS |
| level_053 | world_06 | 6-3 | 2 (`level_053_sw_1, level_053_sw_2`) | 2 | FALLING_CEILING_SPIKE, POPUP_SPIKES, STATIC_SPIKES | 0 | PASS | PASS |
| level_054 | world_06 | 6-4 | 2 (`level_054_sw_sky, level_054_sw_low`) | 2 | CHASING_SAW_BLADE, STATIC_SPIKES | 0 | PASS | PASS |
| level_055 | world_06 | 6-5 | 2 (`level_055_sw_t2, level_055_sw_t3`) | 2 | POPUP_SPIKES, SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_056 | world_06 | 6-6 | 2 (`level_056_sw_left, level_056_sw_right`) | 2 | POPUP_SPIKES, SAW_GEAR, WALL_TRIDENT | 0 | PASS | PASS |
| level_057 | world_06 | 6-7 | 2 (`level_057_sw_bot, level_057_sw_top`) | 2 | CHASING_SAW_BLADE, POPUP_SPIKES, SAW_GEAR | 2 | PASS | PASS |
| level_058 | world_06 | 6-8 | 2 (`level_058_sw_rev_1, level_058_sw_rev_2`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, STATIC_SPIKES | 0 | PASS | PASS |
| level_059 | world_06 | 6-9 | 2 (`level_059_sw_right, level_059_sw_stair`) | 2 | POPUP_SPIKES, WALL_BLADE_EMERGE | 0 | PASS | PASS |
| level_060 | world_06 | 6-10 | 2 (`level_060_sw_isl, level_060_sw_sky`) | 2 | SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_061 | world_07 | 7-1 | 2 (`level_061_sw_sky, level_061_sw_low`) | 2 | STATIC_SPIKES, WALL_BLADE_EMERGE | 0 | PASS | PASS |
| level_062 | world_07 | 7-2 | 2 (`level_062_sw_t2, level_062_sw_t3`) | 2 | POPUP_SPIKES, SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_063 | world_07 | 7-3 | 2 (`level_063_sw_left, level_063_sw_right`) | 2 | POPUP_SPIKES | 0 | PASS | PASS |
| level_064 | world_07 | 7-4 | 2 (`level_064_sw_bot, level_064_sw_top`) | 2 | POPUP_SPIKES, SAW_GEAR, WALL_BLADE_EMERGE | 2 | PASS | PASS |
| level_065 | world_07 | 7-5 | 2 (`level_065_sw_rev_1, level_065_sw_rev_2`) | 2 | CHASING_SPIKE_WALL, FALLING_CEILING_SPIKE, STATIC_SPIKES | 0 | PASS | PASS |
| level_066 | world_07 | 7-6 | 2 (`level_066_sw_right, level_066_sw_stair`) | 2 | CHASING_SAW_BLADE, POPUP_SPIKES, WALL_TRIDENT | 0 | PASS | PASS |
| level_067 | world_07 | 7-7 | 2 (`level_067_sw_isl, level_067_sw_sky`) | 2 | SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_068 | world_07 | 7-8 | 2 (`level_068_key_bot, level_068_sw_top_l`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, POPUP_SPIKES | 0 | PASS | PASS |
| level_069 | world_07 | 7-9 | 2 (`level_069_sw_gm_1, level_069_sw_gm_3`) | 2 | CHASING_SAW_BLADE, CHASING_SPIKE_WALL, POPUP_SPIKES | 1 | PASS | PASS |
| level_070 | world_07 | 7-10 | 2 (`level_070_sw_1, level_070_sw_2`) | 2 | FALLING_CEILING_SPIKE, POPUP_SPIKES, SAW_GEAR | 0 | PASS | PASS |
| level_071 | world_08 | 8-1 | 2 (`level_071_sw_bot, level_071_sw_top`) | 2 | CHASING_SAW_BLADE, POPUP_SPIKES, SAW_GEAR | 2 | PASS | PASS |
| level_072 | world_08 | 8-2 | 2 (`level_072_sw_rev_1, level_072_sw_rev_2`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, STATIC_SPIKES | 0 | PASS | PASS |
| level_073 | world_08 | 8-3 | 2 (`level_073_sw_right, level_073_sw_stair`) | 2 | POPUP_SPIKES, WALL_BLADE_EMERGE | 0 | PASS | PASS |
| level_074 | world_08 | 8-4 | 2 (`level_074_sw_isl, level_074_sw_sky`) | 2 | SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_075 | world_08 | 8-5 | 2 (`level_075_key_bot, level_075_sw_top_l`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, POPUP_SPIKES, WALL_TRIDENT | 0 | PASS | PASS |
| level_076 | world_08 | 8-6 | 2 (`level_076_sw_gm_1, level_076_sw_gm_3`) | 2 | CHASING_SAW_BLADE, POPUP_SPIKES | 1 | PASS | PASS |
| level_077 | world_08 | 8-7 | 2 (`level_077_sw_1, level_077_sw_2`) | 2 | FALLING_CEILING_SPIKE, POPUP_SPIKES, STATIC_SPIKES | 0 | PASS | PASS |
| level_078 | world_08 | 8-8 | 2 (`level_078_sw_sky, level_078_sw_low`) | 2 | CHASING_SAW_BLADE, STATIC_SPIKES | 0 | PASS | PASS |
| level_079 | world_08 | 8-9 | 2 (`level_079_sw_t2, level_079_sw_t3`) | 2 | POPUP_SPIKES, SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_080 | world_08 | 8-10 | 2 (`level_080_sw_left, level_080_sw_right`) | 2 | POPUP_SPIKES, SAW_GEAR, WALL_TRIDENT | 0 | PASS | PASS |
| level_081 | world_09 | 9-1 | 2 (`level_081_sw_isl, level_081_sw_sky`) | 2 | SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_082 | world_09 | 9-2 | 2 (`level_082_key_bot, level_082_sw_top_l`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, POPUP_SPIKES | 0 | PASS | PASS |
| level_083 | world_09 | 9-3 | 2 (`level_083_sw_gm_1, level_083_sw_gm_3`) | 2 | CHASING_SAW_BLADE, CHASING_SPIKE_WALL, POPUP_SPIKES | 1 | PASS | PASS |
| level_084 | world_09 | 9-4 | 2 (`level_084_sw_1, level_084_sw_2`) | 2 | FALLING_CEILING_SPIKE, POPUP_SPIKES, SAW_GEAR | 0 | PASS | PASS |
| level_085 | world_09 | 9-5 | 2 (`level_085_sw_sky, level_085_sw_low`) | 2 | STATIC_SPIKES, WALL_BLADE_EMERGE | 0 | PASS | PASS |
| level_086 | world_09 | 9-6 | 2 (`level_086_sw_t2, level_086_sw_t3`) | 2 | POPUP_SPIKES, SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_087 | world_09 | 9-7 | 2 (`level_087_sw_left, level_087_sw_right`) | 2 | POPUP_SPIKES | 0 | PASS | PASS |
| level_088 | world_09 | 9-8 | 2 (`level_088_sw_bot, level_088_sw_top`) | 2 | POPUP_SPIKES, SAW_GEAR, WALL_BLADE_EMERGE | 2 | PASS | PASS |
| level_089 | world_09 | 9-9 | 2 (`level_089_sw_rev_1, level_089_sw_rev_2`) | 2 | CHASING_SPIKE_WALL, FALLING_CEILING_SPIKE, STATIC_SPIKES | 0 | PASS | PASS |
| level_090 | world_09 | 9-10 | 2 (`level_090_sw_right, level_090_sw_stair`) | 2 | CHASING_SAW_BLADE, POPUP_SPIKES, WALL_TRIDENT | 0 | PASS | PASS |
| level_091 | world_10 | 10-1 | 2 (`level_091_sw_1, level_091_sw_2`) | 2 | FALLING_CEILING_SPIKE, POPUP_SPIKES, STATIC_SPIKES | 0 | PASS | PASS |
| level_092 | world_10 | 10-2 | 2 (`level_092_sw_sky, level_092_sw_low`) | 2 | CHASING_SAW_BLADE, STATIC_SPIKES | 0 | PASS | PASS |
| level_093 | world_10 | 10-3 | 2 (`level_093_sw_t2, level_093_sw_t3`) | 2 | POPUP_SPIKES, SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_094 | world_10 | 10-4 | 2 (`level_094_sw_left, level_094_sw_right`) | 2 | POPUP_SPIKES, SAW_GEAR, WALL_TRIDENT | 0 | PASS | PASS |
| level_095 | world_10 | 10-5 | 2 (`level_095_sw_bot, level_095_sw_top`) | 2 | CHASING_SAW_BLADE, POPUP_SPIKES, SAW_GEAR | 2 | PASS | PASS |
| level_096 | world_10 | 10-6 | 2 (`level_096_sw_rev_1, level_096_sw_rev_2`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, STATIC_SPIKES | 0 | PASS | PASS |
| level_097 | world_10 | 10-7 | 2 (`level_097_sw_right, level_097_sw_stair`) | 2 | POPUP_SPIKES, WALL_BLADE_EMERGE | 0 | PASS | PASS |
| level_098 | world_10 | 10-8 | 2 (`level_098_sw_isl, level_098_sw_sky`) | 2 | SAW_GEAR, STATIC_SPIKES | 0 | PASS | PASS |
| level_099 | world_10 | 10-9 | 2 (`level_099_key_bot, level_099_sw_top_l`) | 2 | CHASING_SAW_BLADE, FALLING_CEILING_SPIKE, POPUP_SPIKES, WALL_TRIDENT | 0 | PASS | PASS |
| level_100 | world_10 | 10-10 | 2 (`level_100_sw_gm_1, level_100_sw_gm_3`) | 2 | CHASING_SAW_BLADE, POPUP_SPIKES | 1 | PASS | PASS |
