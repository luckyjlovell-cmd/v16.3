// Lanterns of Larkfen v14.0 — Centralized Item, Fish, Equipment & Recipe Database
(function () {
  const RARITY = {
    common:    { label: 'Common',    color: '#d8e3d6' },
    uncommon:  { label: 'Uncommon',  color: '#7be098' },
    rare:      { label: 'Rare',      color: '#6ec6ff' },
    epic:      { label: 'Epic',      color: '#c98aff' },
    legendary: { label: 'Legendary', color: '#ffd166' },
  };

  const ITEMS = {
    // ===== 8 FUNCTIONAL KEEPSAKES (from v13 chests, now with real gameplay power!) =====
    river_pearl:       { id: 'river_pearl', name: 'River Pearl', icon: '🫧', category: 'keepsake', rarity: 'rare', stackable: false, value: 85, equipSlot: 'charm', bonus: { rareFishBonus: 0.22 }, desc: 'An iridescent pearl from Larkfen Creek. Equipping or carrying it noticeably improves rare fishing odds (+22%).' },
    copper_bell_token: { id: 'copper_bell_token', name: 'Copper Bell Token', icon: '🔔', category: 'keepsake', rarity: 'rare', stackable: false, value: 75, desc: 'Stamped with an old village crest. Rings softly near the Wishing Well to unlock the Old Village Memory.' },
    old_cider_recipe:  { id: 'old_cider_recipe', name: 'Old Cider Recipe', icon: '📜', category: 'keepsake', rarity: 'uncommon', stackable: false, value: 60, unlocksRecipe: 'spiced_cider', desc: 'Bram’s grandmother’s handwritten autumn cider formula. Unlocks Spiced Larkfen Cider crafting.' },
    honeycomb_charm:   { id: 'honeycomb_charm', name: 'Honeycomb Charm', icon: '🍯', category: 'keepsake', rarity: 'rare', stackable: false, value: 90, equipSlot: 'charm', bonus: { forageBonus: 0.5 }, desc: 'Warm amber resin shaped like a honeycomb. Boosts gathering yields and coin finds by 50%.' },
    mossy_star_seal:   { id: 'mossy_star_seal', name: 'Mossy Star Seal', icon: '✴️', category: 'keepsake', rarity: 'epic', stackable: false, value: 140, desc: 'A carved stone key etched with constellations. Opens the hidden Sunken Memory Vault beneath Whispering Woods.' },
    cedar_whistle:     { id: 'cedar_whistle', name: 'Cedar Whistle', icon: '🪶', category: 'keepsake', rarity: 'rare', stackable: false, value: 80, usable: true, effect: 'summon_cat', desc: 'Hand-carved from fragrant woodcutter cedar. Use it anytime to summon Pippin the tabby cat as your following companion.' },
    amber_sunstone:    { id: 'amber_sunstone', name: 'Amber Sunstone', icon: '🔶', category: 'keepsake', rarity: 'epic', stackable: false, value: 150, equipSlot: 'charm', bonus: { lanternRadius: 1.65 }, desc: 'Glows with captured midday sunlight. Illuminates dark passages and expands your lantern aura at night.' },
    brass_lantern_key: { id: 'brass_lantern_key', name: 'Brass Lantern Key', icon: '🗝️', category: 'keepsake', rarity: 'epic', stackable: false, value: 145, desc: 'Finnegan’s spare study key. Unlocks the secret Belfry Lantern Study atop Belfry Ridge.' },


    // ===== v16.0 PROTAGONIST HEIRLOOMS, STORY ITEMS & HISTORICAL LETTERS =====
    inherited_lantern:  { id: 'inherited_lantern', name: 'Elias’s Brass Lantern', icon: '🏮', category: 'keepsake', rarity: 'legendary', stackable: false, value: 0, usable: true, effect: 'inspect_lantern', desc: 'A weathered brass lantern left in your grandmother’s sea-chest. Its cracked Memory-Glass lens hums warmly whenever a fading valley lantern is near.' },
    damaged_letter:     { id: 'damaged_letter', name: 'Salt-Stained Letter', icon: '✉️', category: 'keepsake', rarity: 'rare', stackable: false, value: 0, usable: true, effect: 'read_letter', desc: 'A torn letter addressed to your family: “...if the lanterns dim before the seventh autumn, carry the brass wick to Larkfen’s Well. Ask Mira about Elias—before the Collector reaches the ridge...”' },
    cider_press_gear:   { id: 'cider_press_gear', name: 'Forged Iron Press-Gear', icon: '⚙️', category: 'keepsake', rarity: 'uncommon', stackable: false, value: 45, desc: 'A heavy brass-toothed replacement gear for Bram’s cracked heirloom cider press.' },
    moondew_petal:      { id: 'moondew_petal', name: 'Moondew Night-Petal', icon: '🌙', category: 'forage', rarity: 'rare', stackable: true, value: 38, desc: 'A pale silver blossom gathered in Whispering Woods. Tessa needs it to brew a clarifying Memory-Glass salve.' },
    finnegan_journal:   { id: 'finnegan_journal', name: 'Finnegan’s Tide Journal', icon: '📘', category: 'keepsake', rarity: 'rare', stackable: false, value: 0, usable: true, effect: 'read_journal', desc: 'Salt-wrinkled pages recording thirty winters of valley currents—and the night Elias rowed out toward the Fog-Sea.' },
    vesper_field_notes: { id: 'vesper_field_notes', name: 'Vesper’s Cindervale Notes', icon: '📓', category: 'keepsake', rarity: 'rare', stackable: false, value: 0, usable: true, effect: 'read_vesper_notes', desc: 'Careful prism measurements showing why Cindervale’s unregulated Memory-Glass shattered—and why Vesper genuinely fears Larkfen is next.' },
    uncharged_prism:    { id: 'uncharged_prism', name: 'Blank Quartz Prism', icon: '🔹', category: 'material', rarity: 'uncommon', stackable: true, value: 30, desc: 'An empty crystal prism identical in shape to Vesper’s Echo-traps.' },
    elias_compass_half: { id: 'elias_compass_half', name: 'Elias’s Broken Compass', icon: '🧭', category: 'keepsake', rarity: 'legendary', stackable: false, value: 0, desc: 'Recovered from the Wishing Well’s awakened heart. Its needle ignores north and points steadily past Belfry Ridge toward the Fog-Sea.' },
    valley_charter:     { id: 'valley_charter', name: 'Shared Harvest Charter', icon: '📜', category: 'keepsake', rarity: 'rare', stackable: false, value: 0, desc: 'A freshly signed agreement uniting Starling Orchard and Larkfen Village under the original Cherry-Blossom Truce.' },

    // ===== FISHING GEAR =====
    bamboo_rod:     { id: 'bamboo_rod', name: 'Bamboo Rod', icon: '🎣', category: 'equipment', rarity: 'common', stackable: false, value: 20, buyPrice: 0, equipSlot: 'rod', bonus: { reelPower: 1.0, tensionResist: 1.0, rareFishBonus: 0 }, desc: 'A dependable hand-tied bamboo rod. Steady and forgiving for beginners.' },
    riverglass_rod: { id: 'riverglass_rod', name: 'Riverglass Rod', icon: '✨', category: 'equipment', rarity: 'rare', stackable: false, value: 90, buyPrice: 120, equipSlot: 'rod', bonus: { reelPower: 1.28, tensionResist: 1.25, rareFishBonus: 0.12 }, desc: 'Reinforced with spun Memory-Glass fibers. Reels stronger fish cleanly with reduced line tension.' },
    starlight_rod:  { id: 'starlight_rod', name: 'Starlight Rod', icon: '🌟', category: 'equipment', rarity: 'legendary', stackable: false, value: 210, buyPrice: 280, equipSlot: 'rod', bonus: { reelPower: 1.55, tensionResist: 1.45, rareFishBonus: 0.28 }, desc: 'Old Finnegan’s masterwork rod. Hummed with starlight to draw legendary valley fish.' },
    worm_bait:      { id: 'worm_bait', name: 'Garden Bait', icon: '🪱', category: 'bait', rarity: 'common', stackable: true, value: 3, buyPrice: 8, equipSlot: 'lure', bonus: { biteSpeed: 1.25, rareFishBonus: 0.05 }, desc: 'Fresh earthworms. Speeds up fish bites by 25%.' },
    firefly_lure:   { id: 'firefly_lure', name: 'Firefly Lure', icon: '💡', category: 'bait', rarity: 'rare', stackable: true, value: 18, buyPrice: 45, equipSlot: 'lure', bonus: { biteSpeed: 1.35, rareFishBonus: 0.2 }, desc: 'A softly glowing glass lure that attracts nocturnal and rare species.' },
    starlight_lure: { id: 'starlight_lure', name: 'Starlight Lure', icon: '🔮', category: 'bait', rarity: 'epic', stackable: true, value: 45, buyPrice: 95, equipSlot: 'lure', bonus: { biteSpeed: 1.45, rareFishBonus: 0.35 }, desc: 'Enchanted prism lure forged from Memory-Glass. Greatly boosts Epic and Legendary catches.' },

    // ===== BOOTS & ACCESSORIES =====
    traveler_boots: { id: 'traveler_boots', name: 'Leather Boots', icon: '🥾', category: 'equipment', rarity: 'common', stackable: false, value: 15, equipSlot: 'boots', bonus: { speedMult: 1.0 }, desc: 'Well-worn walking boots dusted with valley road.' },
    wayfinder_boots:{ id: 'wayfinder_boots', name: 'Wayfinder Boots', icon: '👢', category: 'equipment', rarity: 'rare', stackable: false, value: 75, buyPrice: 110, equipSlot: 'boots', bonus: { speedMult: 1.18 }, desc: 'Supple stitched travel boots that increase walking and sprint speed by 18%.' },
    memory_lens:    { id: 'memory_lens', name: 'Memory-Glass Lens', icon: '🔎', category: 'equipment', rarity: 'epic', stackable: false, value: 120, buyPrice: 180, equipSlot: 'charm', bonus: { revealSecrets: true, rareFishBonus: 0.1 }, desc: 'Reveals hidden shimmer trails, secret chests, and Echo resonance from farther away.' },

    // ===== FORAGEABLES & MATERIALS =====
    sunberry:       { id: 'sunberry', name: 'Sunberry Sprig', icon: '🍓', category: 'forage', rarity: 'common', stackable: true, value: 6, buyPrice: 14, usable: true, effect: 'stamina', desc: 'Sweet wild village berries warmed by spring sun.' },
    cherry_leaf:    { id: 'cherry_leaf', name: 'Cherry Tea Leaf', icon: '🌸', category: 'forage', rarity: 'common', stackable: true, value: 7, buyPrice: 16, desc: 'Fragrant blossom leaves prized for soothing valley tea.' },
    clover_blossom: { id: 'clover_blossom', name: 'Clover Blossom', icon: '🍀', category: 'forage', rarity: 'common', stackable: true, value: 6, desc: 'Four-petaled lucky meadow clover.' },
    honeycrisp:     { id: 'honeycrisp', name: 'Honeycrisp Apple', icon: '🍎', category: 'forage', rarity: 'common', stackable: true, value: 8, buyPrice: 18, usable: true, effect: 'stamina', desc: 'Crisp ruby apple from Starling Orchard.' },
    wild_honey:     { id: 'wild_honey', name: 'Golden Honeycomb', icon: '🍯', category: 'forage', rarity: 'uncommon', stackable: true, value: 14, buyPrice: 30, usable: true, effect: 'stamina', desc: 'Rich orchard honey harvested beside Bram’s hives.' },
    glowcap:        { id: 'glowcap', name: 'Glowcap Mushroom', icon: '🍄', category: 'forage', rarity: 'uncommon', stackable: true, value: 15, buyPrice: 34, desc: 'Luminous woodland fungus that hums softly after dusk.' },
    mossy_fern:     { id: 'mossy_fern', name: 'Mossy Fern', icon: '🌿', category: 'forage', rarity: 'common', stackable: true, value: 8, desc: 'Tender woodland frond used in herbal remedies.' },
    ridge_lavender: { id: 'ridge_lavender', name: 'Ridge Lavender', icon: '🪻', category: 'forage', rarity: 'uncommon', stackable: true, value: 14, buyPrice: 30, desc: 'Aromatic highland lavender from Belfry Ridge.' },
    seamist_mint:   { id: 'seamist_mint', name: 'Sea-Mist Mint', icon: '🌱', category: 'forage', rarity: 'uncommon', stackable: true, value: 13, desc: 'Cool breezy herb growing near the lighthouse terrace.' },
    cedar_wood:     { id: 'cedar_wood', name: 'Seasoned Cedar', icon: '🪵', category: 'material', rarity: 'common', stackable: true, value: 10, buyPrice: 22, desc: 'Fragrant timber ideal for woodworking and lures.' },
    glass_shard:    { id: 'glass_shard', name: 'Memory-Glass Shard', icon: '💎', category: 'material', rarity: 'rare', stackable: true, value: 32, desc: 'A warm translucent shard that holds faint whispers of the past.' },
    herb_seeds:     { id: 'herb_seeds', name: 'Valley Herb Seeds', icon: '🌰', category: 'seed', rarity: 'common', stackable: true, value: 5, buyPrice: 12, desc: 'Plant these in your cottage garden to grow fresh valley herbs.' },

    // ===== CONSUMABLES & CRAFTED GOODS =====
    spiced_cider:   { id: 'spiced_cider', name: 'Spiced Larkfen Cider', icon: '🍺', category: 'consumable', rarity: 'uncommon', stackable: true, value: 36, buyPrice: 55, usable: true, effect: 'speed_boost', desc: 'Warm orchard cider steeped with blossom leaf. Grants a joyful sprint boost and makes a beloved gift.' },
    grilled_trout:  { id: 'grilled_trout', name: 'Herb-Grilled Fish', icon: '🍳', category: 'consumable', rarity: 'uncommon', stackable: true, value: 32, usable: true, effect: 'stamina', desc: 'Crispy pan-seared valley fish seasoned with woodland herbs.' },
    herbal_remedy:  { id: 'herbal_remedy', name: 'Tessa’s Herbal Tonic', icon: '🧪', category: 'consumable', rarity: 'rare', stackable: true, value: 45, buyPrice: 68, usable: true, effect: 'calm', desc: 'Restores clarity and steadies your hand while reeling rare fish.' },
    honey_cake:     { id: 'honey_cake', name: 'Golden Honey Cake', icon: '🍰', category: 'consumable', rarity: 'rare', stackable: true, value: 48, usable: true, effect: 'gift_boost', desc: 'A fragrant orchard pastry adored by every villager in Larkfen.' },
    lantern_charm:  { id: 'lantern_charm', name: 'Refined Memory Charm', icon: '🏮', category: 'equipment', rarity: 'epic', stackable: false, value: 160, equipSlot: 'charm', bonus: { lanternRadius: 1.5, rareFishBonus: 0.15, forageBonus: 0.35 }, desc: 'Hand-crafted Memory-Glass charm combining warmth, insight, and luck.' },

    // ===== FISHING TREASURE DROPS =====
    memory_bottle:  { id: 'memory_bottle', name: 'Sealed Memory Bottle', icon: '🍾', category: 'keepsake', rarity: 'rare', stackable: true, value: 55, usable: true, effect: 'read_bottle', desc: 'A wax-sealed glass bottle fished from deep water. Use it to read a forgotten valley letter.' },
    sunken_locket:  { id: 'sunken_locket', name: 'Sunken Silver Locket', icon: '📿', category: 'keepsake', rarity: 'epic', stackable: true, value: 95, desc: 'An engraved silver locket recovered from the riverbed. Villagers or merchants treasure it.' },
  };

  // ===== 18 EXPANDED FISH SPECIES (Preserving ALL 6 v13 originals + 12 new!) =====
  const FISH_SPECIES = [
    // Village Dock & Creek
    { id: 'amber_minnow',    name: 'Amber Minnow',       regions: ['village','orchard'], rarity: 'common',    weight: 34, minCm: 8,  maxCm: 18,  minKg: 0.05, maxKg: 0.22, value: 10, diff: 0.22, color: '#f4b956', fin: '#d97b29', desc: 'A bright little minnow darting in golden sunlight along Larkfen Creek.' },
    { id: 'starling_trout',  name: 'Starling Trout',     regions: ['village','orchard'], rarity: 'uncommon',  weight: 24, minCm: 24, maxCm: 48,  minKg: 0.45, maxKg: 1.9,  value: 24, diff: 0.40, color: '#6ba8c9', fin: '#e89566', desc: 'Speckled silver trout named for the orchard birds that skim the water.' },
    { id: 'golden_koi',      name: 'Golden Koi',         regions: ['village'],           rarity: 'rare',      weight: 12, minCm: 36, maxCm: 68,  minKg: 1.2,  maxKg: 4.5,  value: 52, diff: 0.58, color: '#ffca45', fin: '#ff6f3c', desc: 'Beloved symbol of good fortune beneath Larkfen’s wooden dock.' },
    { id: 'creek_loach',     name: 'Banded Creek Loach', regions: ['village','orchard'], rarity: 'common',    weight: 28, minCm: 10, maxCm: 22,  minKg: 0.08, maxKg: 0.35, value: 12, diff: 0.26, color: '#a89268', fin: '#6e5c3e', desc: 'Bottom-dwelling whisker fish that loves mossy bridge pilings.' },
    { id: 'blossom_koi',     name: 'Blossom Koi',        regions: ['village','orchard'], rarity: 'epic',      weight: 6,  minCm: 44, maxCm: 76,  minKg: 1.8,  maxKg: 5.4,  value: 88, diff: 0.72, season: 'Spring', color: '#ff9ec2', fin: '#fff1f6', desc: 'Petal-patterned koi spotted only when cherry blossoms drift across the pond.' },
    // Whispering Woods · Lotus Lake
    { id: 'lotus_koi',       name: 'Lotus Koi',          regions: ['woods'],             rarity: 'rare',      weight: 14, minCm: 34, maxCm: 66,  minKg: 1.1,  maxKg: 4.1,  value: 54, diff: 0.56, color: '#ff8da1', fin: '#ffd166', desc: 'Glides calmly beneath pink lotus blossoms in Whispering Woods.' },
    { id: 'jade_perch',      name: 'Jade Perch',         regions: ['woods'],             rarity: 'common',    weight: 30, minCm: 18, maxCm: 36,  minKg: 0.3,  maxKg: 1.2,  value: 16, diff: 0.30, color: '#4cb888', fin: '#276b4c', desc: 'Emerald-scaled woodland perch with a crisp, lively tug.' },
    { id: 'moonlit_carp',    name: 'Moonlit Carp',       regions: ['woods'],             rarity: 'rare',      weight: 13, minCm: 40, maxCm: 74,  minKg: 1.6,  maxKg: 5.8,  value: 62, diff: 0.62, time: 'night', color: '#8db8f2', fin: '#d9ecff', desc: 'Shimmers like pale moonlight on calm night waters.' },
    { id: 'storm_pike',      name: 'Storm Pike',         regions: ['woods','village'],   rarity: 'epic',      weight: 7,  minCm: 56, maxCm: 98,  minKg: 2.8,  maxKg: 8.6,  value: 96, diff: 0.76, weather: 'Rain', color: '#58728a', fin: '#9bd4f5', desc: 'A fierce darting hunter that rises eagerly during valley rainstorms.' },
    { id: 'glassfin_ghost',  name: 'Glassfin Ghost',     regions: ['woods','belfry'],    rarity: 'epic',      weight: 6,  minCm: 28, maxCm: 52,  minKg: 0.6,  maxKg: 1.9,  value: 92, diff: 0.70, time: 'night', color: '#a5e8f5', fin: '#e8d4ff', desc: 'Nearly transparent fish said to swallow fallen sparks of Memory-Glass.' },
    // Belfry Spring & Orchard Creek
    { id: 'crimson_dace',    name: 'Crimson Dace',       regions: ['orchard','belfry'],  rarity: 'common',    weight: 28, minCm: 12, maxCm: 25,  minKg: 0.1,  maxKg: 0.4,  value: 14, diff: 0.28, color: '#e05a4f', fin: '#f7b267', desc: 'Swift red-striped creek fish flashing near stone waterfalls.' },
    { id: 'belfry_eel',      name: 'Silver Belfry Eel',  regions: ['belfry'],            rarity: 'uncommon',  weight: 20, minCm: 48, maxCm: 92,  minKg: 0.9,  maxKg: 3.2,  value: 34, diff: 0.48, color: '#8fa3b5', fin: '#c4d8e8', desc: 'Slender spring eel that curls beneath the stepping stones.' },
    { id: 'sunlit_sturgeon', name: 'Sunlit Sturgeon',    regions: ['belfry','village'],  rarity: 'epic',      weight: 5,  minCm: 85, maxCm: 148, minKg: 6.5,  maxKg: 19.0, value: 115, diff: 0.78, color: '#c4a86b', fin: '#f0d890', desc: 'Armored ancient swimmer that tests both rod and patience.' },
    // Legendary Valley Catch
    { id: 'lantern_leviathan', name: 'Lantern Leviathan', regions: ['village','woods','belfry'], rarity: 'legendary', weight: 2.5, minCm: 120, maxCm: 195, minKg: 14.0, maxKg: 34.0, value: 240, diff: 0.88, color: '#ffcf56', fin: '#9e6bff', desc: 'Mythic golden-violet koi-dragon whispered of by Old Finnegan. Its scales glow like an awakened valley lantern.' },
  ];

  // Register every fish species in ITEMS so fish are real stackable, sellable, cookable inventory items!
  for (const f of FISH_SPECIES) {
    ITEMS['fish_' + f.id] = {
      id: 'fish_' + f.id, fishId: f.id, name: f.name, icon: '🐟', category: 'fish',
      rarity: f.rarity, stackable: true, value: f.value, desc: f.desc, color: f.color
    };
  }

  // ===== CRAFTING & COOKING RECIPES =====
  const RECIPES = [
    { id: 'grilled_trout', name: 'Herb-Grilled Fish', out: 'grilled_trout', qty: 1, station: 'hearth', unlocked: true,  ingredients: [{ id: 'fish_amber_minnow', qty: 1 }, { id: 'mossy_fern', qty: 1 }], desc: 'Pan-sear any fresh fish with woodland fern.' },
    { id: 'spiced_cider',  name: 'Spiced Larkfen Cider', out: 'spiced_cider', qty: 2, station: 'cider', unlocked: false, ingredients: [{ id: 'honeycrisp', qty: 2 }, { id: 'cherry_leaf', qty: 1 }], desc: 'Press Orchard apples with cherry blossom leaf. Unlocked via Old Cider Recipe.' },
    { id: 'honey_cake',    name: 'Golden Honey Cake', out: 'honey_cake', qty: 1, station: 'hearth', unlocked: true,  ingredients: [{ id: 'wild_honey', qty: 1 }, { id: 'sunberry', qty: 1 }], desc: 'Sweet golden cake loved by all villagers.' },
    { id: 'herbal_remedy', name: 'Tessa’s Herbal Tonic', out: 'herbal_remedy', qty: 1, station: 'hearth', unlocked: true,  ingredients: [{ id: 'glowcap', qty: 1 }, { id: 'ridge_lavender', qty: 1 }], desc: 'Soothing woodland brew for steady fishing hands.' },
    { id: 'firefly_lure',  name: 'Firefly Lure', out: 'firefly_lure', qty: 2, station: 'hearth', unlocked: true,  ingredients: [{ id: 'cedar_wood', qty: 1 }, { id: 'glowcap', qty: 1 }], desc: 'Luminous handcrafted fishing lure.' },
    { id: 'lantern_charm', name: 'Refined Memory Charm', out: 'lantern_charm', qty: 1, station: 'hearth', unlocked: true,  ingredients: [{ id: 'glass_shard', qty: 2 }, { id: 'wild_honey', qty: 1 }], desc: 'Refined Memory-Glass talisman boosting lantern light, fishing, and gathering.' },
  ];

  // ===== MERCHANTS & SHOPS =====
  const SHOPS = {
    market: {
      id: 'market', name: 'Larkfen Market Stall', keeper: 'Pip', hours: [6, 21],
      greeting: 'Fresh valley goods, seeds, and travel gear! Sell your fish or forageables anytime.',
      stock: ['sunberry', 'honeycrisp', 'herb_seeds', 'cedar_wood', 'worm_bait', 'wayfinder_boots', 'memory_lens']
    },
    orchard_shop: {
      id: 'orchard_shop', name: 'Bram’s Apiary & Cider Stand', keeper: 'Bram', hours: [7, 20],
      greeting: 'Golden honey, crisp apples, and warm cider straight from Starling Orchard.',
      stock: ['wild_honey', 'honeycrisp', 'spiced_cider', 'herb_seeds']
    },
    tackle_shop: {
      id: 'tackle_shop', name: 'Finnegan’s Bait & Tackle', keeper: 'Old Finnegan', hours: [6, 22],
      greeting: 'Every angler needs the right rod and lure. Bring me tales of the Lantern Leviathan!',
      stock: ['worm_bait', 'firefly_lure', 'starlight_lure', 'riverglass_rod', 'starlight_rod']
    },
    herbal_shop: {
      id: 'herbal_shop', name: 'Tessa’s Woodland Remedies', keeper: 'Tessa', hours: [7, 21],
      greeting: 'Botanical tonics, luminous mushrooms, and ridge lavender gathered fresh.',
      stock: ['glowcap', 'ridge_lavender', 'herbal_remedy', 'herb_seeds']
    }
  };

  window.LARKFEN_DB = { RARITY, ITEMS, FISH_SPECIES, RECIPES, SHOPS };
})();
