# Nimbles Updated — Expeditions

Live game: https://gabrielw1005.github.io/nimbles-updated/

This self-contained browser game is served from the existing GitHub Pages repository. The original Reproduction Survival game and other app folders are independent. There are no external runtime libraries or account requirements.

## Starting and exploring

New expedition setup offers all ten habitats, three survival difficulties, biome-based founder recommendations, and custom shared female/male starting genomes. Coat color is free; other starting trait levels have an eight-point budget. A setup draft does not replace a saved lineage until Begin expedition.

New regions are 6400 × 4400, four times the previous map area. Only the founding area is revealed. Living Nimbles reveal terrain as they travel; camera movement and wildlife do not. Explored terrain is remembered while animals outside current colony sight are hidden. Scout frontier gives one Nimble an exploration destination, with danger and urgent hunger/thirst taking priority. WASD/arrows pan the camera; dragging, zooming, click-to-move, dash, defense, and follow remain available.

Eight landmarks and rotating field studies award research points. Studies can be changed, continue after all ground is mapped, and track meals, offspring, weather, drinking, defense, and wildlife reproduction. Journal shows discoveries and goals. Colony lists every living Nimble for inspection. Travel begins a new region and preserves the surviving lineage, pending Nimble offspring, seasons, and research.

## Breeding and life cycles

The inspector and mate picker use the same readiness rules as conception: health, food, water, maturity, recovery, fertile windows, compatible partners, pregnancy, elder stage, colony capacity, and reserved birth spaces. Canceled or broken courtships clear both partners. Corpses do not occupy birth capacity. Pending Nimble and wildlife pregnancies reserve space against other population growth.

Every animal has a finite lifespan, maturity, reproductive recovery, gestation, and inheritance. Wild offspring develop before birth and inherit paired alleles from surviving parents, with random mutations. Natural aging and death free capacity for following generations. Old saves gain lifespans with a fertile grace period; existing lifespans remain unchanged.

Sexual inheritance selects one allele from each parent. Asexual budding copies one parent except mutations. Periodic research unlocks traits and abilities with per-adaptation tiers, without the previous total eighteen-level stop. Retuning an unlocked trait costs one point at an opportunity and changes only future offspring: for example, a cold-adapted lineage can shed costly fur for heat. Lifespan and thermal-tolerance abilities also have food/water tradeoffs. Nimbles are fictional organisms and directed mutation is a game intervention.

## Ecosystem and survival

All eleven animal types use stored food and hydration. Land grazers and Nimbles share finite berries; fish and frogs consume finite aquatic food; predators recover food from successful kills. Rain, heat, seasons, population pressure, and regrowth change supplies. Immigration and wild breeding depend on resources. Starvation, dehydration, overheating, cold injury, predation, and old age are explicit outcomes. Shelter, insulation, ears, size, activity, difficulty, and thermal adaptation influence exposure.

Camouflage is an optional inherited mutation with upkeep. Shared rules control transparency and detection in both directions. Stillness and matching coat colors strengthen concealment; activity weakens it, combat reveals the animal, and close detection remains possible.

Eating, drinking, bites, claw slashes, horn defense, chase trails, pregnancy/newborns, thermal stress, and fading fallen animals are visible. Selected creatures show health, food, water, speed, traits, age/lifespan, and exact breeding status.

## Performance and saves

New games cap at 32 living Nimbles and 88 living-plus-reserved animal slots. Short-lived corpses are bounded separately. Fixed simulation steps, bounded terrain, offscreen culling, terrain cache capped at 2300 pixels, limited particles, capped display density, and a 4 Hz coarse exploration mask keep work controlled. Low graphics targets 30 rendering fps; actual performance depends on the device. Hidden tabs stop simulation and rendering.

Autosave, downloadable saves, and compressed progress links retain complete game state, including exploration, discoveries, researched targets, pregnancies, and lifetimes. Existing version 1/2 saves and their 3200 × 2200 maps remain valid. Travel or New expedition creates a larger region. Setup does not overwrite progress before Begin expedition.

## Validation

Run `node checks.mjs`, `node ecology-checks.mjs`, and `node expedition-checks.mjs`. They cover migration, exact breeding readiness, reserved births, courtship cleanup, lifecycle timing, paid retuning, thermal adaptation, starvation/thirst, shared food, pursuit/defense, camouflage, fog, discoveries/repeatable goals, founder budgets, and bounded ten-minute simulations across all ten maps.
