# Nimbles Updated — Living Ecosystems

Live game: https://gabrielw1005.github.io/nimbles-updated/

This self-contained browser game is served from the existing GitHub Pages repository. The original Reproduction Survival game and other app folders are independent. There are no external runtime libraries or account requirements.

## Starting and exploring

New expedition setup offers all thirteen habitats, three survival difficulties, herbivore/carnivore/omnivore founders, diet- and biome-based recommendations, and custom shared female/male starting genomes. Coat color is free; other starting trait levels have an eight-point budget. A setup draft does not replace a saved lineage until Begin expedition. Canopy Orchard, Crystal Grotto, and Sunlit Savanna add distinct communities to the original ten environments.

New regions are 6400 × 4400, four times the previous map area. Only the founding area is revealed. Living Nimbles reveal terrain as they travel; camera movement and wildlife do not. Explored terrain is remembered while animals outside current colony sight are hidden. Scout frontier gives one Nimble an exploration destination, with danger and urgent hunger/thirst taking priority. WASD/arrows pan the camera; dragging, zooming, click-to-move, dash, defense, and follow remain available.

Eight landmarks and rotating field studies award research points. Studies can be changed, continue after all ground is mapped, and track meals, offspring, weather, drinking, defense, and wildlife reproduction. Journal shows discoveries and goals. Colony lists every living Nimble for inspection. Travel begins a new region and preserves the surviving lineage, pending Nimble offspring, seasons, and research.

## Breeding and life cycles

The inspector and mate picker use the same readiness rules as conception: health, food, water, maturity, recovery, fertile windows, compatible partners, pregnancy, elder stage, colony capacity, and reserved birth spaces. Canceled or broken courtships clear both partners. Corpses do not occupy birth capacity. Pending Nimble and wildlife pregnancies reserve space against other population growth.

Every animal has a finite lifespan, maturity, reproductive recovery, gestation, and inheritance. Wild offspring develop before birth and inherit paired alleles from surviving parents, with random mutations. Natural aging and death free capacity for following generations. Old saves gain lifespans with a fertile grace period; existing lifespans remain unchanged.

Sexual inheritance selects one allele from each parent. Asexual budding copies one parent except mutations. Periodic research unlocks traits and abilities with per-adaptation tiers, without the previous total eighteen-level stop. Retuning an unlocked trait costs one point at an opportunity and changes only future offspring: for example, a cold-adapted lineage can shed costly fur for heat. Lifespan and thermal-tolerance abilities also have food/water tradeoffs. Nimbles are fictional organisms and directed mutation is a game intervention.

New inherited body traits include defensive spines, venom glands, and a cooling crest. Spines reduce damage and prick attackers but slow movement and increase upkeep. Venom causes damage over time after a successful bite. The cooling crest helps in heat while increasing water needs and cold exposure. Active Spring leap, Emergency burrow, and Alarm call abilities have visible effects, resource costs, and cooldowns. Select a Nimble to use unlocked abilities, or use Q/E/R. Nimbles can also use them automatically when threatened.

## Ecosystem and survival

Twenty-two wild species share the world with Nimbles. Monkeys, songbirds, parrots, deer, boars, butterflies, bees, tigers, and owls join the original wildlife. Fictional thornbacks, gloamhounds, and glowtoads have distinct silhouettes and behaviors. Wildlife can both hunt smaller organisms and be prey for larger hunters; frogs and small birds catch eligible insects, while insects flee them. Animals inherit variable traits and have finite food, water, reproductive development, and lifespans.

Eight edible resource types include berries, blueberries, grass, apples, bananas, fungi, flowers, and succulents. Nutrition, water yield, capacity, and regrowth differ. Eight tree types give the biomes distinct canopies; actual edible fruit is drawn on the corresponding food sources and disappears as stock is eaten. Pollinators visiting nearby flowers and fruit increase regrowth within a finite, decaying limit. Fish use finite aquatic food. Hunters gain food from successful catches. Carnivorous Nimbles eat animal food and begin with hunting teeth; herbivores specialize in plant and fungal foods; omnivores eat both with lower efficiency. Diet is inherited by offspring and preserved in saves.

Rain, heat, seasons, population pressure, and regrowth change supplies. Immigration and wild breeding depend on real eligible resources. Starvation, dehydration, overheating, cold injury, venom, predation, and old age are explicit outcomes. Shelter, insulation, ears, size, activity, difficulty, and thermal adaptation influence exposure.

Camouflage is an optional inherited mutation with upkeep. Shared rules control transparency and detection in both directions. Stillness and matching coat colors strengthen concealment; activity weakens it, combat reveals the animal, and close detection remains possible.

Eating, drinking, bites, claw slashes, horn defense, chase trails, pregnancy/newborns, thermal stress, and fading fallen animals are visible. Selected creatures show health, food, water, speed, traits, age/lifespan, and exact breeding status.

Menu → Life guide has illustrated animal, plant, tree, and adaptation cards. Click a visible food source to inspect its current stock and pollination. New species have distinct vector art and movement, feeding, hunting, and defense cues; the added adaptations appear on the body or as ability effects. `wildlife-art.js` and `flora-art.js` share the same drawing code between the world and guide portraits.

## Performance and saves

New games cap at 32 living Nimbles and 88 living-plus-reserved animal slots. Short-lived corpses are bounded separately. Fixed simulation steps, bounded terrain, offscreen culling, terrain cache capped at 2300 pixels, limited particles, capped display density, and a 4 Hz coarse exploration mask keep work controlled. Low graphics targets 30 rendering fps; actual performance depends on the device. Hidden tabs stop simulation and rendering.

Autosave, downloadable saves, and compressed progress links retain complete game state, including exploration, discoveries, researched targets, pregnancies, diets, and lifetimes. Existing version 1/2 saves remain valid; missing diets default to omnivore for Nimbles and the species diet for wildlife, missing flora kinds become berries, and optional new traits begin at zero. Existing map size and terrain remain intact. Travel or New expedition generates the larger region and new flora. Choose a new founder diet through Menu → New expedition; existing adults keep their inherited diet. Setup does not overwrite progress before Begin expedition.

## Validation

Run `node checks.mjs`, `node ecology-checks.mjs`, `node expedition-checks.mjs`, and `node biodiversity-checks.mjs`. They cover migration, exact breeding readiness, reserved births, courtship cleanup, lifecycle timing, paid retuning, thermal adaptation, starvation/thirst, shared food, pursuit/defense, camouflage, fog, discoveries/repeatable goals, all 39 map/diet founder recommendations, diet inheritance, active ability costs/cooldowns, venom, finite flora/pollination, and bounded ten-minute simulations across all thirteen maps. Canvas smoke checks cover animal and plant portraits, finite drawing coordinates, low graphics, and reduced motion; these are not a hardware benchmark for student Chromebooks.
