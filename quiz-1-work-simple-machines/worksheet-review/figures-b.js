/* Teaching diagrams for the second group of worksheet questions. */
(() => {
  const ink = '#173737';
  const teal = '#117f78';
  const orange = '#df783e';
  const muted = '#526b67';
  const seafoam = '#dbede7';
  const sand = '#f3e5cb';
  const pale = '#e2ebe6';

  function text(x, y, words, options = {}) {
    const { size = 19, bold = 550, color = ink, align = 'middle' } = options;
    return `<text x="${x}" y="${y}" text-anchor="${align}" font-family="system-ui, sans-serif" font-size="${size}" font-weight="${bold}" fill="${color}">${words}</text>`;
  }

  function line(x1, y1, x2, y2, color = ink, width = 2.5, extra = '') {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;
  }

  function arrow(x1, y1, x2, y2, color = teal, width = 4) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const backX = x2 - 10 * Math.cos(a);
    const backY = y2 - 10 * Math.sin(a);
    const sideX = 5.5 * Math.sin(a);
    const sideY = 5.5 * Math.cos(a);
    return line(x1, y1, backX, backY, color, width) +
      `<path d="M ${x2} ${y2} L ${backX - sideX} ${backY + sideY} L ${backX + sideX} ${backY - sideY} Z" fill="${color}"/>`;
  }

  function crate(x, y, side, color = '#c6ddd2') {
    return `<g transform="translate(${x} ${y})"><rect width="${side}" height="${side}" rx="2.5" fill="${color}" stroke="${ink}" stroke-width="2.5"/>
      <path d="M 5 ${side - 5} L ${side - 5} 5 M 5 5 L ${side - 5} ${side - 5}" fill="none" stroke="${ink}" stroke-width="1.75" opacity=".54"/></g>`;
  }

  function floor(x1, x2, y) {
    let marks = '';
    for (let x = x1 + 9; x < x2; x += 19) marks += line(x, y + 1, x - 4, y + 6, '#b8c9bd', 1.6);
    return line(x1, y, x2, y, muted, 2.5) + marks;
  }

  const motion = `<style>
    @keyframes pb-cart {0%,15%{transform:translateX(0)}75%,100%{transform:translateX(53px)}}
    @keyframes pb-nail {0%,15%{transform:translateY(42px)}75%,100%{transform:translateY(0)}}
    @keyframes pb-wedge {0%,12%{transform:translateY(-14px)}70%,100%{transform:translateY(0)}}
    @keyframes pb-wood-l {0%,12%{transform:translateX(5px)}70%,100%{transform:translateX(0)}}
    @keyframes pb-wood-r {0%,12%{transform:translateX(-5px)}70%,100%{transform:translateX(0)}}
    @media (prefers-reduced-motion:no-preference) {
      .pb-cart{animation:pb-cart 3.4s ease-in-out infinite;}
      .pb-nail{animation:pb-nail 3.4s ease-in-out infinite;}
      .pb-blade{animation:pb-wedge 3.4s ease-in-out infinite;}
      .pb-wood-l{animation:pb-wood-l 3.4s ease-in-out infinite;}
      .pb-wood-r{animation:pb-wood-r 3.4s ease-in-out infinite;}
    }
  </style>`;

  function sameWork() {
    return [
      text(137, 27, 'Lift straight up', { bold: 700 }),
      text(419, 27, 'Use a ramp', { bold: 700 }),
      line(273, 42, 273, 178, pale, 2),
      floor(38, 231, 148), floor(301, 526, 148),
      crate(131, 33, 33),
      '<rect x="131" y="114" width="33" height="33" rx="2" fill="none" stroke="#9bb1a5" stroke-dasharray="5 4" stroke-width="2"/>',
      arrow(99, 142, 99, 69),
      text(91, 116, '20 N', { align: 'end', color: teal, size: 17, bold: 700 }),
      `<path d="M 312 147 L 453 66 H 521 V 147 Z" fill="${seafoam}" stroke="${muted}" stroke-width="2.5" stroke-linejoin="round"/>`,
      crate(466, 33, 33),
      arrow(326, 118, 377, 89), text(324, 89, '10 N', { color: teal, size: 17, bold: 700 }),
      text(136, 183, '20 N × 1 m = 20 J', { size: 20, bold: 700 }),
      text(417, 183, '10 N × 2 m = 20 J', { size: 20, bold: 700 }),
      text(280, 224, 'Same load, same height, same ideal work.', { size: 18, color: muted })
    ].join('');
  }

  function stationaryOrMoving() {
    return [
      motion,
      text(137, 29, 'Cart held still', { bold: 700 }),
      text(417, 29, 'Cart free to move', { bold: 700 }),
      line(275, 41, 275, 181, pale, 2),
      floor(26, 244, 141), floor(305, 535, 141),
      cart(119), arrow(49, 98, 110, 98),
      text(78, 80, 'Push', { color: teal, size: 16 }),
      '<g class="pb-cart">' + cart(373) + arrow(315, 98, 365, 98) +
        text(338, 80, 'Push', { color: teal, size: 16 }) + '</g>',
      text(136, 181, '0 m', { bold: 700, size: 23 }),
      text(418, 181, 'Moves right', { bold: 700, size: 21 }),
      text(136, 213, 'Zero work', { size: 19, color: muted }),
      text(418, 213, 'Positive work', { size: 19, color: teal })
    ].join('');

    function cart(x) {
      return crate(x, 77, 44) + `<rect x="${x - 7}" y="122" width="60" height="5" rx="2" fill="${ink}"/>
        <circle cx="${x + 4}" cy="133" r="7" fill="${seafoam}" stroke="${ink}" stroke-width="2.5"/>
        <circle cx="${x + 41}" cy="133" r="7" fill="${seafoam}" stroke="${ink}" stroke-width="2.5"/>`;
    }
  }

  function lubrication() {
    function bar(y, useful) {
      const x = 220, width = 300, height = 28, split = width * useful / 100;
      return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="3" fill="#f5ddc8"/>
        <rect x="${x}" y="${y}" width="${split}" height="${height}" rx="3" fill="${teal}"/>` +
        text(x + split / 2, y + 21, `${useful} J`, { color: '#fff', size: 17, bold: 700 }) +
        text(x + split + (width - split) / 2, y + 21, `${100 - useful} J`, { size: 16, bold: 700 });
    }
    return [
      text(280, 31, 'Same input work each time: 100 J', { size: 22, bold: 700 }),
      text(197, 85, 'Dry moving parts', { align: 'end', size: 18 }),
      text(197, 136, 'Lubricated parts', { align: 'end', size: 18 }),
      bar(64, 60), bar(115, 80),
      `<rect x="61" y="178" width="17" height="17" rx="3" fill="${teal}"/>`,
      text(86, 193, 'Useful output', { align: 'start', size: 17 }),
      '<rect x="273" y="178" width="17" height="17" rx="3" fill="#f5ddc8"/>',
      text(298, 193, 'Lost to friction', { align: 'start', size: 17 }),
      text(280, 231, 'Example efficiency rises from 60% to 80%.', { size: 17, color: muted })
    ].join('');
  }

  function nailDistance() {
    const shaft = (fill, stroke, dash = '') => `<path d="M227 61 H254 Q258 61 258 65 Q258 69 254 69 H245 V145 L240 158 L235 145 V69 H227 Q223 69 223 65 Q223 61 227 61 Z" fill="${fill}" stroke="${stroke}" stroke-linejoin="round" stroke-width="2.5" ${dash}/>`;
    return [
      motion,
      '<path d="M227 103 H254 Q258 103 258 107 Q258 111 254 111 H245 V149 M235 149 V111 H227 Q223 111 223 107 Q223 103 227 103 Z" fill="none" stroke="#99aea3" stroke-dasharray="4 4" stroke-width="2.5"/>',
      '<g class="pb-nail">' + shaft('#bfd1c9', ink) + '</g>',
      `<rect x="91" y="150" width="365" height="28" rx="3" fill="${sand}" stroke="${ink}" stroke-width="2.5"/>
       <path d="M102 161 Q127 156 153 163 T203 162 M306 168 Q330 163 350 169 T392 166 M401 158 Q419 154 440 160" fill="none" stroke="#ba9f73" stroke-width="1.7"/>`,
      arrow(193, 121, 193, 58, orange),
      text(173, 79, '3', { size: 24, bold: 750, color: ink, align: 'end' }),
      text(173, 103, 'Force', { size: 17, align: 'end' }),
      line(261, 64, 325, 64, '#94aba0', 1.7, 'stroke-dasharray="4 4"'),
      line(261, 106, 325, 106, '#94aba0', 1.7, 'stroke-dasharray="4 4"'),
      `<path d="M319 64 H331 V106 H319" fill="none" stroke="${teal}" stroke-width="3.5"/>`,
      text(347, 79, '4', { size: 24, bold: 750, color: teal, align: 'start' }),
      text(347, 103, 'Distance', { size: 17, align: 'start' }),
      text(280, 216, 'The bracket measures how far the nail rises.', { size: 19, bold: 650 })
    ].join('');
  }

  function inclinedPlane() {
    return [
      `<path d="M78 166 L258 31 V166 Z" fill="${seafoam}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`,
      line(74, 173, 266, 173, '#a7bbaf', 1.5),
      '<g transform="translate(163 88) rotate(-36.87)">' +
        text(0, -7, '5 m', { size: 23, bold: 750, color: teal }) + '</g>',
      `<path d="M270 32 H279 V165 H270" fill="none" stroke="${orange}" stroke-width="3"/>`,
      text(289, 107, '3 m', { size: 21, bold: 750, align: 'start' }),
      `<path d="M242 166 V150 H258" fill="none" stroke="${muted}" stroke-width="2"/>`,
      text(427, 64, 'Ideal MA', { size: 22, bold: 700 }),
      text(427, 105, 'ramp length', { size: 19, color: teal }),
      line(360, 114, 494, 114),
      text(427, 138, 'vertical height', { size: 19 }),
      text(280, 220, '5 m ÷ 3 m ≈ 1.67', { size: 25, bold: 700 })
    ].join('');
  }

  function wedge() {
    return [
      motion,
      text(280, 24, 'Push down', { color: teal, bold: 700, size: 19 }),
      arrow(280, 34, 280, 65),
      `<g class="pb-wood-l"><path d="M137 129 H252 L274 186 L257 208 H137 Z" fill="${sand}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M146 147 Q164 141 185 147 T224 145 M169 191 Q192 183 225 193" fill="none" stroke="#b69b70" stroke-width="2"/></g>`,
      `<g class="pb-wood-r"><path d="M308 129 H423 V208 H271 L286 187 Z" fill="${sand}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M328 148 Q346 140 367 147 T408 145 M313 192 Q345 184 373 193" fill="none" stroke="#b69b70" stroke-width="2"/></g>`,
      `<path class="pb-blade" d="M237 85 Q236 81 241 81 H319 Q324 81 323 85 L280 188 Z" fill="${seafoam}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`,
      arrow(124, 170, 65, 170, orange), arrow(436, 170, 495, 170, orange),
      text(408, 80, 'Sloping face', { size: 17 }),
      line(359, 85, 319, 99, muted, 1.8),
      text(280, 237, 'The sloping faces push the material apart.', { size: 18, bold: 650 })
    ].join('');
  }

  const figures = { 7: sameWork, 8: stationaryOrMoving, 9: lubrication, 10: nailDistance, 11: inclinedPlane, 12: wedge };
  window.drawPhysicsB = n => figures[n]?.() || '';
})();
