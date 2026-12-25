// Lanterns of Larkfen v16.0 — 18 Story, Character, Puzzle, Exploration & Fishing Quests + Achievements
(function () {
  const QUESTS = {
    // ====== MAIN CHAPTER ONE ARC (5 ACTS) ======
    act1_arrival: {
      id: 'act1_arrival', type: 'main', act: 1, title: 'Act I: A Light in the Fog',
      giver: 'Mira', locationHint: 'Larkfen Village · Crossing Lantern & Wishing Well',
      desc: 'Your inherited brass lantern sputtered as you entered Larkfen. Speak with Mira by the Wishing Well and restore the failing Crossing Lantern north of the South Bridge.',
      rewardCoins: 30, rewardXp: 35,
      getStage(st) {
        if (st.worldFlags.crossingLanternLit) return 2;
        if ((st.npcs.mira?.talked || 0) > 0) return 1;
        return 0;
      },
      getStatus(st) {
        if (st.worldFlags.crossingLanternLit) return 'Crossing Lantern restored — Elias’s first memory awakened!';
        if ((st.npcs.mira?.talked || 0) > 0) return 'Inspect and relight the failing Crossing Lantern near the South Bridge in Larkfen Village.';
        return 'Speak with Mira beside the Wishing Well in Larkfen Village.';
      }
    },
    main_echoes: {
      id: 'main_echoes', type: 'main', act: 2, title: 'Lanterns of the Valley',
      giver: 'Mira', locationHint: 'All 4 Regions → Wishing Well',
      desc: 'Gather Memory-Echoes drifting across Larkfen Village, Starling Orchard, Whispering Woods, and Belfry Ridge, resolve Vesper’s claim, and awaken the central Wishing Well.',
      rewardCoins: 100, rewardXp: 80,
      getStatus(st) {
        if (st.worldFlags.wellAwakened) return 'Wishing Well awakened — Chapter One complete!';
        if (st.echoes.length >= 4 && st.worldFlags.vesperOutcome) {
          return st.echoes.length >= 8
            ? 'All 8 Echoes gathered & Vesper resolved! Awaken the Wishing Well in Larkfen Village.'
            : `${st.echoes.length}/8 Echoes gathered & Vesper resolved! You may awaken the Wishing Well now, or gather all 8 for the Complete Chronicle.`;
        }
        if (st.echoes.length >= 4 && !st.worldFlags.vesperOutcome) {
          return `${st.echoes.length}/8 Echoes gathered! Resolve Vesper’s claim on Belfry Ridge before awakening the Well.`;
        }
        return `Gather Memory-Echoes across the valley (${st.echoes.length}/8; at least 4 needed to awaken the Well).`;
      }
    },
    act3_woods_ruins: {
      id: 'act3_woods_ruins', type: 'main', act: 3, title: 'Act III: Whispers in the Woods',
      giver: 'Tessa', locationHint: 'Whispering Woods → Ancient Ruin Sanctuary → Sunken Memory Vault',
      desc: 'Enter the Ancient Ruin Sanctuary with the Mossy Star Seal, decode the Glass-Weaver Inscription, align the Starlight Prism, and commune with the Altar inside the Sunken Memory Vault.',
      rewardCoins: 65, rewardXp: 60,
      getStatus(st) {
        if (st.story?.decisions?.vaultInscription) return 'Communed with the Sunken Memory Vault — Elias’s trail revealed!';
        if (st.worldFlags.ruinVaultOpen) return 'Enter the newly unsealed Sunken Memory Vault and commune with the Promise Altar.';
        if (st.worldFlags.ruinInscriptionSolved) return 'Align the Starlight Prism Pedestal inside the Ancient Ruin Sanctuary.';
        if (st.discoveredRegions.includes('ruin_chamber')) return 'Decode the West Inscription Tablet inside the Ancient Ruin Sanctuary.';
        return 'Find the Mossy Star Seal in Whispering Woods and enter the Ancient Ruin Archway.';
      }
    },
    main_vesper: {
      id: 'main_vesper', type: 'main', act: 4, title: 'Act IV: The Collector’s Bargain',
      giver: 'Vesper', locationHint: 'Whispering Woods (Notes) → Belfry Ridge (Vesper)',
      desc: 'Investigate Vesper’s dropped field notes in Whispering Woods, then confront Vesper on Belfry Ridge. Resolve the dispute through Diplomacy, Compromise, Deception, or a Lantern Duel.',
      rewardCoins: 60, rewardXp: 65,
      getStatus(st) {
        if (st.worldFlags.vesperOutcome) return `Resolved with Vesper (${st.worldFlags.vesperOutcome}).`;
        if (st.worldFlags.vesperNotesFound) return 'You read Vesper’s Cindervale notes! Confront Vesper on Belfry Ridge.';
        return 'Find Vesper’s dropped field-case in Whispering Woods (optional advantage) or meet Vesper on Belfry Ridge.';
      }
    },
    act5_promise: {
      id: 'act5_promise', type: 'main', act: 5, title: 'Act V: The Forgotten Promise',
      giver: 'Mira', locationHint: 'Larkfen Village · Central Wishing Well',
      desc: 'With Vesper’s dispute settled and the valley’s Memory-Echoes singing in your brass lantern, return to the Wishing Well to uncover Elias’s Forgotten Promise.',
      rewardCoins: 90, rewardXp: 90,
      getStatus(st) {
        if (st.worldFlags.wellAwakened) return 'Elias’s Broken Compass recovered — Chapter Two awaits beyond the Fog-Sea!';
        return 'Step up to the central Wishing Well in Larkfen Village to awaken Larkfen’s light.';
      }
    },

    // ====== 6 DEEP PERSONAL CHARACTER QUEST CHAINS ======
    char_mira_hearth: {
      id: 'char_mira_hearth', type: 'character', act: 2, title: 'Mira: Embers of Hearthstone Hall',
      giver: 'Mira', locationHint: 'Larkfen Village → Hearthstone Hall',
      desc: 'Mira worries the village archives are dimming. Enter Hearthstone Hall, solve the Brass Sconce Sequence, and bring Mira the Copper Bell Token or Elias’s Unsent Postcard.',
      rewardCoins: 45, rewardXp: 40,
      getStatus(st) {
        if (st.worldFlags.hearthSconcesLit && st.worldFlags.villageMemoryUnlocked) return 'Hearthstone Hall’s sconces burn bright and Mira’s archive is restored!';
        if (st.worldFlags.hearthSconcesLit) return 'Sconces lit! Return to Mira in Larkfen Village with the Copper Bell Token or Elias’s Postcard.';
        return 'Enter Hearthstone Hall in northeast Larkfen Village and light the three brass sconces in order.';
      }
    },
    side_pip_cat: {
      id: 'side_pip_cat', type: 'character', act: 2, title: 'Pip: Whistle for Pippin',
      giver: 'Pip', locationHint: 'Whispering Woods → Larkfen Village (Pip)',
      desc: 'Pip’s favorite stray ginger cat, Pippin, only trusts the sound of a carved Cedar Whistle lost in Whispering Woods. Find it and bring it to Pip.',
      rewardCoins: 25, rewardXp: 30,
      getStatus(st) {
        return st.worldFlags.catAdopted ? 'Pippin is now your loyal companion!' : 'Find the Cedar Whistle chest in southeast Whispering Woods and show Pip.';
      }
    },
    char_pip_scouts: {
      id: 'char_pip_scouts', type: 'character', act: 2, title: 'Pip: The Junior Wayfinder’s Map',
      giver: 'Pip', locationHint: 'All 4 Exterior Regions → Larkfen Village (Pip)',
      desc: 'Pip dreams of charting the whole valley like Elias did. Explore all 4 exterior regions (Village, Orchard, Woods, Belfry) and open at least 4 keepsake chests, then report back to Pip.',
      rewardCoins: 40, rewardXp: 35,
      getStatus(st) {
        const regCount = ['village','orchard','woods','belfry'].filter(r => st.discoveredRegions.includes(r)).length;
        if (st.quests.completed.includes('char_pip_scouts')) return 'Pip drew his first complete Valley Atlas!';
        return `Explore regions (${regCount}/4) & open keepsake chests (${Math.min(st.chests.length, 4)}/4), then tell Pip.`;
      }
    },
    side_cider: {
      id: 'side_cider', type: 'character', act: 2, title: 'Bram: The Orchard Promise Ledger',
      giver: 'Bram', locationHint: 'Starling Orchard → Bram’s Cider Barn',
      desc: 'Find the Old Cider Recipe in Starling Orchard, inspect the boundary ledger inside Bram’s Cider Barn, and help Bram decide how to settle the Orchard Promise dispute.',
      rewardCoins: 40, rewardXp: 35,
      getStatus(st) {
        if (st.story?.decisions?.orchardLedger) return `Orchard Promise resolved (${st.story.decisions.orchardLedger}) & Spiced Cider unlocked!`;
        if (st.unlockedRecipes.includes('spiced_cider')) return 'Spiced Cider unlocked! Speak with Bram about the Orchard Boundary Ledger.';
        return 'Find the Old Cider Recipe on Windmill Terrace and speak with Bram in Starling Orchard.';
      }
    },
    char_bram_press: {
      id: 'char_bram_press', type: 'character', act: 2, title: 'Bram: Gears of the Heirloom Press',
      giver: 'Bram', locationHint: 'Bram’s Cider Barn · Center Press',
      desc: 'Bram’s grandmother’s Cider Press has a cracked drive-gear. Bring a Cider Press Gear (from Bram or crafted/gifted) into Bram’s Cider Barn to restore it permanently.',
      rewardCoins: 45, rewardXp: 35,
      getStatus(st) {
        return st.worldFlags.ciderPressFixed
          ? 'The Heirloom Cider Press is humming again — Bram’s shop stocks fresh cider!'
          : 'Speak with Bram to get the spare Cider Press Gear, then repair the press inside Bram’s Cider Barn.';
      }
    },
    side_ruin_seal: {
      id: 'side_ruin_seal', type: 'character', act: 3, title: 'Tessa: Sanctuary of the Glass-Weavers',
      giver: 'Tessa', locationHint: 'Whispering Woods · Mossy Ruin Archway',
      desc: 'Use the Mossy Star Seal to unlock and explore the Ancient Ruin Sanctuary in northeast Whispering Woods.',
      rewardCoins: 45, rewardXp: 40,
      getStatus(st) {
        return st.discoveredRegions.includes('ruin_chamber')
          ? 'Explored the Ancient Ruin Sanctuary!'
          : 'Find the Mossy Star Seal chest in Whispering Woods and enter the Ancient Ruin Archway.';
      }
    },
    char_tessa_moondew: {
      id: 'char_tessa_moondew', type: 'character', act: 3, title: 'Tessa: Moondew & Dampener Glass',
      giver: 'Tessa', locationHint: 'Whispering Woods (Lantern Pond) → Tessa',
      desc: 'Tessa suspects someone is dampening the valley’s lanterns. Gather a luminous Moondew Petal beside Lantern Pond and bring it to Tessa so she can brew a Counter-Dampener Draught.',
      rewardCoins: 50, rewardXp: 40,
      getStatus(st) {
        if (st.quests.completed.includes('char_tessa_moondew')) return 'Tessa brewed the Counter-Dampener Draught and shared her ruin key notes!';
        return 'Forage a Moondew Blossom near Lantern Pond in Whispering Woods and bring it to Tessa.';
      }
    },
    side_belfry_study: {
      id: 'side_belfry_study', type: 'character', act: 3, title: 'Finnegan: Keeper’s Star-Chart Study',
      giver: 'Old Finnegan', locationHint: 'Belfry Ridge · Chime-Stone → Lighthouse Study',
      desc: 'Solve the Chime-Stone riddle on Belfry Ridge, recover Finnegan’s spare Brass Lantern Key on the Upper East Terrace, and unlock the Belfry Lighthouse Study.',
      rewardCoins: 50, rewardXp: 45,
      getStatus(st) {
        return st.discoveredRegions.includes('lighthouse_room')
          ? 'Unlocked Finnegan’s Belfry Lantern Study!'
          : 'Inspect the Chime-Stone Marker on Belfry Ridge, grab the Brass Lantern Key on the upper east terrace, and enter the Lighthouse.';
      }
    },
    side_angler: {
      id: 'side_angler', type: 'character', act: 2, title: 'Finnegan: Waters of the Leviathan',
      giver: 'Old Finnegan', locationHint: 'All 4 Fishing Docks → Old Finnegan',
      desc: 'Prove your angler’s eye to Old Finnegan by logging at least 6 unique fish species across Larkfen’s four waterways—and hear his secret for hooking the Lantern Leviathan.',
      rewardCoins: 65, rewardXp: 50,
      getStatus(st) {
        const n = Object.keys(st.fishing?.records || {}).length;
        return n >= 6 ? `Logged ${n}/14 species — Finnegan salutes you!` : `Catch unique fish species across Larkfen (${n}/6).`;
      }
    },

    // ====== EXPLORATION, PUZZLE & MYSTERY SIDE QUESTS ======
    side_discoveries: {
      id: 'side_discoveries', type: 'hidden', act: 2, title: 'Letters of a Forgotten Valley',
      giver: 'Elias’s Letter', locationHint: '5 Interiors across Larkfen',
      desc: 'Recover all 5 hidden historical letters and field sketches tucked inside Hearthstone Hall, Bram’s Cider Barn, Tessa’s Cottage, Finnegan’s Lighthouse Study, and the Sunken Memory Vault.',
      rewardCoins: 80, rewardXp: 65,
      getStatus(st) {
        const n = (st.story?.discoveries || []).length;
        return n >= 5 ? 'All 5 historical discoveries archived in your Journal!' : `Hidden historical letters & sketches found (${n}/5).`;
      }
    },
    side_vesper_truth: {
      id: 'side_vesper_truth', type: 'hidden', act: 4, title: 'Echoes of Cindervale',
      giver: 'Vesper’s Field-Case', locationHint: 'Whispering Woods & Sunken Memory Vault',
      desc: 'Piece together why Vesper really came to Larkfen by inspecting their dropped Velvet Field-Case in Whispering Woods and the torn sketch inside the Sunken Memory Vault.',
      rewardCoins: 45, rewardXp: 45,
      getStatus(st) {
        const hasCase = !!st.worldFlags.vesperNotesFound;
        const hasSketch = (st.story?.discoveries || []).includes('disc_cindervale_sketch');
        if (hasCase && hasSketch) return 'You uncovered Cindervale’s tragedy — Vesper’s true motive is clear!';
        return `Clues found: Velvet Field-Case (${hasCase ? '✓' : '—'}), Vault Sketch (${hasSketch ? '✓' : '—'}).`;
      }
    },
    side_hearth_home: {
      id: 'side_hearth_home', type: 'side', act: 2, title: 'Warmth of Your Own Hearth',
      giver: 'Traveler’s Cottage', locationHint: 'Larkfen Village → Traveler’s Cottage',
      desc: 'Make Larkfen feel like home: rest in your Traveler’s Cottage, tend a crop in the indoor herb planters, and craft any recipe at your hearth.',
      rewardCoins: 30, rewardXp: 25,
      getStatus(st) {
        if (st.quests.completed.includes('side_hearth_home')) return 'Your cottage hearth is warm and thriving!';
        return 'Visit your Traveler’s Cottage in northwest Larkfen Village to craft at the hearth or tend your planters.';
      }
    },
    side_relic_hunter: {
      id: 'side_relic_hunter', type: 'side', act: 3, title: 'Relics of the Four Trails',
      giver: 'Village Notice Board', locationHint: 'All 4 Exterior Regions',
      desc: 'Track down all 8 keepsake chests hidden across Larkfen Village, Starling Orchard, Whispering Woods, and Belfry Ridge.',
      rewardCoins: 75, rewardXp: 60,
      getStatus(st) {
        const n = st.chests.length;
        return n >= 8 ? 'All 8 valley keepsake chests recovered!' : `Keepsake chests opened (${n}/8).`;
      }
    }
  };

  const NOTICE_BOARD = [
    {
      id: 'nb_sunberries', title: 'Sunberry Basket for Hearthstone Hall',
      requester: 'Mira', needItem: 'sunberry', needQty: 2, rewardCoins: 28,
      desc: 'Bring 2 fresh Sunberries for evening lantern tea.'
    },
    {
      id: 'nb_fish', title: 'Fresh Catch for Market Stew',
      requester: 'Pip', needCategory: 'fish', needQty: 2, rewardCoins: 35,
      desc: 'Deliver any 2 freshly caught fish to the village market.'
    },
    {
      id: 'nb_glowcaps', title: 'Luminous Caps for Salves',
      requester: 'Tessa', needItem: 'glowcap', needQty: 2, rewardCoins: 42,
      desc: 'Gather 2 Glowcap Mushrooms from Whispering Woods.'
    },
    {
      id: 'nb_lavender', title: 'Highland Lavender Bundle',
      requester: 'Bram', needItem: 'ridge_lavender', needQty: 2, rewardCoins: 48,
      desc: 'Collect 2 sprigs of Ridge Lavender from Belfry Ridge.'
    }
  ];

  const ACHIEVEMENTS = [
    { id: 'ach_crossing', title: 'First Ember Lit', icon: '🕯️', desc: 'Restore the failing Crossing Lantern in Act I.', check: st => !!st.worldFlags.crossingLanternLit },
    { id: 'ach_first_echo', title: 'First Spark', icon: '✦', desc: 'Collect your first Memory-Echo.', check: st => st.echoes.length >= 1 },
    { id: 'ach_all_echoes', title: 'Keeper of All Eight', icon: '🌟', desc: 'Collect all 8 valley Memory-Echoes.', check: st => st.echoes.length >= 8 },
    { id: 'ach_well', title: 'The Forgotten Promise', icon: '🏮', desc: 'Awaken the central Wishing Well and complete Chapter One.', check: st => !!st.worldFlags.wellAwakened },
    { id: 'ach_vault', title: 'Beneath the Prism', icon: '💎', desc: 'Unlock and enter the hidden Sunken Memory Vault.', check: st => st.discoveredRegions.includes('ruin_vault') },
    { id: 'ach_puzzles', title: 'Valley Sleuth', icon: '🧩', desc: 'Solve all 4 environmental puzzles.', check: st => st.story?.puzzles && Object.values(st.story.puzzles).every(Boolean) },
    { id: 'ach_letters', title: 'Archivist of Larkfen', icon: '📜', desc: 'Recover all 5 hidden historical letters & sketches.', check: st => (st.story?.discoveries || []).length >= 5 },
    { id: 'ach_first_fish', title: 'First Tug', icon: '🐟', desc: 'Reel in your first fish.', check: st => (st.fishing.totalCaught || 0) >= 1 },
    { id: 'ach_angler_6', title: 'Valley Angler', icon: '🎣', desc: 'Log 6 different fish species.', check: st => Object.keys(st.fishing.records || {}).length >= 6 },
    { id: 'ach_leviathan', title: 'Myth of Lantern Pond', icon: '🐉', desc: 'Catch the legendary Lantern Leviathan.', check: st => !!(st.fishing.records && st.fishing.records.lantern_leviathan) },
    { id: 'ach_all_chests', title: 'Relic Seeker', icon: '🧰', desc: 'Open all 8 hidden keepsake chests.', check: st => st.chests.length >= 8 },
    { id: 'ach_cat', title: 'Whiskered Companion', icon: '🐱', desc: 'Befriend Pippin with the Cedar Whistle.', check: st => !!st.worldFlags.catAdopted },
    { id: 'ach_vesper', title: 'Bridge Over Glass', icon: '🔮', desc: 'Resolve the story conflict with Vesper.', check: st => !!st.worldFlags.vesperOutcome },
    { id: 'ach_ruin', title: 'Whispering Threshold', icon: '🏛️', desc: 'Enter the Ancient Ruin Sanctuary.', check: st => st.discoveredRegions.includes('ruin_chamber') },
    { id: 'ach_study', title: 'Highland Star-Charts', icon: '🔭', desc: 'Unlock Finnegan’s Belfry Lantern Study.', check: st => st.discoveredRegions.includes('lighthouse_room') },
    { id: 'ach_explorer', title: 'Wayfinder of Larkfen', icon: '🗺️', desc: 'Discover all 4 exterior regions.', check: st => ['village','orchard','woods','belfry'].every(r => st.discoveredRegions.includes(r)) },
    { id: 'ach_crafter', title: 'Hearth & Kettle', icon: '🍲', desc: 'Reach Crafting Level 2.', check: st => (st.skills.crafting?.level || 1) >= 2 },
    { id: 'ach_coins', title: 'Prosperous Lantern', icon: '🪙', desc: 'Hold at least 150 coins.', check: st => st.coins >= 150 }
  ];

  window.LARKFEN_QUESTS = { QUESTS, NOTICE_BOARD, ACHIEVEMENTS };
})();
