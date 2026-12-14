(() => {
  'use strict';
  const trait = (name, letter, dominant, recessive) => ({name, letter, dominant, recessive});
  const catalog = {
    ...window.MythicAtlas.species,
    fox: {name:'Emberveil Fox', traits:[
      trait('Coat color', 'C', 'Copper coat', 'Icy blue coat'),
      trait('Tail number', 'T', 'Two tails', 'One tail'),
      trait('Markings', 'S', 'Dark stripes', 'Plain coat')
    ]},
    bird: {name:'Suncrest Macaw', traits:[
      trait('Plumage', 'A', 'Azure feathers', 'Scarlet feathers'),
      trait('Crown', 'C', 'Raised crest', 'Smooth crown'),
      trait('Wing pattern', 'B', 'Gold bands', 'Plain wings')
    ]},
    stag: {name:'Amberwood Stag', traits:[
      trait('Coat color', 'C', 'Chestnut coat', 'Slate-blue coat'),
      trait('Coat pattern', 'S', 'Spotted coat', 'Plain coat'),
      trait('Antlers', 'A', 'Branched antlers', 'Spike antlers')
    ]},
    fish: {name:'Sunreef Tang', traits:[
      trait('Body color', 'G', 'Gold body', 'Blue body'),
      trait('Pattern', 'B', 'Dark bands', 'Plain body'),
      trait('Tail shape', 'F', 'Forked tail', 'Fan tail')
    ]}
  };

  // A code counts recessive alleles. Non-puzzle loci are identical in both parents.
  // Every tracked locus has at least one hybrid parent and both possible appearances.
  const levels = [
    ['fox', [0], [1,2,2], [1,2,2]],
    ['bird', [1], [0,1,0], [0,2,0]],
    ['moonbell', [1], [0,2,0], [0,1,0]],
    ['stag', [2], [0,0,1], [0,0,1]],
    ['fish', [1], [2,1,0], [2,2,0]],
    ['moonmoth', [1], [2,1,0], [2,1,0]],

    ['fox', [0,1], [1,1,2], [2,1,2]],
    ['moonbell', [0,2], [1,0,2], [1,0,1]],
    ['fish', [1,2], [0,1,1], [0,2,2]],
    ['bird', [0,1], [2,1,0], [1,2,0]],
    ['lanternpod', [0,1], [1,1,0], [1,1,0]],
    ['stag', [0,2], [1,2,1], [2,2,1]],

    ['bird', [0,1,2], [1,1,1], [2,2,2]],
    ['fox', [0,1,2], [1,2,1], [1,1,2]],
    ['fish', [0,1,2], [2,1,2], [1,1,1]],
    ['moonbell', [0,1,2], [1,1,1], [1,2,1]],
    ['stag', [0,1,2], [1,1,2], [1,1,1]],
    ['moonmoth', [0,1,2], [1,1,1], [1,1,1]],

    // Dihybrid puzzles. Each parent makes four distinct, equally likely gametes.
    ['fox',      [0,1], [1,1,2], [1,1,2], 4],
    ['moonbell', [0,1], [1,1,0], [1,1,0], 4],
    ['fish',     [0,1], [1,1,0], [1,1,0], 4],
    ['bird',     [1,2], [2,1,1], [2,1,1], 4],
    ['stag',     [1,2], [0,1,1], [0,1,1], 4],
    ['moonmoth', [1,2], [0,1,1], [0,1,1], 4]
  ];
  // Fixed permutations keep every round reproducible after a reload.
  function mix(values, seed) {
    const items = values.slice();
    for (let i = items.length - 1; i > 0; i--) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const j = Math.floor(seed / 4294967296 * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }
  function combinedSquare(top, side, genes, squares, index) {
    const {topGametes, sideGametes, cells} = window.MythicInheritance.square(top, side, genes);
    const code = (i, bit) => {
      const upper = squares[i].trait.letter;
      return bit ? upper.toLowerCase() : upper;
    };
    const header = gamete => gamete.map((bit,i)=>code(i,bit)).join('');
    // Reorder whole rows and columns together with their labels in the later puzzles.
    const order = seed => index<20 ? [0,1,2,3] : mix([0,1,2,3],seed);
    const rows = order(1741*index), cols = order(8089*index);
    return {
      topLetters:cols.map(col=>header(topGametes[col])),
      sideLetters:rows.map(row=>header(sideGametes[row])),
      cells:rows.flatMap(row=>cols.map(col=>{
        const codes=cells[row*4+col];
        return {
          genotype:codes.map((n,i)=>code(i,n===2)+code(i,n>0)).join(''),
          mask:codes.map(n=>n===2?'1':'0').join('')
        };
      }))
    };
  }
  function build(index) {
    const [speciesId, genes, top, side, size] = levels[index];
    const species = catalog[speciesId];
    const squares = genes.map((gene, i) => {
      const square = window.MythicInheritance.square(top, side, [gene]);
      const trait = species.traits[gene];
      const pair = [trait.letter, trait.letter.toLowerCase()];
      const topLetters = square.topGametes.map(g => pair[g[0]]);
      const sideLetters = square.sideGametes.map(g => pair[g[0]]);
      // Vary header order so solving by corner position stops working.
      if ((index + i) % 3 === 1) topLetters.reverse();
      if ((index + 2 * i) % 4 === 2) sideLetters.reverse();
      const cells = sideLetters.flatMap(left => topLetters.map(up => {
        const genotype = up === pair[0] ? up + left : left + up;
        const recessive = Number(genotype === pair[1] + pair[1]);
        return {genotype, recessive, mask:String(recessive)};
      }));
      return {trait, topLetters, sideLetters, cells};
    });
    const count = genes.length;
    const grid = size===4 ? combinedSquare(top,side,genes,squares,index) : null;
    const masks = Array.from({length:2 ** count}, (_, n) => n.toString(2).padStart(count,'0'));
    const options = mix(masks, (index + 5) * 821);
    const rounds = grid ? [] : mix(masks, (index + 2) * 14477).map((mask, r) => {
      // Each target represents one possible combination across independent 2×2 squares.
      const targets = squares.map((square, t) => {
        const possible = [0,1,2,3].filter(n => square.cells[n].recessive === Number(mask[t]));
        return possible[(index + r + 2 * t) % possible.length];
      });
      return {mask, targets};
    });
    const genome = mask => {
      const result = top.slice();
      genes.forEach((gene, i) => { result[gene] = Number(mask[i]) * 2; });
      return result;
    };
    const describe = mask => squares.map(({trait}, i) => mask[i] === '1' ? trait.recessive : trait.dominant);
    return {index, speciesId, species, genes, top, side, squares, options, rounds, genome, describe,
      count, grid, total:grid ? grid.cells.length : count === 1 ? 4 : rounds.length};
  }
  function portrait(speciesId, genes, uniqueId) {
    const artist = window.PortraitArtists?.[speciesId];
    if (artist) return artist(uniqueId, genes.map(g => g !== 2));
    return window.MythicAtlas.portrait(speciesId, genes, uniqueId)
      .replace(/^<svg[^>]+>/, '').replace(/<\/svg>$/, '');
  }
  window.PuzzleLevels = {build, catalog, levels, portrait};
})();
