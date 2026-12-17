# Nimbles Updated — Inherited traits and cooperative field studies

Live game: https://gabrielw1005.github.io/nimbles-updated/

This self-contained browser game is served from the existing GitHub Pages repository. The original Reproduction Survival game and other app folders are independent. There are no external runtime libraries or account requirements.

## Body traits and inheritance

Open **New game**, choose the habitat and start site, then use **Body** and **Display** on the founder screen. Compare the female and male side by side. Neck length affects detection and reach. Longer bodies and heavier builds change food and water costs, speed, strength and heat stress. Independent male and female size traits change adult dimensions. Both parents can carry and pass on either size trait. Ornaments develop with age, and stronger male displays can attract a mate or give away the animal’s position.

Select a creature and open **Traits & inheritance** to see its allele pairs. The five body measurements use the mean of two allele scores. Each parent supplies one allele at each locus. Pattern, accent and ornament use a simplified dominance order. Wild species inherit their own variation. This independent-locus model omits linkage and many real interactions among genes and the environment.

At mutation opportunities **Evolve → Body** lets a player spend one point on a change at the next conception, including in an older save. The choice leaves existing adults and pregnancies alone. Player-directed mutations are a teaching control. In nature, an organism cannot choose which mutations will appear in its offspring.

**Cell Lab** shows a non-graphic replay of courtship, fertilization, gestation and arrival or a single parent producing a bud. The habitat shows development in real time. Animal breeding intervals are compressed for play, and the survival of a wild egg clutch depends on its parent in this model.

## Comparing animals

Select a Nimble, then right-click or hold a wild animal. The comparison shows current mass, the prey limit and any obstacle to hunting it. Confirm to pursue that individual. **Hunt** still searches for prey automatically. Right-click the ground to move, or a compatible Nimble to choose the pair. **Menu → Who can eat whom?** lists visible choices. Select wildlife to examine hunts from its perspective.

Mass is measured in game units. A candidate must fit the species’ diet and reach. The base limit is 1.5 times the hunter’s mass, plus 0.5 times its mass per claw level and 0.25 per venom level. A diving predator gets another 0.5. A rival's fighting strength can lower this limit. Eligibility never guarantees a catch. Growth, escape speed, dodging, defenses, quills and venom can change the outcome.

## Four-player room beta

1. On the same local network, open the game on each Chromebook. The host starts or resumes a colony and chooses **Menu → 4-player room → Host this colony**.
2. The host invites one player per seat. Share that seat’s invitation privately with its intended player. A code may contain connection details. Keep it out of public posts.
3. The guest selects **Join room** on the title screen and pastes the invitation. Select **Create reply** and return the copied reply privately to the host. The host pastes it into that seat and chooses **Connect player**.
4. Once the guests are connected, the host chooses **Play together** and keeps the game in front. Guests can select Nimbles, move and issue survival orders on a live local map. If the colony has fewer than four Nimbles, players share them and take turns. The host controls breeding, mutations, menus and the saved colony.
5. Return to the room to remove a player or end the session. Closing the host tab or changing worlds ends the session. Guests keep their own device saves.

The room uses direct WebRTC data channels. It has no directory, relay, voice, video or player accounts. Browser policies and networks that isolate devices can prevent connections. Solo play and progress links remain available.

## Testing and graphics

Low graphics targets 30 fps. Busy habitats use smaller reusable sprites within a fixed pixel budget. Under sustained load, the simulation can switch from 30 to 20 steps per second in a crowded world. Timers stay in habitat seconds. The guest map updates four times per second.

Run the morphology, hunting and family art checks with Node. Run the anatomy, morphology, body lab, target and classroom browser checks with Playwright and Chromium. The classroom test reports when this network cannot exercise the direct connection.

## Field missions

Choose Missions in the habitat, or open Menu → Field missions. Each card tracks a goal and offers research points for evolution.

- **Wildlife watch** awards one point for inspecting two different wild species in the first round and three species on later rounds.
- **Safe passage** awards two points for guiding a scout to water and then to shelter.
- **Into the wild** awards three points for a journey to two landmarks.

Return to Missions to collect each reward. Collect all three to play another round. Switching missions keeps completed steps. Travel clears the previous route. Colony saves and shared links include mission progress. Older saves start with an empty mission board.

