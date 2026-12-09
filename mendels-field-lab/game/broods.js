/* One Mendelian locus, complete dominance. Genotype codes count recessive copies. */
(function () {
  "use strict";

  const alleles = [[0, 0], [0, 1], [1, 1]];
  const traits = {
    drake: ["golden scales", "silver scales"],
    jackalope: ["branched antlers", "smooth antlers"],
    griffin: ["crested crown", "smooth crown"]
  };
  let renderSerial = 0;

  function parentAlleles(g) {
    if (!Number.isInteger(g) || !alleles[g]) throw new RangeError("Unknown parent genotype");
    return alleles[g];
  }

  function individual(topAlleles, sideAlleles, col, row, number) {
    const top = topAlleles[col];
    const side = sideAlleles[row];
    return {number, g: top + side, top, side, col, row, cell: row * 2 + col};
  }

  function generateLitter(topG, sideG, n, {start = 1, rng = Math.random} = {}) {
    const topAlleles = parentAlleles(topG);
    const sideAlleles = parentAlleles(sideG);
    if (!Number.isSafeInteger(n) || n < 0 || !Number.isSafeInteger(start) || start < 1 ||
        !Number.isSafeInteger(start + n - 1)) throw new RangeError("Invalid offspring numbering");
    const babies = [];
    for (let i = 0; i < n; i++) {
      const col = rng() < 0.5 ? 0 : 1;
      const row = rng() < 0.5 ? 0 : 1;
      babies.push(individual(topAlleles, sideAlleles, col, row, start + i));
    }
    return {topG, sideG, babies};
  }

  function stats(babies) {
    const counts = [0, 0, 0], first = [null, null, null];
    for (const baby of babies) {
      counts[baby.g]++;
      if (first[baby.g] === null) first[baby.g] = baby.number;
    }
    return {n: babies.length, counts, first, phenotypes: [counts[0] + counts[1], counts[2]]};
  }

  function predict(topG, sideG) {
    const topAlleles = parentAlleles(topG);
    const sideAlleles = parentAlleles(sideG);
    const cells = [];
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        cells.push(individual(topAlleles, sideAlleles, col, row, cells.length + 1));
      }
    }
    const result = stats(cells);
    return {...result, cells, genotypeProb: result.counts.map(n => n / 4),
      phenotypeProb: result.phenotypes.map(n => n / 4)};
  }

  function escapeText(s) {
    const escapes = {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"};
    return String(s).replace(/[&<>"']/g, c => escapes[c]);
  }

  // Draw each distinct phenotype once, then reference its scalable portrait from each tile.
  function symbol(id, species, recessive) {
    if (typeof window.creatureArt !== "function") return "";
    const art = window.creatureArt({species, variant: recessive ? "recessive" : "dominant",
      uid: id, view: "adult"});
    const viewBox = art.match(/\bviewBox="([^"]+)"/)?.[1] || "0 0 320 240";
    return art.replace(/^\s*<svg\b[^>]*>/, '<symbol id="' + id + '" viewBox="' + viewBox + '">')
      .replace(/<\/svg>\s*$/, "</symbol>");
  }

  function render({litters = [], page = 0, selected = null, species = "drake",
    letter = "G", dominant, recessive} = {}) {
    if (!litters.length) return '<div class="br-empty">Generate a litter to see every offspring.</div>';
    const idx = Math.min(Math.max(Number.isInteger(page) ? page : 0, 0), litters.length - 1);
    const babies = litters[idx].babies;
    if (!babies?.length) return '<div class="br-empty">This brood has no recorded offspring.</div>';
    const id = "br-art-" + (++renderSerial);
    const style = "Litter";
    const defaults = traits[species] || ["dominant trait", "recessive trait"];
    const phenos = [escapeText(dominant ?? defaults[0]), escapeText(recessive ?? defaults[1])];
    const upper = escapeText(String(letter).toUpperCase());
    const lower = escapeText(String(letter).toLowerCase());
    const symbols = [upper, lower], genotypes = [upper+upper, upper+lower, lower+lower];
    const selectedBaby = babies.find(b => b.number === selected);
    const seenVariants = [...new Set(babies.map(b => Number(b.g === 2)))];
    const defs = seenVariants.map(v => symbol(id + "-" + v, species, v)).join("");
    const cards = babies.map(b => {
      const variant = Number(b.g === 2);
      const active = b === selectedBaby;
      const art = '<svg class="br-baby-art" aria-hidden="true" focusable="false"><use href="#' +
        id + "-" + variant + '" width="100%" height="100%"/></svg>';
      return '<button type="button" class="br-baby br-form-' + variant +
        '" data-brood-number="' + b.number + '" aria-pressed="' + active +
        '" aria-label="Offspring ' + b.number + ', ' + genotypes[b.g] + ', ' + phenos[variant] +
        '"><span class="br-identity"><span class="br-number">#' + b.number +
        '</span><b>' + genotypes[b.g] + '</b></span>' + art + '</button>';
    }).join("");
    const detail = selectedBaby
      ? '<strong>#' + selectedBaby.number + ' · ' + phenos[Number(selectedBaby.g === 2)] +
        '</strong><span><b class="br-from-top">Top ' + symbols[selectedBaby.top] + '</b> + ' +
        '<b class="br-from-side">side ' + symbols[selectedBaby.side] + '</b> → ' +
        '<b>' + genotypes[selectedBaby.g] + '</b></span>'
      : 'Choose an offspring to see the allele from each parent.';
    const pager = litters.length > 1 ? '<div class="br-pages">' +
      '<button type="button" data-brood-page="' + (idx - 1) + '" aria-label="Previous ' +
      style.toLowerCase() + '" ' + (idx === 0 ? 'disabled' : '') + '>Previous</button>' +
      '<button type="button" data-brood-page="' + (idx + 1) + '" aria-label="Next ' +
      style.toLowerCase() + '" ' + (idx === litters.length - 1 ? 'disabled' : '') + '>Next</button></div>' : "";
    const caption = litters.length > 1 ? style + " " + (idx + 1) + " of " + litters.length +
      " · " + babies.length + " offspring" : babies.length + " offspring";
    return '<section class="br-panel" aria-label="' + style + ' offspring">' +
      '<svg class="br-sprites" aria-hidden="true" width="0" height="0"><defs>' + defs + '</defs></svg>' +
      '<div class="br-heading"><strong>' + caption + '</strong>' + pager + '</div>' +
      '<div class="br-grid" data-br-size="' + babies.length + '" style="--br-count:' + babies.length + '">' +
      cards + '</div><div class="br-detail" aria-live="polite">' + detail + '</div></section>';
  }

  window.Broods = Object.freeze({generateLitter, hatch: generateLitter, stats, predict, render});
})();
