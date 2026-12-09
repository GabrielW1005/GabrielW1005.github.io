/*
 * Inheritance for three independently assorting traits with complete dominance.
 * A parent is an array of three genotype codes. Each code counts recessive alleles:
 * 0 = AA, 1 = Aa, 2 = aa (letters here stand for any of the three loci).
 * Indices are distinct positions in the parent array, e.g. [2, 0]. Their supplied
 * order is retained throughout. None of the functions mutates its arguments.
 */
(() => {
  'use strict';

  const allelePairs = [[0, 0], [0, 1], [1, 1]];

  function validateParent(parent) {
    if (!Array.isArray(parent) || parent.length !== 3 ||
        ![0, 1, 2].every(i => Number.isInteger(parent[i]) && parent[i] >= 0 && parent[i] <= 2)) {
      throw new TypeError('A parent must have three genotype codes, each 0, 1, or 2.');
    }
  }

  function validateIndices(indices) {
    if (!Array.isArray(indices) || new Set(indices).size !== indices.length ||
        !Array.from(indices).every(i => Number.isInteger(i) && i >= 0 && i <= 2)) {
      throw new TypeError('Trait indices must be distinct positions from 0 to 2.');
    }
  }

  /**
   * Returns 2^n equally likely gametes. Each is an array of n alleles (0 dominant,
   * 1 recessive) in the supplied index order. The last selected locus varies
   * fastest. Homozygous loci deliberately produce duplicate gametes.
   * Example: gametes([1, 1, 2], [0, 1]) gives [[0,0], [0,1], [1,0], [1,1]].
   * Selecting zero loci gives one empty gamete.
   */
  function gametes(parent, indices) {
    validateParent(parent);
    validateIndices(indices);
    let combinations = [[]];
    for (const i of indices) {
      const alleles = allelePairs[parent[i]];
      combinations = combinations.flatMap(prefix => alleles.map(allele => [...prefix, allele]));
    }
    return combinations;
  }

  /**
   * Returns {topGametes, sideGametes, cells}. Top gametes label columns and side
   * gametes label rows. cells[row * topGametes.length + col] is the array of
   * child genotype codes at just the selected loci, in the supplied index order.
   * All cells have equal probability, including identical outcomes.
   */
  function square(top, side, indices) {
    const topGametes = gametes(top, indices);
    const sideGametes = gametes(side, indices);
    const cells = sideGametes.flatMap(row =>
      topGametes.map(col => col.map((allele, j) => allele + row[j]))
    );
    return {topGametes, sideGametes, cells};
  }

  /**
   * Draws one independent contribution from each parent at each of the three loci.
   * Returns the complete three-code genotype in natural locus order [0, 1, 2],
   * regardless of which loci are being displayed. An optional RNG must return
   * uniform values in [0, 1). Six calls are made, top then side for each locus.
   */
  function breed(top, side, rng = Math.random) {
    validateParent(top);
    validateParent(side);
    if (typeof rng !== 'function') throw new TypeError('The RNG must be a function.');
    function chooseAllele(genotype) {
      const draw = rng();
      if (!(typeof draw === 'number' && draw >= 0 && draw < 1)) {
        throw new RangeError('The RNG must return a number in [0, 1).');
      }
      return allelePairs[genotype][draw < 0.5 ? 0 : 1];
    }
    return top.map((genotype, i) => chooseAllele(genotype) + chooseAllele(side[i]));
  }

  /**
   * Returns the probability from 0 to 1 of simultaneously showing each requested
   * phenotype. phenotypes[j] describes indices[j]: 0 means dominant appearance
   * (AA or Aa), 1 means recessive appearance (aa). Unselected loci are unrestricted.
   * probability([1,1,1], [1,1,1], [0,1,2], [1,1,1]) equals 1/64.
   * probability(top, side, [], []) equals 1.
   */
  function probability(top, side, indices, phenotypes) {
    validateParent(top);
    validateParent(side);
    validateIndices(indices);
    if (!Array.isArray(phenotypes) || phenotypes.length !== indices.length ||
        !Array.from(phenotypes).every(p => p === 0 || p === 1)) {
      throw new TypeError('Specify one phenotype code, 0 or 1, for each selected trait.');
    }
    return indices.reduce((joint, locus, j) => {
      const recessiveChance = (top[locus] / 2) * (side[locus] / 2);
      return joint * (phenotypes[j] === 1 ? recessiveChance : 1 - recessiveChance);
    }, 1);
  }

  window.MythicInheritance = Object.freeze({gametes, square, breed, probability});
})();