Select **Evolve** to preview a trait on a Nimble, compare its cost and trade-offs, and choose whether to spend or bank points. The roster and minimap both support tap navigation. Use WASD or the arrow keys to pan.

Sound effects start off. The speaker button and Menu → Display & simulation control them. This menu also has reduced motion, creature labels, Low graphics and a frame-rate display. Low graphics targets 30 frames per second and scales drawing detail under sustained load. The simulation rules stay the same. Nunito and Lilita One are served locally under the licenses in FONT-LICENSES.txt.

## Start menu and founder choices

Every visit begins at a title menu, including visits with an existing device save or a progress link. Continue resumes the saved colony. New game opens all thirteen environments and lets students customize, use recommendations, or generate random founders within the 12-point starting budget. Cancel returns to the title. The current save stays intact until Begin expedition. Open save imports earlier files. The biology atlas can be studied before starting.

## Starting and exploring

New expedition setup offers all thirteen habitats, three survival difficulties, herbivore/carnivore/omnivore founders, diet- and biome-based recommendations, and custom shared female/male starting genomes. The Starting Nimbles screen shows both adult founders while students edit their 16 shared traits. On a Chromebook all 16 controls are visible together. Compact screens use a trait picker beside the live previews. Trait changes update appearance, health, speed, food needs and the available points. Coat color is free, and the other starting traits share a 12-point budget. A setup draft does not replace a saved lineage until Begin expedition. Canopy Orchard, Crystal Grotto, and Sunlit Savanna add distinct communities to the original ten environments.

New regions are 6400 × 4400, four times the previous map area. Choose the central clearing, northwest grove, eastern bank, or southern meadow when starting an expedition. Each begins near food, water, and a refuge. Only the founding area is revealed. Living Nimbles reveal terrain as they travel; camera movement and wildlife do not. Explored terrain is remembered while animals outside current colony sight are hidden. Scout frontier gives one Nimble an exploration destination, with danger and urgent hunger/thirst taking priority. WASD/arrows pan the camera; dragging, zooming, click-to-move, dash, defense, and follow remain available.

Open Minimap to jump the camera to a location. Open My Nimbles and swipe or use its arrows to find a living Nimble. Select its portrait to inspect and follow it. The selected portrait and minimap marker identify the same animal.

Eight landmarks and rotating field studies award research points. Studies can be changed, continue after all ground is mapped, and track meals, offspring, weather, drinking, defense, and wildlife reproduction. Journal shows discoveries and goals. Colony lists every living Nimble for inspection. Travel begins a new region and preserves the surviving lineage, pending Nimble offspring, seasons, and research.

## Growth and changing food-web roles

At normal speed a Nimble spends its first two minutes as a baby. The juvenile stage lasts until 3:20, and adolescence lasts until adulthood at 5:00. Time advances while the habitat is running. Two adult founders let students see a first birth early in a new game.

At birth a Nimble has 38% of its adult length, about 39% of its adult health capacity, 52% of its adult speed, and 30% of its adult attack strength. These capabilities grow continuously, including between stage changes. As an animal grows, it keeps the same proportion of its health and needs more food to fill its larger energy reserve. A basic adult Nimble measures 35 cm on the habitat ruler.

Each of the 22 wild species also has a timetable. Rabbits spend 1:30 as babies and reach adulthood at 3:45. Wolves spend 2:00 as babies and reach adulthood at 5:00. Butterflies develop more quickly and mature at 2:00. These durations are compressed for classroom observation.

Rabbits have long ears, haunches, hindfeet, whiskers, and a white tail. Hatchlings forage on the ground until they fledge. Young hawks and owls can hunt small prey within reach, then gain their aerial swoop when they fledge. Frogs begin as aquatic tadpoles. Some insects progress through a larva and a resting, nonfeeding pupa, while grasshoppers develop as nymphs. The biology explorer explains the real life cycles represented in these compressed teaching models.

Hunter/prey suitability uses current relative mass, feeding adaptations, defense, and diet. Large adapted Nimbles can hunt former predators, while young or small Nimbles are vulnerable. Herbivores still gain no food from animals. Large bodies require more energy to sustain. Predator and prey are overlapping food-web roles, not permanent ranks.

## Direct commands

Select a living Nimble on the map or in My Nimbles. The first study screen offers six commands. A gold route shows the current destination. Commands belong to one individual and expire when a task is complete or a target is unreachable. Immediate danger may interrupt an order. **Auto** cancels the current movement, hiding or survival order. Cancel a breeding request separately in the mate picker.

