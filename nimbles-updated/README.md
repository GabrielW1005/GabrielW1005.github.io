# Nimbles Updated — An evolving world

Live game: https://gabrielw1005.github.io/nimbles-updated/

This standalone folder is served by the existing GitHub Pages repository. Other app folders and the original Reproduction Survival game are independent.

The browser game has no external libraries or accounts. It opens with two primitive founders, four prey animals, and no predators. Wildlife and threats arrive gradually. Nimbles autonomously forage, flee, court, accept/reject mates, develop offspring, and breed. WASD and arrow keys pan the camera, even while paused. Selecting an individual enables optional click-to-move orders, dash, defense, and pairing.

Mate selection uses clickable portraits with visible traits, energy, health, and readiness. The cell explorer labels inherited results and links directly to working mutation choices when an opportunity is available, or shows the next-choice countdown.

The main decisions are periodic mutation opportunities. Points buy traits and reproduction abilities, with tier limits and an18-level lineage budget. Larger bodies, armor, fur, and fast limbs have food, weight, heat, or movement costs. Directed mutations affect new offspring; adult genomes remain unchanged.

Spring, summer, autumn, and winter alter temperature, food regrowth, breeding windows, and landscape appearance across ten habitat types. Wild prey and predators reproduce from surviving parents, inherit alleles, and mutate randomly. Immigration is distinct from reproduction and marked as such.

Sexual inheritance uses one allele from each parent. The parental mean is an expected additive phenotype across offspring; individual offspring can vary. Asexual budding copies a parent’s alleles and sex, except mutation. Nimbles are fictional dual-mode organisms. Choosing directed mutations is a game intervention, not how natural mutations arise.

## Performance

New lineages cap at24 Nimbles and64 total entities. The simulation uses bounded fixed steps; terrain is cached, offscreen objects are culled, weather particles are limited, and display pixel density is capped. Low graphics targets30 rendering fps with fewer effects; actual performance depends on the device. Hidden pages stop simulation and rendering.

## Saves

Complete version2 snapshots include seasons, points, levels, wildlife genetics, courtships, and developing offspring. Autosave uses `nimbles-updated-v2`, leaving earlier device saves untouched. Earlier local saves can be imported from the menu. Download/open files and compressed URL-fragment snapshots support moving progress. Imported legacy colonies retain their existing population rather than silently losing animals.

## Checks

Run `node checks.mjs`. The suite covers quiet starts, charged mutation choices, ability locks, inheritance, trait tradeoffs, seasonal effects, autonomous and queued manual reproduction, exactly-once births after save/resume, wildlife generations, habitat transfers, legacy migration, corrupt-save rejection, and ten-minute simulations in every habitat.
