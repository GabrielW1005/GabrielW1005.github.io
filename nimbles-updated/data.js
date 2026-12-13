export const TRAITS = [
 {
  "key": "size",
  "letter": "Z",
  "name": "Size",
  "names": [
   "Small",
   "Medium",
   "Large"
  ],
  "effect": "A larger body has more health and reserves, but needs more food and accelerates slowly."
 },
 {
  "key": "coat",
  "letter": "C",
  "name": "Coat",
  "names": [
   "Amber",
   "Moss",
   "Ice"
  ],
  "effect": "Shade and pigment together give nine coat colors. A match to the local ground or water shortens detection range. Seasons change the background."
 },
 {
  "key": "camo",
  "letter": "B",
  "name": "Camouflage",
  "names": [
   "None",
   "Blending",
   "Concealing"
  ],
  "effect": "Camouflage reduces detection and makes the body translucent. Moving weakens concealment, while eating or combat reveals the animal. Close threats can still detect it."
 },
 {
  "key": "fur",
  "letter": "F",
  "name": "Fur",
  "names": [
   "Sleek",
   "Soft",
   "Thick"
  ],
  "effect": "Thicker fur protects against cold but traps heat."
 },
 {
  "key": "legs",
  "letter": "L",
  "name": "Legs",
  "names": [
   "Short",
   "Long",
   "Swift"
  ],
  "effect": "Longer legs increase running speed and energy use."
 },
 {
  "key": "horns",
  "letter": "H",
  "name": "Horns",
  "names": [
   "None",
   "Small",
   "Large"
  ],
  "effect": "Visible ivory horns knock back nearby predators when defending."
 },
 {
  "key": "claws",
  "letter": "K",
  "name": "Claws",
  "names": [
   "None",
   "Sharp",
   "Long"
  ],
  "effect": "Claws improve hunting and defensive strikes."
 },
 {
  "key": "armor",
  "letter": "A",
  "name": "Armor",
  "names": [
   "None",
   "Light",
   "Plated"
  ],
  "effect": "Back plates reduce damage but slow movement."
 },
 {
  "key": "webbing",
  "letter": "W",
  "name": "Feet",
  "names": [
   "Paws",
   "Broad",
   "Webbed"
  ],
  "effect": "Webbed feet reduce the swimming slowdown."
 },
 {
  "key": "ears",
  "letter": "E",
  "name": "Ears",
  "names": [
   "Small",
   "Large",
   "Wide"
  ],
  "effect": "Large ears detect predators earlier and release heat."
 },
 {
  "key": "tail",
  "letter": "T",
  "name": "Tail",
  "names": [
   "Short",
   "Long",
   "Plume"
  ],
  "effect": "A longer tail helps a Nimble turn and evade attacks."
 },
 {
  "key": "fat",
  "letter": "S",
  "name": "Reserves",
  "names": [
   "Lean",
   "Sturdy",
   "Round"
  ],
  "effect": "Greater reserves reduce starvation damage but add weight."
 },
 {
  "key": "spines",
  "letter": "P",
  "name": "Spines",
  "names": [
   "None",
   "Quilled",
   "Armored quills"
  ],
  "effect": "Visible quills punish close attackers and add protection, but cost food and add weight.",
  "optional": true,
  "introduced": true
 },
 {
  "key": "venom",
  "letter": "V",
  "name": "Venom",
  "names": [
   "None",
   "Mild",
   "Potent"
  ],
  "effect": "A venomous bite leaves a short poison effect. Producing venom increases food needs.",
  "optional": true,
  "introduced": true
 },
 {
  "key": "sail",
  "letter": "D",
  "name": "Cooling sail",
  "names": [
   "None",
   "Low crest",
   "Broad sail"
  ],
  "effect": "A colorful dorsal sail releases heat, but increases water demand and loses warmth in the cold.",
  "optional": true,
  "introduced": true
 },
 {
  "key": "display",
  "letter": "O",
  "name": "Courtship ornament",
  "names": ["Subtle", "Bright", "Showy"],
  "effect": "Both sexes inherit the trait. Males develop a brighter ornament as they mature. A stronger display can attract a mate and draw a hunter’s attention.",
  "optional": true,
  "introduced": true
 }
];
export const HABITATS = [
 {
  "name": "Clover Meadow",
  "subtitle": "A gentle beginning",
  "desc": "A bright meadow with berry patches, wandering prey, and foxes on the prowl.",
  "ground": "#799866",
  "grass": "#4f7955",
  "water": "#75b5b8",
  "accent": "#f4cf94",
  "temp": 20,
  "trees": 40,
  "prey": [
   "beetle",
   "grasshopper",
   "rabbit",
   "songbird",
   "butterfly",
   "bee"
  ],
  "predators": [
   "fox",
   "hawk"
  ],
  "count": 5,
  "weather": [
   "clear",
   "rain",
   "storm"
  ],
  "goals": [
   [
    "forage",
    8,
    "Meals gathered"
   ],
   [
    "births",
    2,
    "Offspring born"
   ],
   [
    "elapsed",
    45,
    "Seconds in the wild"
   ]
  ],
  "flora": [
   "berry",
   "blueberry",
   "grass",
   "apple",
   "flower"
  ],
  "treeTypes": [
   "oak",
   "apple"
  ]
 },
 {
  "name": "Reed Marsh",
  "subtitle": "Life at the waterline",
  "desc": "Frogs and fish thrive among the reeds. Snakes lie in wait as heavy rain swells the water.",
  "ground": "#607e68",
  "grass": "#365c55",
  "water": "#547f89",
  "accent": "#cdbb8c",
  "temp": 17,
  "trees": 25,
  "prey": [
   "frog",
   "fish",
   "beetle",
   "glowtoad",
   "butterfly"
  ],
  "predators": [
   "snake",
   "fox",
   "croc"
  ],
  "count": 7,
  "weather": [
   "rain",
   "storm",
   "fog"
  ],
  "goals": [
   [
    "kills",
    4,
    "Prey captured"
   ],
   [
    "births",
    3,
    "Offspring born"
   ],
   [
    "weatherTime",
    25,
    "Seconds in harsh weather"
   ]
  ],
  "flora": [
   "berry",
   "grass",
   "flower",
   "mushroom"
  ],
  "treeTypes": [
   "oak",
   "palm"
  ]
 },
 {
  "name": "Pine Forest",
  "subtitle": "The pack awakens",
  "desc": "Under tall pines, wolves hunt together. Stay close to shelter and keep the colony fed.",
  "ground": "#576e59",
  "grass": "#365744",
  "water": "#658f98",
  "accent": "#cfba8f",
  "temp": 12,
  "trees": 100,
  "prey": [
   "rabbit",
   "beetle",
   "deer",
   "boar",
   "songbird"
  ],
  "predators": [
   "wolf",
   "fox",
   "owl"
  ],
  "count": 9,
  "weather": [
   "fog",
   "rain",
   "storm"
  ],
  "goals": [
   [
    "forage",
    20,
    "Meals gathered"
   ],
   [
    "births",
    4,
    "Offspring born"
   ],
   [
    "elapsed",
    80,
    "Seconds surviving the pack"
   ]
  ],
  "flora": [
   "blueberry",
   "berry",
   "mushroom",
   "apple",
   "flower",
   "grass"
  ],
  "treeTypes": [
   "pine",
   "oak",
   "apple"
  ]
 },
 {
  "name": "Windy Highlands",
  "subtitle": "Eyes in the sky",
  "desc": "Open hills leave Nimbles exposed to hawk swoops. Wind and cold reward speed and shelter.",
  "ground": "#93917a",
  "grass": "#657559",
  "water": "#799ea6",
  "accent": "#e4cfa1",
  "temp": 8,
  "trees": 18,
  "prey": [
   "rabbit",
   "grasshopper",
   "deer",
   "thornback"
  ],
  "predators": [
   "hawk",
   "wolf",
   "owl"
  ],
  "count": 10,
  "weather": [
   "storm",
   "fog",
   "clear"
  ],
  "goals": [
   [
    "defends",
    5,
    "Predators repelled"
   ],
   [
    "births",
    4,
    "Offspring born"
   ],
   [
    "elapsed",
    90,
    "Seconds on the highlands"
   ]
  ],
  "flora": [
   "blueberry",
   "grass",
   "mushroom",
   "berry"
  ],
  "treeTypes": [
   "pine",
   "oak"
  ]
 },
 {
  "name": "Thorn Scrub",
  "subtitle": "Every meal matters",
  "desc": "Dry brush hides snakes, and food recovers slowly in the heat. Sleek coats and large ears help.",
  "ground": "#ad936b",
  "grass": "#81744e",
  "water": "#7a9d9b",
  "accent": "#ecd3a2",
  "temp": 32,
  "trees": 22,
  "prey": [
   "grasshopper",
   "rabbit",
   "beetle",
   "boar"
  ],
  "predators": [
   "snake",
   "fox",
   "hawk"
  ],
  "count": 11,
  "weather": [
   "heat",
   "clear",
   "storm"
  ],
  "goals": [
   [
    "kills",
    8,
    "Prey captured"
   ],
   [
    "births",
    4,
    "Offspring born"
   ],
   [
    "weatherTime",
    40,
    "Seconds in harsh weather"
   ]
  ],
  "flora": [
   "succulent",
   "grass",
   "berry",
   "flower"
  ],
  "treeTypes": [
   "acacia",
   "palm"
  ]
 },
 {
  "name": "River Delta",
  "subtitle": "A shifting shoreline",
  "desc": "Rich fishing grounds draw crocodiles. Webbed feet help Nimbles cross flooded ground.",
  "ground": "#6c8b75",
  "grass": "#416b58",
  "water": "#538d9d",
  "accent": "#dcd3a1",
  "temp": 25,
  "trees": 55,
  "prey": [
   "fish",
   "frog",
   "beetle",
   "songbird",
   "bee"
  ],
  "predators": [
   "croc",
   "snake",
   "hawk"
  ],
  "count": 12,
  "weather": [
   "rain",
   "storm",
   "fog"
  ],
  "goals": [
   [
    "kills",
    10,
    "Prey captured"
   ],
   [
    "births",
    5,
    "Offspring born"
   ],
   [
    "weatherTime",
    45,
    "Seconds in harsh weather"
   ]
  ],
  "flora": [
   "berry",
   "banana",
   "grass",
   "flower"
  ],
  "treeTypes": [
   "palm",
   "banana",
   "oak"
  ]
 },
 {
  "name": "Snow Valley",
  "subtitle": "The long white season",
  "desc": "Snow quiets the valley while wolves track the colony. Thick fur slows heat loss.",
  "ground": "#c6d9d5",
  "grass": "#91aaa1",
  "water": "#7dabbc",
  "accent": "#e9dbbc",
  "temp": -8,
  "trees": 50,
  "prey": [
   "rabbit",
   "beetle",
   "fish",
   "deer",
   "thornback"
  ],
  "predators": [
   "wolf",
   "owl",
   "fox"
  ],
  "count": 13,
  "weather": [
   "snow",
   "snow",
   "clear"
  ],
  "goals": [
   [
    "forage",
    25,
    "Meals gathered"
   ],
   [
    "births",
    5,
    "Offspring born"
   ],
   [
    "weatherTime",
    60,
    "Seconds in harsh weather"
   ]
  ],
  "flora": [
   "blueberry",
   "grass",
   "mushroom",
   "berry"
  ],
  "treeTypes": [
   "frost",
   "pine"
  ]
 },
 {
  "name": "Ember Basin",
  "subtitle": "Beyond the heat haze",
  "desc": "Dark stones radiate heat. Seek shade, hunt beetles, and watch the circling hawks.",
  "ground": "#8e7865",
  "grass": "#645d4c",
  "water": "#729f9f",
  "accent": "#f3ba83",
  "temp": 37,
  "trees": 15,
  "prey": [
   "beetle",
   "grasshopper",
   "thornback",
   "boar"
  ],
  "predators": [
   "hawk",
   "snake",
   "gloamhound"
  ],
  "count": 14,
  "weather": [
   "heat",
   "storm",
   "heat"
  ],
  "goals": [
   [
    "kills",
    12,
    "Prey captured"
   ],
   [
    "defends",
    8,
    "Predators repelled"
   ],
   [
    "elapsed",
    110,
    "Seconds in the basin"
   ]
  ],
  "flora": [
   "succulent",
   "grass",
   "berry",
   "mushroom"
  ],
  "treeTypes": [
   "acacia",
   "lantern"
  ]
 },
 {
  "name": "Night Jungle",
  "subtitle": "Movement in the mist",
  "desc": "Dense vegetation hides ambushes. Large ears detect threats before they emerge from the fog.",
  "ground": "#456858",
  "grass": "#274c43",
  "water": "#467782",
  "accent": "#c6c287",
  "temp": 27,
  "trees": 120,
  "prey": [
   "frog",
   "beetle",
   "grasshopper",
   "monkey",
   "parrot",
   "glowtoad"
  ],
  "predators": [
   "snake",
   "tiger",
   "croc"
  ],
  "count": 15,
  "weather": [
   "fog",
   "storm",
   "rain"
  ],
  "goals": [
   [
    "kills",
    14,
    "Prey captured"
   ],
   [
    "births",
    6,
    "Offspring born"
   ],
   [
    "elapsed",
    120,
    "Seconds in the jungle"
   ]
  ],
  "flora": [
   "banana",
   "berry",
   "mushroom",
   "flower",
   "grass"
  ],
  "treeTypes": [
   "banana",
   "palm",
   "lantern"
  ]
 },
 {
  "name": "Wild Frontier",
  "subtitle": "A world in balance",
  "desc": "A changing wilderness where grazers, omnivores, birds, and several hunters share finite food and water.",
  "ground": "#728776",
  "grass": "#446650",
  "water": "#679aa8",
  "accent": "#dec499",
  "temp": 16,
  "trees": 70,
  "prey": [
   "rabbit",
   "fish",
   "frog",
   "grasshopper",
   "beetle",
   "deer",
   "boar",
   "songbird",
   "thornback"
  ],
  "predators": [
   "wolf",
   "fox",
   "hawk",
   "snake",
   "croc",
   "gloamhound"
  ],
  "count": 18,
  "weather": [
   "clear",
   "storm",
   "snow",
   "heat",
   "fog"
  ],
  "goals": [
   [
    "births",
    8,
    "Offspring born"
   ],
   [
    "kills",
    18,
    "Prey captured"
   ],
   [
    "weatherTime",
    80,
    "Seconds in harsh weather"
   ]
  ],
  "flora": [
   "berry",
   "blueberry",
   "grass",
   "apple",
   "banana",
   "mushroom",
   "flower",
   "succulent"
  ],
  "treeTypes": [
   "oak",
   "pine",
   "apple",
   "acacia"
  ]
 },
 {
  "name": "Canopy Orchard",
  "subtitle": "Fruit among the branches",
  "desc": "Apple crowns and banana leaves attract monkeys and parrots. Bees sustain fruit growth while tigers stalk the orchard edge.",
  "ground": "#80946c",
  "grass": "#477650",
  "water": "#69a7af",
  "accent": "#f1c974",
  "temp": 26,
  "trees": 100,
  "prey": [
   "monkey",
   "parrot",
   "songbird",
   "bee",
   "butterfly",
   "boar"
  ],
  "predators": [
   "tiger",
   "owl",
   "snake"
  ],
  "flora": [
   "apple",
   "banana",
   "berry",
   "flower",
   "grass",
   "mushroom"
  ],
  "treeTypes": [
   "apple",
   "banana",
   "oak",
   "palm"
  ],
  "count": 15,
  "weather": [
   "rain",
   "clear",
   "storm",
   "fog"
  ],
  "goals": [
   [
    "forage",
    28,
    "Meals gathered"
   ],
   [
    "wildBirths",
    4,
    "Wild offspring observed"
   ],
   [
    "elapsed",
    120,
    "Seconds in the orchard"
   ]
  ]
 },
 {
  "name": "Crystal Grotto",
  "subtitle": "Life in a quiet glow",
  "desc": "Lantern trees and edible glowcaps light a cool fictional cavern. Glowtoads and thornbacks feed while gloamhounds listen in the mist.",
  "ground": "#6b7690",
  "grass": "#526b79",
  "water": "#759cc1",
  "accent": "#d5b7ee",
  "temp": 11,
  "trees": 55,
  "prey": [
   "glowtoad",
   "thornback",
   "beetle",
   "butterfly"
  ],
  "predators": [
   "gloamhound",
   "owl",
   "snake"
  ],
  "flora": [
   "mushroom",
   "blueberry",
   "grass",
   "flower"
  ],
  "treeTypes": [
   "lantern",
   "pine"
  ],
  "count": 16,
  "weather": [
   "fog",
   "clear",
   "rain"
  ],
  "goals": [
   [
    "forage",
    24,
    "Meals gathered"
   ],
   [
    "births",
    5,
    "Offspring born"
   ],
   [
    "defends",
    7,
    "Hunters repelled"
   ]
  ]
 },
 {
  "name": "Sunlit Savanna",
  "subtitle": "Herds beneath flat crowns",
  "desc": "Acacias shade grazing deer and boars. Succulents hold water, grass is quickly cropped, and striped hunters wait beyond the herd.",
  "ground": "#b7a36b",
  "grass": "#7d914b",
  "water": "#7ca6a0",
  "accent": "#f0d78d",
  "temp": 31,
  "trees": 35,
  "prey": [
   "deer",
   "boar",
   "grasshopper",
   "songbird",
   "bee",
   "thornback"
  ],
  "predators": [
   "tiger",
   "hawk",
   "gloamhound"
  ],
  "flora": [
   "grass",
   "succulent",
   "berry",
   "flower"
  ],
  "treeTypes": [
   "acacia",
   "palm",
   "oak"
  ],
  "count": 17,
  "weather": [
   "heat",
   "clear",
   "rain",
   "storm"
  ],
  "goals": [
   [
    "births",
    5,
    "Offspring born"
   ],
   [
    "weatherTime",
    55,
    "Seconds in harsh weather"
   ],
   [
    "elapsed",
    140,
    "Seconds on the savanna"
   ]
  ]
 }
];
export const ANIMALS = {
 "fox": {
  "name": "Fox",
  "role": "predator",
  "speed": 66,
  "hp": 65,
  "damage": 12,
  "range": 330,
  "desc": "Singles out young or isolated Nimbles. Fast, but wary of horns.",
  "maturity": 255,
  "energy": 27,
  "pollinator": false,
  "bird": false,
  "aquatic": false,
  "menu": [
   "rabbit",
   "frog",
   "beetle",
   "grasshopper",
   "songbird",
   "parrot",
   "monkey",
   "glowtoad",
   "butterfly",
   "bee"
  ],
  "diet": "carnivore",
  "shape": "fox",
  "mass": 1.4,
  "lifespan": 900,
  "gestation": 12,
  "recovery": 85
 },
 "wolf": {
  "name": "Wolf",
  "role": "predator",
  "speed": 72,
  "hp": 100,
  "damage": 16,
  "range": 430,
  "desc": "Pack hunter. Nearby wolves converge on a chase.",
  "maturity": 300,
  "energy": 27,
  "pollinator": false,
  "bird": false,
  "aquatic": false,
  "menu": [
   "rabbit",
   "frog",
   "deer",
   "boar",
   "monkey",
   "thornback",
   "songbird",
   "glowtoad"
  ],
  "diet": "carnivore",
  "shape": "wolf",
  "mass": 2.8,
  "lifespan": 1050,
  "gestation": 14,
  "recovery": 85
 },
 "hawk": {
  "name": "Hawk",
  "role": "predator",
  "speed": 90,
  "hp": 55,
  "damage": 14,
  "range": 450,
  "desc": "Circles overhead, then dives. Watch its shadow and seek a refuge.",
  "maturity": 240,
  "energy": 27,
  "pollinator": false,
  "bird": true,
  "aquatic": false,
  "menu": [
   "rabbit",
   "frog",
   "grasshopper",
   "songbird",
   "parrot",
   "butterfly",
   "bee",
   "glowtoad"
  ],
  "diet": "carnivore",
  "shape": "raptor",
  "mass": 0.7,
  "lifespan": 1000,
  "gestation": 12,
  "recovery": 85
 },
 "snake": {
  "name": "Snake",
  "role": "predator",
  "speed": 48,
  "hp": 50,
  "damage": 15,
  "range": 210,
  "desc": "Waits near vegetation, then makes a short ambush strike.",
  "maturity": 225,
  "energy": 27,
  "pollinator": false,
  "bird": false,
  "aquatic": false,
  "menu": [
   "frog",
   "rabbit",
   "beetle",
   "songbird",
   "glowtoad",
   "butterfly"
  ],
  "diet": "carnivore",
  "shape": "snake",
  "mass": 0.5,
  "lifespan": 950,
  "gestation": 10,
  "recovery": 85
 },
 "croc": {
  "name": "Crocodile",
  "role": "predator",
  "speed": 52,
  "hp": 130,
  "damage": 22,
  "range": 230,
  "desc": "Stays close to water. Very dangerous at the shoreline.",
  "maturity": 330,
  "energy": 27,
  "pollinator": false,
  "bird": false,
  "aquatic": true,
  "menu": [
   "fish",
   "frog",
   "rabbit",
   "deer",
   "boar",
   "monkey",
   "glowtoad"
  ],
  "diet": "carnivore",
  "shape": "croc",
  "mass": 5,
  "lifespan": 1200,
  "gestation": 14,
  "recovery": 85
 },
 "beetle": {
  "name": "Beetle",
  "role": "prey",
  "speed": 24,
  "hp": 12,
  "energy": 18,
  "desc": "Slow clustered prey. Even short claws are useful.",
  "maturity": 135,
  "damage": 3,
  "range": 165,
  "pollinator": false,
  "bird": false,
  "aquatic": false,
  "menu": [],
  "diet": "herbivore",
  "shape": "beetle",
  "mass": 0.035,
  "lifespan": 390,
  "gestation": 6,
  "recovery": 55,
  "foods": [
   "grass",
   "mushroom",
   "berry"
  ]
 },
 "grasshopper": {
  "name": "Grasshopper",
  "role": "prey",
  "speed": 62,
  "hp": 10,
  "energy": 16,
  "desc": "Jumps away from approaching hunters.",
  "maturity": 120,
  "damage": 3,
  "range": 165,
  "pollinator": false,
  "bird": false,
  "aquatic": false,
  "menu": [],
  "diet": "herbivore",
  "shape": "grasshopper",
  "mass": 0.025,
  "lifespan": 360,
  "gestation": 6,
  "recovery": 55,
  "foods": [
   "grass",
   "flower",
   "berry"
  ]
 },
 "rabbit": {
  "name": "Rabbit",
  "role": "prey",
  "speed": 84,
  "hp": 32,
  "energy": 32,
  "desc": "Fast zigzag escape. Longer claws improve the chance of a catch.",
  "maturity": 225,
  "damage": 3,
  "range": 165,
  "pollinator": false,
  "bird": false,
  "aquatic": false,
  "menu": [],
  "diet": "herbivore",
  "shape": "rabbit",
  "mass": 0.45,
  "lifespan": 570,
  "gestation": 10,
  "recovery": 55,
  "foods": [
   "grass",
   "berry",
   "blueberry",
   "flower",
   "apple"
  ]
 },
 "fish": {
  "name": "Fish",
  "role": "prey",
  "speed": 46,
  "hp": 15,
  "energy": 24,
  "desc": "Stays in ponds. Webbed feet help Nimbles reach it.",
  "maturity": 225,
  "damage": 3,
  "range": 165,
  "pollinator": false,
  "bird": false,
  "aquatic": true,
  "menu": [],
  "diet": "omnivore",
  "shape": "fish",
  "mass": 0.12,
  "lifespan": 600,
  "gestation": 8,
  "recovery": 55
 },
 "frog": {
  "name": "Frog",
  "role": "prey",
  "speed": 47,
  "hp": 16,
  "energy": 22,
  "desc": "Hops between reeds and water.",
  "maturity": 225,
  "damage": 3,
  "range": 165,
  "pollinator": false,
  "bird": false,
  "aquatic": true,
  "menu": [
   "beetle",
   "grasshopper",
   "bee",
   "butterfly"
  ],
  "diet": "carnivore",
  "shape": "frog",
  "mass": 0.1,
  "lifespan": 660,
  "gestation": 8,
  "recovery": 55
 },
 "monkey": {
  "maturity": 300,
  "pollinator": false,
  "bird": false,
  "flying": false,
  "aquatic": false,
  "menu": [
   "beetle",
   "grasshopper",
   "bee",
   "butterfly"
  ],
  "foods": [
   "banana",
   "apple",
   "berry",
   "blueberry",
   "flower"
  ],
  "name": "Canopy monkey",
  "role": "prey",
  "diet": "omnivore",
  "shape": "monkey",
  "speed": 73,
  "hp": 44,
  "damage": 6,
  "range": 220,
  "energy": 35,
  "mass": 0.85,
  "lifespan": 820,
  "gestation": 12,
  "recovery": 65,
  "arboreal": true,
  "desc": "A quick fruit and insect eater with grasping paws and a curling tail. It competes for orchard food."
 },
 "songbird": {
  "maturity": 225,
  "pollinator": false,
  "bird": true,
  "flying": false,
  "aquatic": false,
  "menu": [
   "beetle",
   "grasshopper",
   "bee",
   "butterfly"
  ],
  "foods": [
   "berry",
   "blueberry",
   "apple",
   "flower"
  ],
  "name": "Songbird",
  "role": "prey",
  "diet": "omnivore",
  "shape": "songbird",
  "speed": 89,
  "hp": 17,
  "damage": 3,
  "range": 230,
  "energy": 20,
  "mass": 0.06,
  "lifespan": 480,
  "gestation": 8,
  "recovery": 45,
  "desc": "A small fluttering bird that eats fruit and insects and flees quickly from hunters."
 },
 "parrot": {
  "maturity": 240,
  "pollinator": false,
  "bird": true,
  "flying": false,
  "aquatic": false,
  "menu": [],
  "foods": [
   "banana",
   "apple",
   "berry",
   "blueberry",
   "flower"
  ],
  "name": "Orchard parrot",
  "role": "prey",
  "diet": "herbivore",
  "shape": "parrot",
  "speed": 77,
  "hp": 27,
  "damage": 4,
  "range": 230,
  "energy": 28,
  "mass": 0.15,
  "lifespan": 780,
  "gestation": 10,
  "recovery": 60,
  "desc": "Bright wing feathers and a curved beak identify this warm-climate fruit eater."
 },
 "deer": {
  "maturity": 285,
  "pollinator": false,
  "bird": false,
  "flying": false,
  "aquatic": false,
  "menu": [],
  "foods": [
   "grass",
   "berry",
   "blueberry",
   "apple",
   "flower"
  ],
  "name": "Meadow deer",
  "role": "prey",
  "diet": "herbivore",
  "shape": "deer",
  "speed": 94,
  "hp": 65,
  "damage": 8,
  "range": 250,
  "energy": 48,
  "mass": 1.8,
  "lifespan": 880,
  "gestation": 14,
  "recovery": 75,
  "desc": "A long-legged grazer. Its fast escape helps it survive, while growing herds deplete plants."
 },
 "boar": {
  "maturity": 255,
  "pollinator": false,
  "bird": false,
  "flying": false,
  "aquatic": false,
  "menu": [
   "beetle",
   "grasshopper"
  ],
  "foods": [
   "mushroom",
   "apple",
   "berry",
   "grass",
   "succulent"
  ],
  "name": "Wild boar",
  "role": "prey",
  "diet": "omnivore",
  "shape": "boar",
  "speed": 58,
  "hp": 82,
  "damage": 10,
  "range": 180,
  "energy": 47,
  "mass": 2.1,
  "lifespan": 790,
  "gestation": 12,
  "recovery": 65,
  "defenseDamage": 6,
  "desc": "A sturdy omnivore with a heavy snout and tusks. Close attacks can provoke a counterstrike."
 },
 "butterfly": {
  "maturity": 120,
  "pollinator": true,
  "bird": false,
  "flying": true,
  "aquatic": false,
  "menu": [],
  "foods": [
   "flower"
  ],
  "name": "Nectar butterfly",
  "role": "prey",
  "diet": "herbivore",
  "shape": "butterfly",
  "speed": 48,
  "hp": 7,
  "damage": 0,
  "range": 150,
  "energy": 9,
  "mass": 0.008,
  "lifespan": 330,
  "gestation": 6,
  "recovery": 35,
  "desc": "Broad patterned wings carry it among nectar flowers. Pollination supports nearby fruit regrowth."
 },
 "bee": {
  "maturity": 120,
  "pollinator": true,
  "bird": false,
  "flying": true,
  "aquatic": false,
  "menu": [],
  "foods": [
   "flower"
  ],
  "name": "Orchard bee",
  "role": "prey",
  "diet": "herbivore",
  "shape": "bee",
  "speed": 56,
  "hp": 9,
  "damage": 4,
  "range": 165,
  "energy": 10,
  "mass": 0.01,
  "lifespan": 345,
  "gestation": 6,
  "recovery": 35,
  "venom": 1,
  "defenseDamage": 2,
  "desc": "A striped nectar visitor with small beating wings. It pollinates fruiting plants and can sting in defense."
 },
 "tiger": {
  "maturity": 315,
  "pollinator": false,
  "bird": false,
  "flying": false,
  "aquatic": false,
  "menu": [
   "deer",
   "boar",
   "monkey",
   "rabbit",
   "parrot",
   "thornback",
   "glowtoad"
  ],
  "foods": [
   "berry",
   "blueberry",
   "grass",
   "apple",
   "banana",
   "mushroom",
   "flower",
   "succulent"
  ],
  "name": "Striped tiger",
  "role": "predator",
  "diet": "carnivore",
  "shape": "tiger",
  "speed": 79,
  "hp": 124,
  "damage": 22,
  "range": 390,
  "energy": 60,
  "mass": 3.6,
  "lifespan": 1040,
  "gestation": 16,
  "recovery": 95,
  "desc": "A powerful striped hunter that targets larger prey. Its large body requires successful meals."
 },
 "owl": {
  "maturity": 240,
  "pollinator": false,
  "bird": true,
  "flying": false,
  "aquatic": false,
  "menu": [
   "rabbit",
   "songbird",
   "parrot",
   "frog",
   "glowtoad",
   "beetle",
   "grasshopper"
  ],
  "foods": [
   "berry",
   "blueberry",
   "grass",
   "apple",
   "banana",
   "mushroom",
   "flower",
   "succulent"
  ],
  "name": "Dusk owl",
  "role": "predator",
  "diet": "carnivore",
  "shape": "owl",
  "speed": 81,
  "hp": 58,
  "damage": 14,
  "range": 425,
  "energy": 32,
  "mass": 0.6,
  "lifespan": 960,
  "gestation": 12,
  "recovery": 80,
  "nocturnal": true,
  "desc": "A broad-faced raptor with soft wingbeats and a rotating gaze, well suited to dim forest and cave habitats."
 },
 "thornback": {
  "maturity": 270,
  "pollinator": false,
  "bird": false,
  "flying": false,
  "aquatic": false,
  "menu": [],
  "foods": [
   "grass",
   "mushroom",
   "succulent",
   "berry"
  ],
  "name": "Thornback",
  "role": "prey",
  "diet": "herbivore",
  "shape": "thornback",
  "speed": 41,
  "hp": 102,
  "damage": 8,
  "range": 180,
  "energy": 43,
  "mass": 2.4,
  "lifespan": 910,
  "gestation": 14,
  "recovery": 75,
  "spines": 2,
  "defenseDamage": 8,
  "fictional": true,
  "desc": "A fictional six-footed grazer with a fan of defensive quills. Its protection trades speed for safety."
 },
 "gloamhound": {
  "maturity": 285,
  "pollinator": false,
  "bird": false,
  "flying": false,
  "aquatic": false,
  "menu": [
   "glowtoad",
   "thornback",
   "rabbit",
   "boar",
   "monkey",
   "deer",
   "songbird"
  ],
  "foods": [
   "berry",
   "blueberry",
   "grass",
   "apple",
   "banana",
   "mushroom",
   "flower",
   "succulent"
  ],
  "name": "Gloamhound",
  "role": "predator",
  "diet": "carnivore",
  "shape": "gloamhound",
  "speed": 83,
  "hp": 92,
  "damage": 17,
  "range": 350,
  "energy": 44,
  "mass": 2.3,
  "lifespan": 930,
  "gestation": 14,
  "recovery": 90,
  "fictional": true,
  "desc": "A fictional dusk hunter with oversized ears, luminous flank markings, and a long balancing tail."
 },
 "glowtoad": {
  "maturity": 225,
  "pollinator": false,
  "bird": false,
  "flying": false,
  "aquatic": true,
  "menu": [
   "beetle",
   "grasshopper",
   "bee",
   "butterfly"
  ],
  "foods": [
   "mushroom",
   "flower",
   "berry"
  ],
  "name": "Glowtoad",
  "role": "prey",
  "diet": "omnivore",
  "shape": "glowtoad",
  "speed": 52,
  "hp": 25,
  "damage": 4,
  "range": 190,
  "energy": 25,
  "mass": 0.16,
  "lifespan": 610,
  "gestation": 8,
  "recovery": 50,
  "fictional": true,
  "glow": true,
  "desc": "A fictional hopping amphibian with a luminous throat pouch. Its bright pulse makes feeding and escape visible."
 }
};
export const PLANTS = {
 "berry": {
  "name": "Red berry bush",
  "capacity": 9,
  "nutrition": 20,
  "regrowth": 0.009,
  "waterGain": 2,
  "color": "#cf5f54",
  "leafColor": "#65864d",
  "diets": [
   "herbivore",
   "omnivore"
  ],
  "pollinated": true,
  "effect": "Reliable fruit shared by Nimbles and wild fruit eaters."
 },
 "blueberry": {
  "name": "Blueberry thicket",
  "capacity": 8,
  "nutrition": 18,
  "regrowth": 0.011,
  "waterGain": 3,
  "color": "#6377bc",
  "leafColor": "#63816c",
  "diets": [
   "herbivore",
   "omnivore"
  ],
  "pollinated": true,
  "effect": "Moist berries grow on dense low shrubs and recover a little faster."
 },
 "grass": {
  "name": "Meadow grass",
  "capacity": 8,
  "nutrition": 11,
  "regrowth": 0.016,
  "waterGain": 1,
  "color": "#88a956",
  "leafColor": "#668b4e",
  "diets": [
   "herbivore",
   "omnivore"
  ],
  "pollinated": false,
  "effect": "Fast regrowth supports grazers, but each bite provides less energy than fruit."
 },
 "apple": {
  "name": "Apple tree",
  "capacity": 12,
  "nutrition": 25,
  "regrowth": 0.006,
  "waterGain": 4,
  "color": "#dd6752",
  "leafColor": "#6d9758",
  "diets": [
   "herbivore",
   "omnivore"
  ],
  "pollinated": true,
  "tree": true,
  "effect": "Large fruit gives a rich meal, but trees replace apples slowly."
 },
 "banana": {
  "name": "Banana grove",
  "capacity": 10,
  "nutrition": 26,
  "regrowth": 0.0065,
  "waterGain": 3,
  "color": "#f3cc58",
  "leafColor": "#50935c",
  "diets": [
   "herbivore",
   "omnivore"
  ],
  "pollinated": false,
  "tree": true,
  "effect": "Energy-rich tropical fruit attracts monkeys, parrots, and fruit-eating Nimbles."
 },
 "mushroom": {
  "name": "Glowcap mushrooms",
  "capacity": 7,
  "nutrition": 16,
  "regrowth": 0.01,
  "waterGain": 2,
  "color": "#b196c9",
  "leafColor": "#8e78ad",
  "diets": [
   "herbivore",
   "omnivore"
  ],
  "pollinated": false,
  "effect": "Fictional edible fungi offer modest food in shaded groves and crystal caverns."
 },
 "flower": {
  "name": "Nectar flowers",
  "capacity": 6,
  "nutrition": 13,
  "regrowth": 0.013,
  "waterGain": 2,
  "color": "#e9b3c5",
  "leafColor": "#749357",
  "diets": [
   "herbivore",
   "omnivore"
  ],
  "pollinated": true,
  "effect": "Nectar feeds bees and butterflies; their visits help nearby fruiting plants regrow."
 },
 "succulent": {
  "name": "Water-storing succulent",
  "capacity": 6,
  "nutrition": 12,
  "regrowth": 0.006,
  "waterGain": 8,
  "color": "#dcb576",
  "leafColor": "#7eaa86",
  "diets": [
   "herbivore",
   "omnivore"
  ],
  "pollinated": true,
  "effect": "A small desert meal stores useful water but recovers slowly."
 }
};
export const TREE_TYPES = {
 "oak": {
  "name": "Broadleaf oak",
  "color": "#719455",
  "bark": "#7b6651",
  "shape": "round",
  "effect": "A broad seasonal crown distinguishes temperate woodland."
 },
 "pine": {
  "name": "Needle pine",
  "color": "#4f795d",
  "bark": "#7c6b54",
  "shape": "conifer",
  "effect": "Layered evergreen needles remain visible through winter."
 },
 "apple": {
  "name": "Apple tree",
  "color": "#6d9758",
  "bark": "#8a6c50",
  "fruitColor": "#dd6752",
  "shape": "fruit",
  "effect": "A branching crown carries red apples where the edible tree resource grows."
 },
 "banana": {
  "name": "Banana palm",
  "color": "#50935c",
  "bark": "#9d9561",
  "fruitColor": "#f3cc58",
  "shape": "banana",
  "effect": "Long tropical leaves and hanging yellow fruit mark warm groves."
 },
 "palm": {
  "name": "Fan palm",
  "color": "#58946d",
  "bark": "#a28a66",
  "shape": "palm",
  "effect": "A tall curved trunk supports a fan of long leaves."
 },
 "acacia": {
  "name": "Flat-top acacia",
  "color": "#8c9e58",
  "bark": "#837258",
  "shape": "flat",
  "effect": "A spreading flat crown is characteristic of the savanna landscape."
 },
 "frost": {
  "name": "Frost fir",
  "color": "#a1c6c4",
  "bark": "#7d9392",
  "shape": "frost",
  "effect": "Pale needles and snow-tipped branches stand out in freezing habitats."
 },
 "lantern": {
  "name": "Lantern tree",
  "color": "#8e92ba",
  "bark": "#697489",
  "fruitColor": "#f0d685",
  "shape": "lantern",
  "effect": "A fictional cave tree bears softly glowing lantern-shaped growths."
 }
};
export const DIETS = [{id:'herbivore',name:'Herbivore',description:'Plant foods and edible fungi; efficient grazing and fruit use, but no energy from meat.'},{id:'carnivore',name:'Carnivore',description:'Animal food only; built-in hunting teeth, with claws and speed improving catches.'},{id:'omnivore',name:'Omnivore',description:'Both plant and animal food; flexible meals with lower specialization.'}];
export function geneLevel(e,key){
 const pair=e.genes?.[key];
 return (pair?.[0]??0)+(pair?.[1]??0);
}
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function rng(seed){let t=seed>>>0;return()=>{t+=0x6D2B79F5;let n=Math.imul(t^t>>>15,t|1);n^=n+Math.imul(n^n>>>7,n|61);return((n^n>>>14)>>>0)/4294967296;};}

export const SEASONS = [
 {name:'Spring',temperature:0,food:1.25,breeding:1},
 {name:'Summer',temperature:9,food:1.05,breeding:.8},
 {name:'Autumn',temperature:-4,food:.72,breeding:.65},
 {name:'Winter',temperature:-13,food:.35,breeding:.3}
];
export const SEASON_LENGTH=120;