- **Eat** seeks food compatible with the Nimble’s diet and uses a real food supply.
- **Drink** heads for the shore of a pond with water.
- **Hunt** searches for suitable prey. Herbivores cannot hunt. An omnivore without claws or venom can hunt soil prey. Recommended omnivores start with claws. A chase costs energy and prey can escape.
- **Shelter** directs the animal to a refuge for a short rest.
- **Hide** keeps it still for up to six seconds. The two swatches compare its coat and the nearby ground or water. A close threat can break a hiding attempt.
- **Mate** opens the pair picker with that individual already selected. Pick an opposite-sex partner and start courtship or queue the request.

Animals normally stay opaque. A brief fade marks the start of concealment. Camouflage markings work better on a similar background. Research both ranks of Camouflage and spend four more points to unlock **Chameleon**. The ability matches the current ground or water for eight seconds, costs six energy and takes 40 seconds to recharge. Activate it with Hide or let a threatened Nimble use it. This temporary change in appearance leaves inherited genes intact. Long legs increase the visible limb length and stride as well as running speed.

## Breeding and life cycles

A ready pair must still meet and both accept. The pair picker estimates female acceptance and male interest. Condition, ornamentation and local contrast affect the decision. A refusal ends that attempt and starts an eight-second rest. Asexual budding needs no second parent.

Manual requests can be made before a pair is ready. They remain saved and wait for maturity, a fertile window, recovery, sufficient food/water/health, or available capacity. Students can cancel a request or replace a parent’s previous request. Dead or elder parents clear their request. Queued intent reserves no unborn animal; successful conception reserves the normal birth space. Automatic reproduction respects manually selected pairings and continues for other animals.

The inspector and mate picker show the same readiness rules as conception: health, food, water, maturity, recovery, fertile windows, compatible partners, pregnancy, elder stage, colony capacity, and reserved birth spaces. Canceled or broken courtships clear both partners. Corpses do not occupy birth capacity. Pending Nimble and wildlife pregnancies reserve space against other population growth.

Every animal has an individual lifespan. Animals enter the elder stage at 88% of that lifespan, stop starting new broods, and die of old age if they survive other hazards. A new Nimble typically lives about 15 minutes of habitat time before longevity adaptations. The Ecosystem panel shows the habitat’s age distribution and old-age deaths. When an older save opens, living animals keep their developmental stage, injuries, and hunger as their ages are translated onto the new timetable. Queued pairs and developing offspring carry over.

Sexual inheritance selects one allele from each parent. Asexual budding copies one parent except mutations. Periodic research unlocks traits and abilities with per-adaptation tiers, without the previous total eighteen-level stop. Retuning an unlocked trait costs one point at an opportunity and changes only future offspring: for example, a cold-adapted lineage can shed costly fur for heat. Lifespan and thermal-tolerance abilities also have food/water tradeoffs. Nimbles are fictional organisms and directed mutation is a game intervention.

New inherited body traits include defensive spines, venom glands, and a cooling crest. Spines reduce damage and prick attackers but slow movement and increase upkeep. Venom causes damage over time after a successful bite. The cooling crest helps in heat while increasing water needs and cold exposure. Active Spring leap, Emergency burrow, and Alarm call abilities have visible effects, resource costs, and cooldowns. Select a Nimble to use unlocked abilities, or use Q/E/R. Nimbles can also use them automatically when threatened.

## Ecosystem and survival

Twenty-two wild species share the world with Nimbles. The field guide and habitat use the same animal illustrations. Meadow deer show the long legs and upright neck of a grazer, with branched antlers on adult bucks and spots on fawns. Young birds have tucked wings, while tadpoles, larvae, pupae, and nymphs have distinct forms. Monkeys, songbirds, parrots, deer, boars, butterflies, bees, tigers, and owls join the original wildlife. Fictional thornbacks, gloamhounds, and glowtoads have distinct silhouettes and behaviors. Wildlife can both hunt smaller organisms and be prey for larger hunters; frogs and small birds catch eligible insects, while insects flee them. Animals inherit variable traits and have finite food, water, reproductive development, and lifespans.

