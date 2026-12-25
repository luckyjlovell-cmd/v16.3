// Lanterns of Larkfen v16.0 — 6 Deep Principal Characters, Multi-Stage Arcs, 3 Major Decisions, 4 Vesper Resolutions & Daily Schedules
(function () {
  const NPCS = [
    {
      id: 'mira', name: 'Mira', role: 'Lantern-Keeper & Valley Archivist', region: 'village', sprite: 'mira',
      portraitColor: '#e8b65c', portraitIcon: '🏮',
      favorites: ['sunberry', 'honey_cake', 'river_pearl', 'copper_bell_token'],
      bio: 'Keeper of Larkfen’s Wishing Well and old friend of Elias. She carries the quiet worry that the valley is forgetting why its lanterns were first lit.',
      route: [[560, 444], [560, 306], [786, 306], [786, 444]],
      schedule: {
        morning:   { region: 'village', label: 'Tending the Wishing Well plaza' },
        afternoon: { region: 'village', label: 'Sorting archive notes near Hearthstone Hall' },
        evening:   { region: 'village', label: 'Lighting the central bridge lanterns' },
        rain:      { region: 'village', label: 'Sheltering near Hearthstone Hall eaves' }
      },
      speed: 24,
      getDialogue(api) {
        const st = api.state;
        const ec = st.echoes.length;
        const hasBell = api.hasItem('copper_bell_token');
        const hasPostcard = (st.story?.discoveries || []).includes('disc_elias_postcard');

        // Act V Post-Awakening Finale Dialogue
        if (st.worldFlags.wellAwakened) {
          const vesperNote = st.worldFlags.vesperOutcome === 'diplomatic'
            ? 'Vesper was actually in Hearthstone Hall this morning, sketching the Charter with steady hands. You gave them something better than a jar.'
            : st.worldFlags.vesperOutcome === 'compromise'
            ? 'Our shared archive with Vesper is already filling up. The high city gets the truth, and Larkfen keeps its living warmth.'
            : st.worldFlags.vesperOutcome === 'deceptive'
            ? 'Vesper left in a hurry with a decanted decoy—clever work, though I hope one day they learn they didn’t have to fear the dark alone.'
            : 'Word of your Lantern Duel on Belfry Ridge already reached the market! Nobody has outshone a city prism since Elias’s day.';
          return {
            mood: 'Radiant',
            greeting: `Look at the well-water, ${st.player.name}! Every cottage roof from the brook to the belfry is glowing gold. Elias’s broken compass is pointing north-east—straight across the Fog-Sea toward Cindervale.`,
            choices: [
              {
                label: '[Compassion] “Are you alright, Mira? You kept this valley’s light alone for seven years.”',
                axis: 'compassion', delta: 2, heart: 1,
                reply: 'More than alright. When I saw Elias’s brass lantern in your hand on that foggy morning, I knew the promise hadn’t been forgotten after all.'
              },
              {
                label: '[Wit] Ask how the villagers and Vesper are taking the awakened Well.',
                axis: 'wit', delta: 1,
                reply: vesperNote
              },
              {
                label: '[Courage] “When the Fog-Sea clears, I’m following Elias’s compass to Cindervale.”',
                axis: 'courage', delta: 2,
                reply: 'I had a feeling you’d say that. Until Chapter Two calls you across the water, Larkfen is your home—explore every interior, finish your fishing log, and rest whenever you need.'
              },
              { label: 'Give a gift from my satchel.', action: 'gift' },
              { label: 'See you around the plaza, Mira.', action: 'close' }
            ]
          };
        }

        // Act I Opening Greeting (before Crossing Lantern is restored)
        if (!st.worldFlags.crossingLanternLit) {
          return {
            mood: 'Startled',
            greeting: `Wait—hold up your lantern, traveler! That dented brass filigree… that’s Elias’s wayfinder lamp. I’m Mira, keeper of Larkfen’s Well. Welcome, ${st.player.name}. Just before you arrived, our South Crossing Lantern sputtered out in the mist. Would you inspect it with Elias’s lamp?`,
            choices: [
              {
                label: '[Honesty] “I came because of a salt-stained letter from Elias. What happened to him?”',
                axis: 'honesty', delta: 1, heart: 1,
                reply: 'Elias was our last wandering Lantern-Keeper. Seven springs ago he sailed across the Fog-Sea to learn why neighboring Cindervale went dark—and left word to watch for whoever carried his spare lamp. Relight the Crossing Lantern just south of here first; the glass remembers more than I can explain.'
              },
              {
                label: '[Courage] “Point me to the failing lantern—I’ll get it burning right away.”',
                axis: 'courage', delta: 1,
                reply: 'That’s the spirit! It’s just north of the South Wooden Bridge, a few paces down the cobblestones. Bring Elias’s brass lantern close to it and see if it answers.'
              },
              {
                label: '[Pragmatism] “Why are the valley’s lanterns failing all at once?”',
                axis: 'pragmatism', delta: 1,
                reply: 'Good question—and it’s not just damp weather. Eight Memory-Echoes have drifted loose across the valley, and strange violet frost has been clinging to the glass. Relight the Crossing Lantern first, then let’s talk inside Hearthstone Hall too.'
              },
              { label: 'I’ll inspect the Crossing Lantern now.', action: 'close' }
            ]
          };
        }

        const choices = [];
        if ((hasBell || hasPostcard) && !st.worldFlags.villageMemoryUnlocked) {
          choices.push({
            label: hasPostcard
              ? '📜 [Honesty] Show Mira Elias’s Unsent Postcard from Hearthstone Hall'
              : '🔔 [Honesty] Show Mira the Copper Bell Token',
            axis: 'honesty', delta: 2, heart: 2,
            onSelect: () => {
              st.worldFlags.villageMemoryUnlocked = true;
              api.addCoins(30);
              api.addXp('diplomacy', 25);
              if (st.worldFlags.hearthSconcesLit) api.completeQuest('char_mira_hearth');
              api.toast('🔔 Mira’s archive memory unlocked! +30 coins');
            },
            reply: hasPostcard
              ? 'Elias wrote this the night before he boarded Finnegan’s skiff… “Tell whoever carries my lamp not to let fear lock Larkfen’s glass.” Thank you for trusting me with this. I’ll never forget it.'
              : 'By the founders—the original Copper Bell Token! When it rings beside the well, you can almost hear the first bridge-builders singing. Keep it close; I’ve recorded the Old Village Memory in your journal.'
          });
        }
        if (!st.worldFlags.hearthSconcesLit) {
          choices.push({
            label: '[Wit] Ask about Hearthstone Hall & the valley archives.',
            axis: 'wit', delta: 1,
            onSelect: () => api.startQuest('char_mira_hearth'),
            reply: 'Hearthstone Hall is open right across the northeast square! The three brass sconces above the fireplace have gone cold—if you read the Founders’ Almanac inside and light them in order, Elias’s hidden compartment should open.'
          });
        }
        if (st.story?.decisions?.orchardLedger) {
          choices.push({
            label: '[Diplomacy] Tell Mira how Bram’s Orchard Promise dispute turned out.',
            axis: 'diplomacy', delta: 1,
            reply: st.story.decisions.orchardLedger === 'charter'
              ? 'Publishing the full shared charter was brave—Bram’s cider stand is busier than ever, and folks stopped whispering about boundaries.'
              : st.story.decisions.orchardLedger === 'family'
              ? 'Honoring Bram’s family ledger kept peace on the terraces. Sometimes dignity matters as much as ink.'
              : 'Keeping the old dispute quiet spared both sides embarrassment—just make sure the truth doesn’t sour like forgotten cider.'
          });
        }
        choices.push(
          {
            label: ec >= 4 && st.worldFlags.vesperOutcome
              ? '[Courage] “We’re ready! Let’s awaken the Wishing Well!”'
              : `Ask about the Memory-Echoes (${ec}/8) & Vesper.`,
            axis: 'courage', delta: 1,
            reply: ec >= 4 && st.worldFlags.vesperOutcome
              ? (ec >= 8
                ? 'All eight Echoes are singing and Vesper’s claim is settled! Step up to the Wishing Well beside me to awaken Larkfen’s full chronicle!'
                : `You have ${ec} Echoes and Vesper’s dispute is settled—enough to awaken the Wishing Well now, or gather all 8 first for the Complete Chronicle!`)
              : 'Two Echoes drift in each region: Village, Orchard, Woods, and Belfry. Once you gather at least 4 Echoes and settle matters with Vesper on Belfry Ridge, the Wishing Well will answer Elias’s lantern.'
          },
          { label: 'Give a gift from my satchel.', action: 'gift' },
          { label: 'I’ll keep exploring.', action: 'close' }
        );
        return {
          mood: ec >= 4 ? 'Hopeful' : 'Warm',
          greeting: `That Crossing Lantern is burning steadier than it has in months, ${st.player.name}! You’ve gathered ${ec} of 8 Memory-Echoes so far.`,
          choices
        };
      }
    },

    {
      id: 'pip', name: 'Pip', role: 'Young Scout & Market Runner', region: 'village', sprite: 'npc_pip',
      portraitColor: '#76b56e', portraitIcon: '🧭',
      favorites: ['honeycrisp', 'grilled_trout', 'cedar_whistle', 'clover_blossom'],
      bio: 'Quick-footed village scout who secretly idolized Elias and maps every hollow tree, chest rumor, and stray cat in the valley.',
      route: [[418, 676], [516, 696], [434, 696]],
      schedule: {
        morning:   { region: 'village', label: 'Running errands by the Market Stall' },
        afternoon: { region: 'village', label: 'Scouting the South Bridge path' },
        evening:   { region: 'village', label: 'Counting fireflies near the brook' },
        rain:      { region: 'village', label: 'Hiding under the Market Stall awning' }
      },
      speed: 27,
      getDialogue(api) {
        const st = api.state;
        const hasWhistle = api.hasItem('cedar_whistle');
        const regCount = ['village','orchard','woods','belfry'].filter(r => st.discoveredRegions.includes(r)).length;
        const choices = [];
        if (hasWhistle && !st.worldFlags.catAdopted) {
          choices.push({
            label: '🪈 [Compassion] Show Pip the Cedar Whistle for Pippin the cat',
            axis: 'compassion', delta: 2, heart: 2,
            onSelect: () => {
              st.worldFlags.catAdopted = true;
              st.worldFlags.catFollowing = true;
              api.completeQuest('side_pip_cat');
              api.startQuest('char_pip_scouts');
              api.toast('🐱 Pippin the cat now follows you on adventures!');
            },
            reply: 'Whoa, the Cedar Whistle! Give it a gentle blow—look, Pippin’s ears perked right up! He’ll follow you all over the valley now, and he’s great luck for spotting hidden trails!'
          });
        }
        if (!st.quests.completed.includes('char_pip_scouts') && regCount >= 4 && st.chests.length >= 4) {
          choices.push({
            label: '🗺️ [Generosity] Share your valley trail notes for Pip’s Junior Wayfinder Atlas',
            axis: 'generosity', delta: 2, heart: 2,
            onSelect: () => {
              api.completeQuest('char_pip_scouts');
              api.addItem('lantern_charm', 1);
              api.toast('🗺️ Pip finished his Valley Atlas! Received Lantern Charm!');
            },
            reply: 'You really charted all four regions AND found half the hidden chests?! Here—take this Lantern Charm I braided from market brass. One day I’m gonna be a real Wayfinder just like you and Elias!'
          });
        }
        choices.push(
          {
            label: '[Wit] “Did you see anyone strange poking around the Crossing Lantern?”',
            axis: 'wit', delta: 1,
            onSelect: () => { if (!st.worldFlags.catAdopted) api.startQuest('side_pip_cat'); },
            reply: 'YES! A tall traveler in a violet coat—Vesper! They tucked a tiny purple crystal near the woods trail and headed east toward Starling Orchard and Belfry Ridge. Nobody believed me ’cause I’m twelve!'
          },
          {
            label: `[Pragmatism] Ask for chest rumors (${8 - st.chests.length} unopened).`,
            axis: 'pragmatism', delta: 1,
            reply: st.chests.length >= 8
              ? 'You found ALL EIGHT keepsake chests?! Even Old Finnegan couldn’t beat that record!'
              : `I still count ${8 - st.chests.length} unopened chests! Check behind the windmill terrace in the Orchard, by the mossy masonry in the Woods, and on the upper east garden terrace on Belfry Ridge.`
          },
          { label: 'Give a gift from my satchel.', action: 'gift' },
          { label: 'Keep sharp, Pip!', action: 'close' }
        );
        return {
          mood: st.worldFlags.wellAwakened ? 'Thrilled' : (st.worldFlags.catAdopted ? 'Cheerful' : 'Eager'),
          greeting: st.worldFlags.wellAwakened
            ? 'Did you see the Wishing Well shoot gold all the way to Belfry Ridge?! Best day in Larkfen history!'
            : st.worldFlags.catAdopted
            ? 'Pippin looks so proud trotting behind you! Best scout partner in the valley.'
            : 'Hey! Have you seen Pippin the ginger cat by the cottages? If you ever find a Cedar Whistle in Whispering Woods, he’ll follow you everywhere!',
          choices
        };
      }
    },

    {
      id: 'bram', name: 'Bram', role: 'Orchard Keeper & Beekeeper', region: 'orchard', sprite: 'npc_bram',
      portraitColor: '#d98a4a', portraitIcon: '🍎',
      favorites: ['wild_honey', 'old_cider_recipe', 'honeycomb_charm', 'spiced_cider'],
      bio: 'Steadfast orchardist trying to keep Starling Orchard’s heirloom press running while quietly carrying guilt over an old boundary quarrel with the village.',
      route: [[492, 452], [348, 626], [626, 424], [492, 654]],
      schedule: {
        morning:   { region: 'orchard', label: 'Inspecting the sunflower beehives' },
        afternoon: { region: 'orchard', label: 'Tending Bram’s Apiary & Cider Stand' },
        evening:   { region: 'orchard', label: 'Checking the Cider Barn latches' },
        rain:      { region: 'orchard', label: 'Working beneath the Cider Barn awning' }
      },
      speed: 23,
      getDialogue(api) {
        const st = api.state;
        const hasRecipe = api.hasItem('old_cider_recipe');
        const hasGear = api.hasItem('cider_press_gear');
        const hasMillNote = (st.story?.discoveries || []).includes('disc_millwright_note');
        const choices = [];

        if (hasRecipe && !st.unlockedRecipes.includes('spiced_cider')) {
          choices.push({
            label: '📜 [Generosity] Share the Old Cider Recipe with Bram',
            axis: 'generosity', delta: 2, heart: 2,
            onSelect: () => {
              st.unlockedRecipes.push('spiced_cider');
              api.addCoins(30);
              api.startQuest('side_cider');
              api.toast('🍺 Unlocked Spiced Cider recipe & +30 coins!');
            },
            reply: 'Well I’ll be—my grandmother’s spiced cider ledger! You can brew it at your cottage hearth now. Step inside my Cider Barn too—there’s an old boundary note on the desk I’ve been afraid to show the village.'
          });
        }

        // Major Decision #1: Orchard Promise Ledger Dispute
        if ((hasMillNote || st.unlockedRecipes.includes('spiced_cider')) && !st.story?.decisions?.orchardLedger) {
          choices.push(
            {
              label: '⚖️ [Honesty] Advise Bram to publish the full Shared Charter with Larkfen Village',
              axis: 'honesty', delta: 2, heart: 1,
              onSelect: () => {
                st.story.decisions.orchardLedger = 'charter';
                api.completeQuest('side_cider');
                api.addXp('diplomacy', 25);
                api.toast('⚖️ Decision recorded: Shared Orchard Charter published!');
              },
              reply: 'You’re right—no more half-remembered grudges. I’ll pin the original Pink-Blossom Truce right beside the market stall. Feels like a boulder rolled off my chest.'
            },
            {
              label: '🍎 [Compassion] Stand by Bram’s family deed so the orchard stays independent',
              axis: 'compassion', delta: 2, heart: 2,
              onSelect: () => {
                st.story.decisions.orchardLedger = 'family';
                api.completeQuest('side_cider');
                api.addCoins(25);
                api.toast('🍎 Decision recorded: Bram’s family deed honored!');
              },
              reply: 'Thank you for understanding what my grandmother built here. We’ll still share our harvest freely—on our own terms, as proud neighbors.'
            },
            {
              label: '🤫 [Pragmatism] Keep the old boundary ledger sealed so neither side argues',
              axis: 'pragmatism', delta: 2,
              onSelect: () => {
                st.story.decisions.orchardLedger = 'secret';
                api.completeQuest('side_cider');
                api.addCoins(35);
                api.toast('🤫 Decision recorded: Orchard ledger kept private.');
              },
              reply: 'Practical head on your shoulders. Better to let sleeping ink lie and focus on keeping the lanterns burning before winter.'
            }
          );
        }

        if (!st.worldFlags.ciderPressFixed && !hasGear) {
          choices.push({
            label: '⚙️ [Generosity] Offer to fix the jammed Cider Press inside Bram’s Cider Barn',
            axis: 'generosity', delta: 1, heart: 1,
            onSelect: () => {
              api.addItem('cider_press_gear', 1);
              api.startQuest('char_bram_press');
              api.toast('⚙️ Received Cider Press Gear! Repair the press inside Bram’s Cider Barn.');
            },
            reply: 'Would you? My knees don’t love crawling under the timber screw anymore! Take this forged Brass Drive-Gear right inside the Cider Barn door and fit it onto the press.'
          });
        }

        choices.push(
          { label: 'Browse Bram’s Apiary & Cider Stand', action: 'shop', shopId: 'orchard_shop' },
          {
            label: '[Wit] Ask if Vesper passed through Starling Orchard.',
            axis: 'wit', delta: 1,
            onSelect: () => { st.worldFlags.vesperMetEarly = true; },
            reply: 'Aye, that violet-cloaked collector offered me forty silver for the lantern above my barn! Said Larkfen’s glass would shatter like “Cindervale” if left outdoors. Whatever Cindervale is, it sure shook ’em up.'
          },
          { label: 'Give a gift from my satchel.', action: 'gift' },
          { label: 'Take care, Bram.', action: 'close' }
        );
        return {
          mood: st.worldFlags.ciderPressFixed ? 'Proud' : 'Warm',
          greeting: st.worldFlags.ciderPressFixed
            ? 'Hear that smooth wooden creak from the barn? Best pressing season in ten years, thanks to you!'
            : 'Morning sun hits the honeycrisps just right today! Step inside my Cider Barn anytime—just mind the jammed press.',
          choices
        };
      }
    },

    {
      id: 'tessa', name: 'Tessa', role: 'Herbalist & Ruin Scholar', region: 'woods', sprite: 'npc_tessa',
      portraitColor: '#5fa89c', portraitIcon: '🌿',
      favorites: ['glowcap', 'mossy_fern', 'mossy_star_seal', 'moondew_petal'],
      bio: 'Perceptive botanist and Glass-Weaver historian who discovered that someone is deliberately dampening Larkfen’s lantern resonance.',
      route: [[614, 374], [720, 356], [662, 424]],
      schedule: {
        morning:   { region: 'woods', label: 'Harvesting luminous herbs by her cottage' },
        afternoon: { region: 'woods', label: 'Studying the Mossy Ruin masonry' },
        evening:   { region: 'woods', label: 'Checking the glowcap ring by Lantern Pond' },
        rain:      { region: 'woods', label: 'Tending remedies outside her Herbalist Cottage' }
      },
      speed: 24,
      getDialogue(api) {
        const st = api.state;
        const hasSeal = api.hasItem('mossy_star_seal');
        const hasMoondew = api.hasItem('moondew_petal');
        const choices = [];

        if (hasSeal && !st.worldFlags.ruinChamberOpen) {
          choices.push({
            label: '🌟 [Honesty] Show Tessa the Mossy Star Seal',
            axis: 'honesty', delta: 1, heart: 1,
            onSelect: () => {
              st.worldFlags.ruinChamberOpen = true;
              api.startQuest('act3_woods_ruins');
              api.addXp('exploration', 25);
              api.toast('🌟 Tessa confirms the Mossy Star Seal opens the Ruin Archway!');
            },
            reply: 'A genuine Glass-Weaver key-seal! Press it against the Ancient Ruin Archway to the northeast—and check the pressed Star-Moss notes inside my Herbalist Cottage first if you want help decoding the inscription and prism inside.'
          });
        }

        if (hasMoondew && !st.quests.completed.includes('char_tessa_moondew')) {
          choices.push({
            label: '🌙 [Compassion] Bring Tessa the Moondew Petal for her Counter-Dampener Draught',
            axis: 'compassion', delta: 2, heart: 2,
            onSelect: () => {
              api.removeItem('moondew_petal', 1);
              api.completeQuest('char_tessa_moondew');
              api.addItem('herbal_remedy', 2);
              api.toast('🌙 Tessa brewed a Counter-Dampener Draught! +2 Herbal Remedies');
            },
            reply: 'Fresh Moondew! Look how the sap clears violet frost right off Memory-Glass—someone HAS been placing dampener crystals around the valley. Vesper must be testing them near the ruins. Check east of the archway for anything they dropped.'
          });
        } else if (!st.quests.completed.includes('char_tessa_moondew')) {
          choices.push({
            label: '[Wit] Ask why the forest lanterns feel sluggish lately.',
            axis: 'wit', delta: 1,
            onSelect: () => api.startQuest('char_tessa_moondew'),
            reply: 'Sharp eyes! The lanterns aren’t just aging—they’re being deliberately dampened by violet quartz needles. Bring me a Moondew Blossom from the edge of Lantern Pond and I’ll prove it.'
          });
        }

        if (st.story?.decisions?.vaultInscription) {
          choices.push({
            label: '[Diplomacy] Tell Tessa what you discovered inside the Sunken Memory Vault.',
            axis: 'diplomacy', delta: 1, heart: 1,
            reply: st.story.decisions.vaultInscription === 'public'
              ? 'Sharing the Vault’s warning about Cindervale with everyone is the only way we don’t repeat their mistake. Elias would be proud of you.'
              : st.story.decisions.vaultInscription === 'vesper'
              ? 'Showing Vesper the Cindervale stele directly? Risky—yet if anyone needs to see why locked vaults fail, it’s them.'
              : 'Keeping the Vault’s deeper secret between the keepers protects it from treasure hunters. Just don’t let caution turn into fear.'
          });
        }

        choices.push(
          { label: 'Browse Tessa’s Herbal Remedies & Seeds', action: 'shop', shopId: 'herbal_shop' },
          { label: 'Give a gift from my satchel.', action: 'gift' },
          { label: 'Stay safe in the woods, Tessa.', action: 'close' }
        );
        return {
          mood: st.worldFlags.ruinVaultOpen ? 'Amazed' : 'Thoughtful',
          greeting: st.worldFlags.ruinVaultOpen
            ? 'You actually unsealed the Sunken Memory Vault! The whole forest floor hummed when the prism aligned.'
            : 'Listen closely—when the wind rustles the glowcaps, you can hear the old Glass-Weaver ruins humming. My cottage door is open if you want to read my field rubbings.',
          choices
        };
      }
    },

    {
      id: 'finnegan', name: 'Old Finnegan', role: 'Master Angler & Lighthouse Keeper', region: 'belfry', sprite: 'npc_finnegan',
      portraitColor: '#6f8eb5', portraitIcon: '🎣',
      favorites: ['fish_golden_koi', 'fish_moonlit_carp', 'brass_lantern_key', 'amber_sunstone'],
      bio: 'Gruff, big-hearted keeper of Belfry Lighthouse who ferried Elias across the Fog-Sea seven years ago and still keeps the mirror-lens polished for his return.',
      route: [[674, 432], [774, 468], [546, 444], [896, 432]],
      schedule: {
        morning:   { region: 'belfry', label: 'Mending nets by the Tackle Table' },
        afternoon: { region: 'belfry', label: 'Watching the harbor from Deep Pier' },
        evening:   { region: 'belfry', label: 'Polishing the Lighthouse beam' },
        rain:      { region: 'belfry', label: 'Checking storm-lines by the Tackle Table' }
      },
      speed: 22,
      getDialogue(api) {
        const st = api.state;
        const caught = Object.keys(st.fishing.records || {}).length;
        const hasLeviathan = !!(st.fishing.records && st.fishing.records.lantern_leviathan);
        const choices = [
          { label: 'Browse Finnegan’s Tackle & Rods', action: 'shop', shopId: 'tackle_shop' },
          {
            label: '[Honesty] “Did you ferry Elias across the Fog-Sea?”',
            axis: 'honesty', delta: 1, heart: 1,
            onSelect: () => api.startQuest('side_belfry_study'),
            reply: 'Aye—on a windless April dawn. Elias swore he’d trace why Cindervale’s beacon went dark and come back before autumn. Solve my Chime-Stone riddle west of here to find my spare Brass Lantern Key—my Lighthouse Study still holds his oldest tide chart.'
          },
          {
            label: hasLeviathan
              ? '🐉 [Courage] Show Finnegan your Lantern Leviathan catch!'
              : '[Courage] “Any secret to catching the Lantern Leviathan?”',
            axis: 'courage', delta: 2, heart: hasLeviathan ? 2 : 0,
            reply: hasLeviathan
              ? 'By all the highland tides—you actually reeled in the Lantern Leviathan?! Put it on your Cottage Trophy Wall, kid. The whole valley’ll sing about that cast!'
              : 'Aye! Cast at dusk, night, or in gentle rain off Lantern Pier in Whispering Woods with a Firefly or Starlight Lure—and ease off the reel whenever the line flashes gold!'
          },
          {
            label: `Show Finnegan my Fishing Journal (${caught}/14 species)`,
            axis: 'pragmatism', delta: 1, heart: caught >= 6 ? 1 : 0,
            onSelect: () => { if (caught >= 6) api.completeQuest('side_angler'); },
            reply: caught >= 6
              ? `Blimey—${caught} unique species logged! You’ve earned the title of Master Valley Angler. Keep fishing at night and in the rain—there are still rare beauties down there!`
              : `Not bad—${caught} species recorded so far. Cast at all four docks (Village, Orchard, Woods, Belfry) and try night or rain for Moonlit Carp and Glassfin Ghosts!`
          },
          { label: 'Give a gift from my satchel.', action: 'gift' },
          { label: 'Fair winds, Finnegan.', action: 'close' }
        ];
        return {
          mood: hasLeviathan ? 'Awestruck' : 'Gruff-Warm',
          greeting: st.worldFlags.wellAwakened
            ? 'Look at that Lighthouse Mirror-Lens answer the Wishing Well! When you’re ready to sail for Cindervale, my skiff is yours.'
            : 'Salt air and steady hands—that’s all an angler needs on Belfry Ridge. Brought your rod?',
          choices
        };
      }
    },

    {
      id: 'vesper', name: 'Vesper', role: 'Scholar-Collector from the High City', region: 'belfry', sprite: 'npc_vesper',
      portraitColor: '#9b7be6', portraitIcon: '🔮',
      favorites: ['glass_shard', 'amber_sunstone', 'memory_bottle', 'sunken_locket'],
      bio: 'A haunted scholar-collector who watched neighboring Cindervale’s Memory-Glass shatter into fog—and believes bottling Larkfen’s Echoes is the only way to save them.',
      route: [[834, 376], [924, 396], [858, 424]],
      schedule: {
        morning:   { region: 'belfry', label: 'Calibrating prism lenses on the east ridge' },
        afternoon: { region: 'belfry', label: 'Watching the Fog-Sea horizon' },
        evening:   { region: 'belfry', label: 'Sketching Echo resonance curves' },
        rain:      { region: 'belfry', label: 'Shielding crystal jars on the ridge' }
      },
      speed: 24,
      getDialogue(api) {
        const st = api.state;
        const outcome = st.worldFlags.vesperOutcome;
        if (outcome) {
          const outcomeText = outcome === 'diplomatic'
            ? 'You proved Larkfen remembers how to tend its own light. I’ve packed away my collector jars—and I’m staying to help Mira transcribe the archives properly.'
            : outcome === 'duel_won'
            ? 'Your brass lantern outshone my crystal prism fair and square. Keep the Echoes free—I’ll write to the high city about what Elias’s valley taught me.'
            : outcome === 'deceptive'
            ? '…Wait a second. The Echo-prism you traded me only hums with harmless brook-light! Clever little wayfinder. Still—seeing the valley’s lanterns burn steady, maybe you knew better than I did.'
            : 'Our shared ledger is working better than I expected. The high city gets faithful transcripts, and Larkfen keeps every drop of its living light.';
          return {
            mood: outcome === 'deceptive' ? 'Wry' : 'Reflective',
            greeting: outcomeText,
            choices: [
              {
                label: '[Compassion] “What really happened in Cindervale, Vesper?”',
                axis: 'compassion', delta: 1, heart: 1,
                reply: 'The Fog-Sea swallowed our valley in a single winter after the council hoarded every lantern inside the citadel. When your Elias arrived looking for answers, he was the only outsider who didn’t laugh at us. Guard that broken compass well.'
              },
              { label: 'Give Vesper a curiosity or gift.', action: 'gift' },
              { label: 'Walk lightly, Vesper.', action: 'close' }
            ]
          };
        }

        const knowsCindervale = !!st.worldFlags.vesperNotesFound || (st.story?.discoveries || []).includes('disc_cindervale_sketch') || st.story?.decisions?.vaultInscription === 'vesper';
        const canDiplomacy = (st.personality.diplomacy + st.personality.compassion) >= 4 || st.echoes.length >= 4 || knowsCindervale;
        const canDeceive = (st.personality.wit + st.personality.pragmatism) >= 3 || api.hasItem('glass_shard');

        const choices = [
          {
            label: canDiplomacy
              ? (knowsCindervale
                ? '[Diplomacy · Cindervale Truth] “I read your notes. Cindervale fell because its light was locked away—don’t repeat it here.”'
                : '[Diplomacy] “Memories die in jars. Help Mira record them in Hearthstone Hall instead.”')
              : '[Diplomacy — Needs 4 Echoes, Vesper’s Notes, or higher Diplomacy/Compassion]',
            axis: 'diplomacy', delta: 2, heart: 2,
            disabled: !canDiplomacy,
            onSelect: () => {
              st.worldFlags.vesperOutcome = 'diplomatic';
              st.story.decisions.vesperBargain = 'diplomatic';
              api.addItem('starlight_lure', 1);
              api.addXp('diplomacy', 45);
              api.completeQuest('main_vesper');
              api.toast('✨ Diplomatic Resolution! Vesper joins the village archive. +Starlight Lure');
            },
            reply: knowsCindervale
              ? '…You found my Cindervale notes. Then you know I wasn’t stealing for coin—I was terrified of watching another valley go dark. If Larkfen’s people truly tend their light together, I’ll put away the dampeners. Take this Starlight Lure.'
              : '…You actually listened to what each Echo remembered. Fine. A shared village archive preserves them better than any velvet case. Take this Starlight Lure—I won’t need prism-traps anymore.'
          },
          {
            label: '[Pragmatism · Compromise] Propose a fair pact: accurate transcripts for the high city, living Echoes for Larkfen.',
            axis: 'pragmatism', delta: 2, heart: 1,
            onSelect: () => {
              st.worldFlags.vesperOutcome = 'compromise';
              st.story.decisions.vesperBargain = 'compromise';
              api.addCoins(60);
              api.addXp('diplomacy', 35);
              api.completeQuest('main_vesper');
              api.toast('🤝 Compromise Pact struck with Vesper! +60 coins');
            },
            reply: 'Now that’s a sensible compromise. Verified transcripts for the high-city archives, living lanterns for Larkfen—and I’ll dismantle every dampener needle myself. Here’s a research stipend.'
          },
          {
            label: canDeceive
              ? '[Wit · Deception] Slip Vesper a decoy Memory-Glass Shard tuned to harmless brook-light.'
              : '[Wit · Deception — Needs higher Wit/Pragmatism or a Memory-Glass Shard]',
            axis: 'wit', delta: 2,
            disabled: !canDeceive,
            onSelect: () => {
              if (api.hasItem('glass_shard')) api.removeItem('glass_shard', 1);
              st.worldFlags.vesperOutcome = 'deceptive';
              st.story.decisions.vesperBargain = 'deceptive';
              api.addCoins(45);
              api.addXp('exploration', 35);
              api.completeQuest('main_vesper');
              api.toast('🎭 Clever Deception! Vesper accepted your decoy prism and withdrew their dampeners.');
            },
            reply: 'Remarkable resonance—pure valley chime! With this specimen in hand I have no reason to disturb Larkfen’s Well. I’ll pull my dampeners before dusk. Farewell, wayfinder.'
          },
          {
            label: '[Courage · Lantern Duel] Challenge Vesper to a non-lethal Lantern Duel for the valley’s light!',
            axis: 'courage', delta: 2,
            action: 'lantern_duel'
          },
          { label: 'I need more time to investigate first.', action: 'close' }
        ];
        return {
          mood: knowsCindervale ? 'Guarded' : 'Intense',
          greeting: knowsCindervale
            ? `So you’re the one carrying Elias’s brass lamp, ${st.player.name}. Don’t look at me like a thief—I watched Cindervale’s lanterns shatter into mist. If I bottle Larkfen’s Echoes in crystal, at least their memory survives.`
            : `Ah, Larkfen’s new wayfinder. Tell me honestly: why leave eight priceless Memory-Echoes drifting in the mist when I can preserve them forever in high-city crystal?`,
          choices
        };
      }
    }
  ];

  window.LARKFEN_NPCS = { NPCS };
})();
