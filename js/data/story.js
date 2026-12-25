// Lanterns of Larkfen v16.0 — Chapter One: The Forgotten Promise (Opening, 5 Acts, 8 Echo Sequences, 4 Puzzles, 5 Discoveries, Act V Finale)
(function () {
  const OPENING_SEQUENCE = [
    {
      backdrop: 'belfry',
      eyebrow: 'Prologue · Seven Springs Later',
      title: 'A Brass Lantern & A Salt-Stained Letter',
      accent: '#f2c46d',
      text: name => `For seven years, ${name} kept two things from Elias—the last wandering Lantern-Keeper who vanished across the Fog-Sea: a dented brass wayfinder lamp and a salt-stained letter reading “When the crossing lights falter, bring my lamp back to Larkfen. Keep the Well open, never caged.”`
    },
    {
      backdrop: 'woods',
      eyebrow: 'Prologue · The Valley Road',
      title: 'The Fog Creeps Back',
      accent: '#7ec9c7',
      text: name => `At dawn, the brass lantern began to hum on its own. Following the ridge road down into Larkfen Valley, ${name} sees mist curling over the bridges and a faint violet frost clinging to the roadside lamp posts.`
    },
    {
      backdrop: 'village',
      eyebrow: 'Act I · A Light in the Fog',
      title: 'Arrival in Larkfen Village',
      accent: '#e8b65c',
      text: name => `Cobblestones emerge through the morning mist around a quiet Wishing Well. Ahead, a keeper in an amber cloak waves urgently beside the sputtering Crossing Lantern. ${name}’s journey in Larkfen begins.`
    }
  ];

  const CHAPTER_ACTS = [
    { act: 1, title: 'Act I — A Light in the Fog', summary: 'Arrive in Larkfen Village, meet Mira, and relight the failing Crossing Lantern with Elias’s brass lamp.' },
    { act: 2, title: 'Act II — The People Who Remain', summary: 'Explore Larkfen’s interiors, help Mira, Pip, and Bram, and settle the Orchard Promise dispute.' },
    { act: 3, title: 'Act III — Whispers in the Woods', summary: 'Unseal the Ancient Ruin Sanctuary, decode the Glass-Weaver Inscription, align the Prism, and enter the Sunken Memory Vault.' },
    { act: 4, title: 'Act IV — The Collector', summary: 'Uncover Vesper’s connection to Cindervale and resolve their claim on Belfry Ridge.' },
    { act: 5, title: 'Act V — The Forgotten Promise', summary: 'Awaken the central Wishing Well, uncover Elias’s Forgotten Promise, and claim his Broken Compass toward Chapter Two.' }
  ];

  function computeCurrentAct(st) {
    if (!st) return 1;
    const wf = st.worldFlags || {};
    const dec = st.story?.decisions || {};
    const echoes = (st.echoes || []).length;
    if (wf.wellAwakened || (wf.vesperOutcome && echoes >= 4)) return 5;
    if (wf.vesperOutcome || wf.vesperNotesFound || dec.vaultInscription || echoes >= 5) return 4;
    if (wf.ruinVaultOpen || wf.ruinChamberOpen || (st.discoveredRegions || []).includes('ruin_chamber') || echoes >= 3) return 3;
    if (wf.crossingLanternLit || echoes >= 1 || (st.npcs?.mira?.talked || 0) >= 2) return 2;
    return 1;
  }

  const ECHO_SEQUENCES = {
    echo_bridge: {
      id: 'echo_bridge', backdrop: 'village', villager: 'Mira', era: 'Founding Year · 112 Summers Ago',
      title: 'The Crossing of First Lanterns',
      beats: [
        { speaker: 'Young Founder', mood: 'warm', line: '“Four cedar planks won’t hold back a spring flood—but a shared lantern will keep any stranger from missing the footing.”' },
        { speaker: 'Wayfarer', mood: 'grateful', line: '“Then let’s hang it where both banks can see it. No one crosses Larkfen in the dark again.”' }
      ],
      clue: 'Unlocks the origin of the Valley Lantern Pact.',
      choices: [
        { label: '[Compassion] “They built this bridge so nobody had to walk alone.”', stat: 'compassion', note: 'You feel the lantern warm steadily in your palm.' },
        { label: '[Pragmatism] “A practical pact—safe roads keep a valley alive.”', stat: 'pragmatism', note: 'You note how every crossing lantern anchors the valley road.' }
      ]
    },
    echo_hay: {
      id: 'echo_hay', backdrop: 'village', villager: 'Bram', era: 'Third Autumn Festival',
      title: 'Harvest Song of the Hay Yard',
      beats: [
        { speaker: 'Village Baker', mood: 'cheerful', line: '“Grab another bundle of golden timothy! If the frost hits Starling Hill tonight, those young saplings won’t make it.”' },
        { speaker: 'Orchard Apprentice', mood: 'moved', line: '“You brought the whole village up the slope? We’ll owe you cider for a hundred autumns!”' }
      ],
      clue: 'Reveals how Larkfen Village and Starling Orchard became sister settlements.',
      choices: [
        { label: '[Generosity] “Neighbors who share warmth never run out of it.”', stat: 'generosity', note: 'The brass lamp chimes softly with gratitude.' },
        { label: '[Honesty] “People forget debts like this unless someone writes them down.”', stat: 'honesty', note: 'You make a mental note to check Bram’s barn ledger.' }
      ]
    },
    echo_windmill: {
      id: 'echo_windmill', backdrop: 'orchard', villager: 'Bram', era: 'The Great Gale',
      title: 'Sails Against the Silver Squall',
      beats: [
        { speaker: 'Millwright Apprentice', mood: 'determined', line: '“The brake-pin snapped! Hand me the woven cider-twine—I’m climbing the spar before the sails tear off!”' },
        { speaker: 'Old Miller', mood: 'proud', line: '“Steady, girl! Hold till the belfry bell tolls calm, and the orchard emblem is yours!”' }
      ],
      clue: 'Records the Millwright’s Oath etched into the windmill beam.',
      choices: [
        { label: '[Courage] “Stepping into the storm saved everyone’s harvest.”', stat: 'courage', note: 'A brisk highland gust stirs your cloak.' },
        { label: '[Wit] “Cider-twine as an emergency brake—ingenious.”', stat: 'wit', note: 'You admire the orchard’s resourceful craft.' }
      ]
    },
    echo_gate: {
      id: 'echo_gate', backdrop: 'orchard', villager: 'Bram', era: 'Forty Years Ago',
      title: 'The Pink-Blossom Truce',
      beats: [
        { speaker: 'Elder Orchardist', mood: 'calm', line: '“Lay both boundary ledgers under the cherry tree. We’ve spent ten years arguing over six paces of brook.”' },
        { speaker: 'Village Reeve', mood: 'hopeful', line: '“Let’s graft one shared tree instead of building a tollgate. Let the fruit belong to whoever walks the road.”' }
      ],
      clue: 'Explains why Starling Orchard has no tollgate on its eastern road.',
      choices: [
        { label: '[Diplomacy] “Shared roots outlast every border fence.”', stat: 'diplomacy', note: 'This memory will help settle Bram’s ledger dispute.' },
        { label: '[Compassion] “They chose peace over pride.”', stat: 'compassion', note: 'Cherry petals drift past your lantern glass.' }
      ]
    },
    echo_ruin: {
      id: 'echo_ruin', backdrop: 'woods', villager: 'Tessa', era: 'Before the Village',
      title: 'Vow of the Mossy Arch',
      beats: [
        { speaker: 'Glass-Weaver', mood: 'serene', line: '“We do not trap memories in quartz to hoard them. We sing them into glass so the mist cannot steal them from the living.”' },
        { speaker: 'Apprentice Weaver', mood: 'curious', line: '“And behind the star-shaped seal?”' },
        { speaker: 'Glass-Weaver', mood: 'solemn', line: '“Only the warning—for any valley that forgets the difference between keeping and caging.”' }
      ],
      clue: 'Hints that the Mossy Star Seal opens the Ancient Ruin Sanctuary.',
      choices: [
        { label: '[Honesty] “That warning sounds meant for Vesper—and for us.”', stat: 'honesty', note: 'Your brass lantern pulses cool cyan.' },
        { label: '[Wit] “Memory-Glass is resonance, not storage.”', stat: 'wit', note: 'Tessa’s ruin rubbings make sudden sense.' }
      ]
    },
    echo_pier: {
      id: 'echo_pier', backdrop: 'woods', villager: 'Old Finnegan', era: 'Twenty Winters Ago',
      title: 'The Quiet Fisherman’s Lantern',
      beats: [
        { speaker: 'Sleepless Child', mood: 'awed', line: '“Look, Grandpa! Something bigger than the rowboat just swam under my bobber—its fins are glowing like embers!”' },
        { speaker: 'Old Angler', mood: 'hushed', line: '“Don’t yank the line, little one. That’s the Lantern Leviathan. Only rises when dusk or rain softens the pond.”' }
      ],
      clue: 'First recorded sighting of the legendary Lantern Leviathan.',
      choices: [
        { label: '[Courage] “One dusk or rainy evening, I’m casting for that Leviathan.”', stat: 'courage', note: 'You hear a deep ripple beneath the lily pads.' },
        { label: '[Compassion] “Even the pond keeps watch over sleepless nights.”', stat: 'compassion', note: 'The pier lantern glows softly in reflection.' }
      ]
    },
    echo_shrine: {
      id: 'echo_shrine', backdrop: 'belfry', villager: 'Old Finnegan', era: 'The Quiet Century',
      title: 'Chime of the Ridge Shrine',
      beats: [
        { speaker: 'Highland Pilgrim', mood: 'peaceful', line: '“Tie the copper bell to the windward cedar. When the east wind blows, its chime carries all the way down to the Wishing Well.”' },
        { speaker: 'Shrine Tender', mood: 'warm', line: '“So long as the ridge remembers our names, the spring below never runs dry.”' }
      ],
      clue: 'Connects Belfry Ridge’s wind chimes directly to Larkfen’s Wishing Well.',
      choices: [
        { label: '[Diplomacy] “Every corner of this valley answers the others.”', stat: 'diplomacy', note: 'A distant copper bell rings across the cliff.' },
        { label: '[Pragmatism] “Acoustic resonance between ridge and well—no wonder dampeners affect both.”', stat: 'pragmatism', note: 'You trace the unseen network of valley light.' }
      ]
    },
    echo_light: {
      id: 'echo_light', backdrop: 'belfry', villager: 'Old Finnegan', era: 'The Night of Returning Boats',
      title: 'Beam Over the Fog-Sea',
      beats: [
        { speaker: 'Lighthouse Keeper', mood: 'resolved', line: '“The oil is gone and three skiffs are still out in the Fog-Sea. Give me the amber sunstone—I’m setting it straight into the mirror-lens.”' },
        { speaker: 'Harbor Watch', mood: 'relieved', line: '“Look! A gold beam clear to the horizon! The boats are turning home!”' }
      ],
      clue: 'Reveals why the Belfry Beacon still answers to an awakened Well.',
      choices: [
        { label: '[Generosity] “She gave up her rarest treasure so strangers could find shore.”', stat: 'generosity', note: 'Your inherited lamp shines like a miniature beacon.' },
        { label: '[Courage] “That same beam can guide us toward Cindervale one day.”', stat: 'courage', note: 'Far across the Fog-Sea, a faint horizon glimmers.' }
      ]
    }
  };

  const PUZZLES = {
    hearthstone_lanterns: {
      id: 'hearthstone_lanterns',
      title: 'Hearthstone Sconce Sequence',
      location: 'Hearthstone Hall',
      intro: 'Three brass wall sconces flank the stone hearth: **Dawn Amber**, **Dusk Rose**, and **Starlight Blue**. An inscription beneath the mantel reads: *“First the morning road, then the evening table, last the midnight watch.”*',
      options: [
        { id: 'dawn', label: '🌅 Dawn Amber Sconce' },
        { id: 'dusk', label: '🌇 Dusk Rose Sconce' },
        { id: 'star', label: '✨ Starlight Blue Sconce' }
      ],
      solution: ['dawn', 'dusk', 'star'],
      hint: 'Match the order of a full day: Morning (Dawn Amber) → Evening (Dusk Rose) → Midnight (Starlight Blue).',
      rewardText: 'A hidden latch clicks inside the mantelpiece! You recover Elias’s Unsent Postcard and a Memory-Glass Shard, and Hearthstone Hall’s sconces blaze warmly forever.'
    },
    ruin_inscription: {
      id: 'ruin_inscription',
      title: 'Ancient Glass-Weaver Inscription',
      location: 'Ancient Ruin Sanctuary',
      intro: 'Three weathered quartz tablets sit beside the mossy mural. Tessa’s cottage rubbings note: *“Glass holds what fades (1), binds what is sworn (2), and answers the one who tends it (3).”* Select the three glyphs in order:',
      options: [
        { id: 'memory', label: '💧 Glyph of Memory (What Fades)' },
        { id: 'promise', label: '🤝 Glyph of Promise (What is Sworn)' },
        { id: 'keeper', label: '🏮 Glyph of the Keeper (Who Tends It)' }
      ],
      solution: ['memory', 'promise', 'keeper'],
      hint: 'Follow Tessa’s translation line by line: Memory (1) → Promise (2) → Keeper (3).',
      rewardText: 'The quartz tablets hum in harmony! The ancient vow illuminates: “A promise kept in glass never truly sleeps.” The Prism Pedestal unlocks!'
    },
    ruin_prism: {
      id: 'ruin_prism',
      title: 'Memory-Glass Prism Alignment',
      location: 'Ancient Ruin Sanctuary',
      intro: 'Three rotating quartz mirrors surround the Starlight Pedestal. Aim the beam from the **North Skylight** → **Center Pedestal** → **Altar Vault Seal** to unseal the hidden Sunken Memory Vault.',
      dials: [
        { name: 'West Mirror', target: 'North', choices: ['East', 'North', 'South'] },
        { name: 'Center Prism', target: 'Center', choices: ['West', 'Center', 'East'] },
        { name: 'East Mirror', target: 'Altar', choices: ['Door', 'Floor', 'Altar'] }
      ],
      hint: 'Set West Mirror to North, Center Prism to Center, and East Mirror to Altar.',
      rewardText: 'A beam of golden starlight strikes the northern archway! Heavy mossy stone slides aside, revealing the hidden Sunken Memory Vault!'
    },
    hidden_key_trail: {
      id: 'hidden_key_trail',
      title: 'Finnegan’s Hidden Key Investigation',
      location: 'Belfry Ridge',
      intro: 'Finnegan’s Tide Journal hides a riddle for where he stashed the spare Brass Lantern Key: *“Count the wind-chimes at the Ridge Shrine, watch the boats from the Deep Pier, and look where the garden stones catch the morning sun.”* Where is the key hidden?',
      choices: [
        { id: 'wrong1', label: 'Buried beneath the Tackle Stall barrels', correct: false },
        { id: 'right', label: 'Tucked on the sunlit Upper East Garden Terrace overlooking the Lighthouse', correct: true },
        { id: 'wrong2', label: 'Dropped inside the waterfall cove', correct: false }
      ],
      hint: 'Look for the phrase “where the garden stones catch the morning sun” — the east terrace above the lighthouse!',
      rewardText: 'Confirmed! The chest on the Upper East Garden Terrace holds the Brass Lantern Key—and you gain +1 Honesty & +35 Exploration XP!'
    }
  };

  const DISCOVERIES = {
    disc_elias_postcard: {
      id: 'disc_elias_postcard', region: 'hearthstone_hall', location: 'Hearthstone Hall', author: 'Elias · Former Lantern-Keeper',
      title: 'Elias’s Unsent Postcard',
      text: '“Mira — Finnegan’s skiff sails at first tide. Cindervale’s last beacon blinked out three nights ago, and I have to know why. Leave my spare brass lamp for whoever comes asking after me. Tell them the Wishing Well only answers an open hand, never a locked jar. — Elias”'
    },
    disc_millwright_note: {
      id: 'disc_millwright_note', region: 'cider_barn', location: 'Bram’s Cider Barn', author: 'Grandmother Maren · Starling Orchard',
      title: 'The Millwright’s Margin Note',
      text: '“Bram, don’t let pride turn the brook into a wall. Our deed stops at the cherry graft, and the Pink-Blossom Truce was signed in good faith. Share the harvest, keep the press oiled, and welcome every lantern-bearer who climbs the hill.”'
    },
    disc_pressed_starmoss: {
      id: 'disc_pressed_starmoss', region: 'herbalist_cottage', location: 'Tessa’s Herbalist Cottage', author: 'Tessa · Valley Herbalist',
      title: 'Tessa’s Pressed Star-Moss',
      text: '“Botanical Log #42: Star-Moss only fades when exposed to violet dampener quartz. Whoever planted needles near Larkfen’s crossing lanterns understands Glass-Weaver resonance—and fears it breaking. Note for the Ruins: Memory → Promise → Keeper; mirrors North → Center → Altar.”'
    },
    disc_tide_chart: {
      id: 'disc_tide_chart', region: 'lighthouse_room', location: 'Belfry Lantern Study', author: 'Old Finnegan · Lighthouse Keeper',
      title: 'Finnegan’s First Tide Chart',
      text: '“Northeast bearing 042° across the Fog-Sea: Cindervale Shoals. Dropped Elias at the basalt jetty on a calm April morning. He left half his brass compass on my desk and promised to signal when Cindervale’s lighthouse relit. Still keeping my mirror-lens bright for him.”'
    },
    disc_cindervale_sketch: {
      id: 'disc_cindervale_sketch', region: 'ruin_vault', location: 'Sunken Memory Vault', author: 'Vesper · High-City Scholar',
      title: 'Vesper’s Torn Cindervale Sketch',
      text: '“A charcoal sketch of a drowned highland city beneath a cracked glass dome. Scrawled along the torn margin: ‘When Cindervale’s council locked every Memory-Echo inside the vault, the valley went blind in one winter. I only wanted to save Larkfen’s light before it shattered too…’”'
    }
  };

  function getWellFinaleBeats(st) {
    const name = st.player?.name || 'Rowan';
    const fullEight = (st.echoes || []).length >= 8;
    const vOut = st.worldFlags?.vesperOutcome || 'diplomatic';
    const vesperLine = vOut === 'diplomatic'
      ? 'Up on Belfry Ridge, Vesper lowers their unsealed prism in quiet salute as golden light washes over the cliffs.'
      : vOut === 'compromise'
      ? 'By the archive steps, Vesper records every shimmering chime in their shared valley ledger—preserving history without caging a single spark.'
      : vOut === 'deceptive'
      ? 'Far along the highland road, Vesper’s decoy prism flickers warmly as Larkfen’s true Echoes soar freely into the dusk.'
      : 'Across the cliffs, the echoes of your Lantern Duel answer in chorus—proof that a living valley defends its own light.';
    return [
      {
        backdrop: 'village',
        eyebrow: 'Act V · The Forgotten Promise',
        title: 'The Brass Wick Answers the Well',
        text: `${name} lowers Elias’s cracked brass lantern to the surface of the Wishing Well. Instantly, golden warmth surges up from the deep spring—every darkened lamp post across Larkfen Village flares back to life, and cherry blossoms drift through the sunlit air.`
      },
      {
        backdrop: 'woods',
        eyebrow: fullEight ? 'Complete Chronicle · All 8 Echoes' : 'Awakened Valley',
        title: 'Elias’s Forgotten Promise',
        text: `In the shimmering water, Elias’s voice rings clear at last: “If you’re hearing this, ${name}, you kept the bridges lit and refused to lock the valley’s heart away. ${fullEight ? 'All eight memories sing as one—Larkfen will never forget its name.' : 'The valley’s light is steady again, and more Echoes still await whenever you wish to wander.'}” ${vesperLine}`
      },
      {
        backdrop: 'belfry',
        eyebrow: 'Chapter One Complete · Hook to Chapter Two',
        title: 'The Broken Compass Points to Cindervale',
        text: `A gleaming brass half-compass rises on a ribbon of golden light and settles into ${name}’s palm—its needle locking firmly northeast across the Fog-Sea toward Cindervale. Chapter One is complete, and Larkfen Village is yours to keep exploring whenever you wish.`
      }
    ];
  }

  const OVERHEARD_LINES = {
    mira: ['“That Crossing Lantern hasn’t burned this bright in years…”', '“Elias would have liked you, I think.”'],
    pip: ['“Bet I can beat Pippin to the South Bridge!”', '“Did you check behind the cider barrels yet?”'],
    bram: ['“Honeycrisps are extra sweet after spring rain.”', '“Good bees know when the valley’s at peace.”'],
    tessa: ['“Listen to the glowcaps humming near the ruins…”', '“Every leaf remembers the rain that fed it.”'],
    finnegan: ['“Fair winds off the Fog-Sea today.”', '“Cast at dusk if you want the big ones!”'],
    vesper: ['“Remarkable resonance… not a single crack in the glass.”', '“Perhaps Cindervale’s story isn’t over yet.”']
  };

  const TUTORIAL_TIPS = [
    { id: 'move', text: 'Use WASD / Arrows, tap-to-walk, or the mobile joystick to explore Larkfen.' },
    { id: 'interact', text: 'Press E / Space or tap the golden Act button to talk, inspect lanterns, or enter interiors.' },
    { id: 'journal', text: 'Open the ☰ Menu anytime to check your 18 Quests, Lore & Letters, Villager Schedules, and Saves.' }
  ];

  window.LARKFEN_STORY = {
    OPENING_SEQUENCE,
    CHAPTER_ACTS,
    computeCurrentAct,
    ECHO_SEQUENCES,
    PUZZLES,
    DISCOVERIES,
    getWellFinaleBeats,
    OVERHEARD_LINES,
    TUTORIAL_TIPS
  };
})();