Eight edible resource types include berries, blueberries, grass, apples, bananas, fungi, flowers, and succulents. Nutrition, water yield, capacity, and regrowth differ. Eight tree types give the biomes distinct canopies; actual edible fruit is drawn on the corresponding food sources and disappears as stock is eaten. Pollinators visiting nearby flowers and fruit increase regrowth within a finite, decaying limit. Fish use finite aquatic food. Hunters gain food from successful catches. Carnivorous Nimbles eat animal food and begin with hunting teeth; herbivores specialize in plant and fungal foods; omnivores eat both with lower efficiency. Diet is inherited by offspring and preserved in saves. Meat-eating Nimbles choose between chasing catchable animals and hunting small soil invertebrates in plant patches. Each catch uses one animal. Soil populations recover at a rate tied to local plant growth, and saved games retain the remaining stock.

Rain, heat, seasons, population pressure, and regrowth change supplies. Immigration and wild breeding depend on real eligible resources. Starvation, dehydration, overheating, cold injury, venom, predation, and old age are explicit outcomes. Shelter, insulation, ears, size, activity, difficulty, and thermal adaptation influence exposure.

Nimbles inherit a coat from nine colors. A coat that matches the local background reduces the distance at which a predator can detect a Nimble. The Camouflage mutation adds concealment. Male display ornaments develop with maturity. Their contrast affects both predator detection and natural mate choice, and either parent can pass on display alleles.

Eating, drinking, bites, claw slashes, horn defense, chase trails, pregnancy/newborns, thermal stress, and fading fallen animals are visible. Selected creatures show health, food, water, speed, traits, age/lifespan, and exact breeding status.

Menu → Life guide has illustrated animal, plant, tree, and adaptation cards. Click a visible food source to inspect its current stock and pollination. New species have distinct vector art and movement, feeding, hunting, and defense cues; the added adaptations appear on the body or as ability effects. `wildlife-art.js` and `flora-art.js` share the same drawing code between the world and guide portraits.

## Biology explorer

The uploaded nineteen McGraw Hill/Glencoe lessons inform nineteen illustrated chapters and 292 concise original term explanations. Topics cover cell division, organization, meiosis, asexual reproduction, Mendel, inheritance, DNA, animal diversity, invertebrates, chordates, support and movement, gas exchange and circulation, digestion and excretion, behavior, interactions/communication, reproduction and development, fossils, natural selection, and biological evidence. The game contains no copied source pages and adds no quiz requirement.

Biology is available from the title, the habitat toolbar, the menu, and each selected animal. Context cards connect growth, energy, hydration, mating, alleles, threats, and seasonal selection pressures to the model. Species cards distinguish real body systems, such as insect tracheal tubes versus vertebrate lungs/gills, from fictional Nimble anatomy. Phase controls and optional animation illustrate processes at a magnified scale. Searchable scientific vocabulary stays available alongside the habitat. Science panels pause the habitat; diagrams draw only while visible, with a 20 fps animation ceiling and reduced-motion support.

## Checking student work

When a progress link opens on a device with a saved colony, **Preview shared colony** lets you inspect and play the snapshot without changing the device save. Reload to return to your colony. Preview changes can be downloaded or shared. **Keep my colony** dismisses the link. **Replace my save** imports the snapshot into the device slot. On a device without an existing save, the first link loads directly.

## Performance and saves

New games cap at 32 living Nimbles and 88 living-plus-reserved animal slots. Short-lived corpses are bounded separately. Fixed simulation steps, reusable typed-array spatial grids, local neighbor searches, cached trait calculations, reusable render poses/lists, a forty-object floating-effect pool, in-place cleanup, bounded terrain, offscreen culling, terrain cache capped at 2300 pixels, capped display density, and a 4 Hz coarse exploration mask keep work controlled. Runtime caches live outside serialized state. Hidden or menu-covered habitats do not redraw continuously; a paused habitat redraws when the view changes. Frame-budget hysteresis reduces display work under sustained load without changing survival rules. Low graphics targets 30 rendering fps; actual performance depends on the device. Hidden tabs stop simulation and rendering.

Autosave, downloadable saves, and compressed progress links retain complete game state, including exploration, discoveries, researched targets, pregnancies, diets, and lifetimes. Existing version 1/2 saves remain valid; missing diets default to omnivore for Nimbles and the species diet for wildlife, missing flora kinds become berries, and optional new traits begin at zero. Existing map size and terrain remain intact. Travel or New expedition generates the larger region and new flora. Choose a new founder diet through Menu → New game. Existing adults keep their inherited diet. Setup does not overwrite progress before Begin expedition.

