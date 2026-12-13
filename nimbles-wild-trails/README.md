# Nimbles · Wild Trails

[Play Wild Trails](https://gabrielw1005.github.io/nimbles-wild-trails/) · [Earlier edition](https://gabrielw1005.github.io/nimbles-updated/)

A standalone classroom ecosystem game. No accounts, server, build or external runtime libraries are required. Sound starts off. The speaker button enables chimes and occasional bird calls.

## Getting started

Quick play starts in Clover Meadow on Gentle with an amber and an ice-colored omnivore. New game lets you choose among 13 habitats, 4 starting locations and 3 difficulty settings. You can customize the founding pair with a shared 12-point budget. Coat color is free. A new setup only replaces the Wild Trails autosave after you choose Begin expedition.

Pan by dragging or using WASD or the arrow keys. Use the wheel, pinch or zoom buttons to change scale. Select a Nimble on the map or from My Nimbles to follow it. Use Next and Back in its study panel for manual movement, scouting, defense, pairing and traits. The map shows what your colony has discovered. Select a spot on the minimap to move the camera there.

Hunger, thirst and danger can pull a family apart. Young Nimbles seek a parent and range farther as they mature. Available adults can regroup and protect young. Survival decisions consider blocked routes to shelter and failed hunts. At normal speed, a baby becomes a juvenile at two minutes and reaches adulthood at five minutes.

## Classroom activity

1. Choose Quick play and open Family tree. Choose Fur. Both founders have Ff.
2. Ask students how many of the four outcomes give soft fur. Tap each square to preview a possible adult with only the selected trait varied. Ff and fF both give soft fur, for a probability of one half before mutation.
3. Use Pair Nimbles to request the founders. If the pair needs more time, queue it and return to the habitat. The habitat clock stops in menus. When prompted, choose an adaptation or bank the points.
4. After a birth, return to Family tree and select the offspring. Compare the original allele pair with any change caused by mutation. A child does not have to match the most likely outcome.

This is a fictional, simplified model. Fourteen traits use two additive alleles. Uppercase adds one level, so this is different from complete dominance. Coat shade and pigment interact, and the courtship ornament has sex-dependent expression. Both are explained in the DNA view and excluded from the simple Punnett square. Asexual budding copies the alleles of a single parent before mutation. Research-directed changes are a game mechanic. Real organisms cannot choose mutations for their descendants.

The family view keeps up to 128 records and follows the living colony across habitat changes. A previous save may lack records for animals that died before migration. Only observed relatives can be shown.

## Saves

The separate device slot is `nimbles-wild-trails-v1`. On a browser with a Nimbles Updated v2 or v1 save but no Wild Trails slot, Continue a copy starts with the earlier colony. The old slot remains untouched. Use Menu → Save & share to download JSON or copy a snapshot link. These links can be long, so download a save for use with apps that limit URL length. A clean classroom link contains no save fragment.

## Development

Serve this directory over HTTP with `python -m http.server 8000` and open the index in a modern browser. All assets are local. The font license notices cover Lilita One and Nunito. Launch artwork is original AI-generated game art. Character and terrain rendering use Canvas 2D. Run `node family-checks.mjs` for family behavior, `node art-smoke-checks.mjs` for renderer coverage, and `node checks.mjs` for the main simulation checks. Further regression suites are included alongside the modules.
