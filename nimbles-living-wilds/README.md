# Nimbles · Living Wilds

[Play Living Wilds](https://gabrielw1005.github.io/nimbles-living-wilds/) · [Wild Trails](https://gabrielw1005.github.io/nimbles-wild-trails/) · [Nimbles Updated](https://gabrielw1005.github.io/nimbles-updated/)

A standalone classroom ecosystem game. No accounts, server, build or external runtime libraries are required. Sound starts off. The speaker button enables chimes and occasional bird calls.

## Getting started

Quick play starts in Clover Meadow on Gentle with an amber and an ice-colored omnivore. New game lets you choose among 13 habitats, 4 starting locations and 3 difficulty settings. You can customize the founding pair with a shared 12-point budget. Coat color is free. A new setup only replaces the Living Wilds autosave after you choose Begin expedition.

Choose **Rally** or press **G**, then tap the ground to plant a flag. The counter shows how many Nimbles have gathered. Use **Release** to let them choose their own routes again. You can also press **Enter** to place the flag in the center of the view or **Escape** to cancel placement. The speed button cycles through 1×, 2× and 0.5×.

Watch the founders scout together. Select an animal to read what it is doing and why. Look for deer traveling together, fish schooling in the same pond and small animals taking cover from birds of prey. Tracks fade as animals move. The light and shadows change through the season.

Pan by dragging or using WASD or the arrow keys. Use the wheel, pinch or zoom buttons to change scale. Select a Nimble on the map or from My Nimbles to follow it. Use Next and Back in its study panel for manual movement, scouting, defense, pairing and traits. The map shows what your colony has discovered. Select a spot on the minimap to move the camera there.

Hunger, thirst and danger can pull a family apart. Young Nimbles seek a parent and range farther as they mature. Available adults can regroup and protect young. Survival decisions consider blocked routes to shelter and failed hunts. At normal speed, a baby becomes a juvenile at two minutes and reaches adulthood at five minutes.

## Observe animal behavior

Ask students to predict which founder will reach the flag first. Plant it just past the nearest berries. Select the slower animal and read its current behavior. Is it heading to the flag, drinking, or responding to a threat? Release the group, then repeat the test near water. Ask what evidence would help distinguish a change in the animal’s needs from a difference in its traits.

## Investigate inheritance

1. On a fresh device, choose Quick play and open Family. Choose Fur. Both founders have Ff.
2. Ask students how many of the four outcomes give soft fur. Tap each square to preview a possible adult with only the selected trait varied. Ff and fF both give soft fur, for a probability of one half before mutation.
3. Use Pair Nimbles to request the founders. If the pair needs more time, queue it and return to the habitat. The habitat clock stops in menus. When prompted, choose an adaptation or bank the points.
4. After a birth, return to Family and select the offspring. Compare the original allele pair with any change caused by mutation. A child does not have to match the most likely outcome.

This is a fictional, simplified model. Fourteen traits use two additive alleles. Uppercase adds one level, so this is different from complete dominance. Coat shade and pigment interact, and the courtship ornament has sex-dependent expression. Both are explained in the DNA view and excluded from the simple Punnett square. Asexual budding copies the alleles of a single parent before mutation. Research-directed changes are a game mechanic. Real organisms cannot choose mutations for their descendants.

The family view keeps up to 128 records and follows the living colony across habitat changes. A previous save may lack records for animals that died before migration. Only observed relatives can be shown.

## Saves

Living Wilds saves to `nimbles-living-wilds-v1` on this device. If it has no save yet, **Continue a copy** checks for Wild Trails first, then Nimbles Updated v2 or v1. Playing the copy leaves the earlier save intact. Use Menu → Save & share to download JSON or copy a snapshot link. These links can be long, so download a save for use with apps that limit URL length. A clean classroom link contains no save fragment.

## Development

Serve this directory over HTTP with `python -m http.server 8000` and open the index in a modern browser. All assets are local. The font license notices cover Lilita One and Nunito. Launch artwork is original AI-generated game art. Character and terrain rendering use Canvas 2D. Run `node family-checks.mjs` for family behavior, `node art-smoke-checks.mjs` for renderer coverage, and `node checks.mjs` for the main simulation checks. Further regression suites are included alongside the modules.