## Validation

Run `node orders-checks.mjs`, `node courtship-checks.mjs`, `node camouflage-checks.mjs` and `node unlock-checks.mjs` for direct orders, mate choice and adaptive pigmentation. With Python Playwright and Chromium installed, also run `python field-orders-browser-checks.py` and `python legs-browser-checks.py` to check touch controls, responsive layouts and leg geometry.

Run `node appearance-genetics-checks.mjs` to check coat and display inheritance, habitat matching, courtship, and old saves. Run `python navigation-browser-checks.py` for map and roster interactions, including a 48-member colony.

Run `node mission-checks.mjs`, `node checks.mjs`, `node ecology-checks.mjs`, `node expedition-checks.mjs`, `node biodiversity-checks.mjs`, `node major-update-checks.mjs`, `node performance-checks.mjs`, `node onboarding-menu-checks.mjs`, and `node art-smoke-checks.mjs`, and `node science-checks.mjs`. They cover migration, exact breeding readiness, reserved births, courtship cleanup, lifecycle timing, paid retuning, thermal adaptation, starvation/thirst, shared food, pursuit/defense, camouflage, fog, discoveries/repeatable goals, all 39 map/diet founder recommendations, diet inheritance, active ability costs/cooldowns, venom, finite flora/pollination, and bounded ten-minute simulations across all thirteen maps. Canvas smoke checks cover animal and plant portraits, finite drawing coordinates, low graphics, and reduced motion; these are not a hardware benchmark for student Chromebooks.

Run `node lifecycle-checks.mjs` to check the new aging timetable, relative health and speed, old-age mortality, predator choices, breeding across maturation, and migration of earlier saves. The major-update checks cover inherited physical scale, food-web role changes, queued breeding, cancellation, and developmental forms. Performance checks verify exact indexed results and reuse bounds. A representative spread-query fixture visits 10,748 candidates across queries that would visit 750,000 with a full scan.

`node ui-checks.mjs fresh|saved|pending|dead` checks the real module graph with a minimal DOM fixture, including every chapter/phase, glossary search, title gating, cancel preservation, pending mutations/extinction, and imported saves. Live browser verification covers the actual interface and Canvas presentation.

## One-screen interfaces

New game is explicitly labeled in the title menu and game toolbar. Interfaces fit the viewport. Menus use Back and Next pages. The habitat roster scrolls horizontally by design. Founder setup is a step-by-step wizard with paginated environment choices and trait editing. Biology separates diagrams, chapter terms, animal details, field notes, and searchable vocabulary into bounded screens. Long menus, wildlife cards, mutations, colony lists, DNA tables, journals, and the creature inspector use measured pagination that retains original controls and form values. Parent selection, portraits, readiness, and the action to breed or queue a pair share one screen. The Cell Explorer presents the animation, outcome, and mutation control together.

Run `python founder-browser-checks.py` with Python Playwright and Chromium to check all 16 founder traits, both portraits, the saved colony, and six viewport sizes. Set `CHROMIUM_PATH` to use a local Chromium executable.

The standing interface requirement is recorded in AGENTS.md. Keep scrolling confined to the horizontal habitat roster. Camera pan/zoom inside the habitat remains available. Run node screen-pages-checks.mjs, node biology-ui-checks.mjs, node onboarding-menu-checks.mjs, node viewport-checks.mjs, and the four ui-checks.mjs scenarios after interface changes; use the viewport diagnostic against every page during browser review.

## Stable animal movement

Animals commit to a food or water destination until the resource becomes invalid or the visit is complete. Arrival steering slows them near a destination. Escape steering routes around map edges, remembers threats briefly, and clears stale wandering goals before resuming ordinary behavior. Velocity reflects actual displacement after boundary constraints. Fish use one movement integration per update and steer within their home pond rather than receiving opposing movement orders. Sheltering uses ambient conditions so entering safety does not immediately trigger an exit; urgent survival needs still require real resource trips. Navigation memory is runtime-only, so existing saves acquire fresh movement decisions when opened.

Run `node movement-checks.mjs` and `node movement-regression-checks.mjs` for deterministic movement regressions, alongside the existing simulation checks. These fixtures measure position progress and repeated direction reversals at map corners, pond edges, shelter boundaries, resource trips, and manual destinations.
