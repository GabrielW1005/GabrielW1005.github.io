/* Original student-facing objects. The worksheet supplies all labels and questions. */
(() => {
  'use strict';
  const ink = '#172e4f', blue = '#3264dd', dark = '#264ba6', light = '#bcd5ff';
  const ice = '#e2edff', paper = '#fffdf6', gold = '#f4be4b', ochre = '#ce9532';
  const steel = '#a6bacb', shade = '#cee0f4';

  const path = (d, fill = 'none', stroke = ink, width = 3) =>
    '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + width + '"/>';
  const circle = (x, y, r, fill, stroke = ink, width = 3) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + width + '"/>';
  const ellipse = (x, y, rx, ry, fill) =>
    '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"/>';
  const group = (transform, content) => '<g transform="' + transform + '">' + content + '</g>';
  const shadow = (x, y, rx) => ellipse(x, y, rx, 6, shade);
  function bolt(x, y, color = paper) {
    return circle(x, y, 3.4, color, ink, 1.7) + path('M' + (x - 1.3) + ' ' + (y + 1.3) + 'l2.6 -2.6', 'none', ink, 1.1);
  }
  function woodCase() {
    return path('M0 12L64 0l35 14-62 14Z', gold) +
      path('M0 12l37 16v56L0 67Z', ochre) +
      path('M37 28l62-14v55L37 84Z', '#efb448') +
      path('M8 22l21 10v39L8 61Zm33 12 49-11v37L41 73Z', 'none', '#785b37', 1.7) +
      path('M42 64l42-37 6-2v9L49 70l-7 2Z', '#f7cf7a', ink, 1.8) +
      path('M6 28l24 39M12 23l17 28', 'none', '#785b37', 1.8) +
      circle(42, 33, 1.7, ink, 'none') + circle(90, 62, 1.7, ink, 'none');
  }
  function book(cover) {
    return path('M0 22l78-20 43 19-78 21Z', cover) +
      path('M0 22l43 20v10L0 32Z', dark) +
      path('M43 42l78-21v9L43 52Z', paper) +
      path('M44 46l70-18m-69 22 68-18', 'none', steel, 1.3) +
      path('M5 34l38 18 78-22', 'none', dark, 3.6) +
      path('M12 22l38 17', 'none', light, 2);
  }
  function tire(x, y, r) {
    return circle(x,y,r,ink) + circle(x,y,r * 0.62,light,ink,2) + circle(x,y,r * 0.25,steel,ink,1.6);
  }
  function gear(x, y, r, teeth, rotation, color) {
    const pts = [];
    for (let tooth = 0; tooth < teeth; tooth++) {
      const radii = [0.82,1,1,0.82];
      [0,0.19,0.52,0.71].forEach((offset,i) => {
        const theta = (tooth + offset) * Math.PI * 2 / teeth + rotation;
        pts.push((r * radii[i] * Math.cos(theta)).toFixed(1) + ' ' + (r * radii[i] * Math.sin(theta)).toFixed(1));
      });
    }
    let parts = path('M' + pts.join('L') + 'Z', color);
    parts += circle(0,0,r * 0.62,ice,ink,2.5) + circle(0,0,r * 0.26,steel,ink,2.4);
    for (let i = 0; i < 3; i++) {
      const theta = 2 * Math.PI * i / 3 + rotation;
      parts += circle(Math.cos(theta) * r * 0.43, Math.sin(theta) * r * 0.43, r * 0.085, ink, 'none');
    }
    return group('translate(' + x + ' ' + y + ')', parts);
  }

  const art = {
    1: () => shadow(279,209,194) +
      path('M113 144l64-19 267 12-63 22Z', ice) +
      path('M113 144l268 15v13l-268-14Zm268 15 63-22v13l-63 22Z', blue) +
      path('M131 159l15 1v37l-14 1Zm223 13 13 1v28l-14 2Zm71-15 10-4v30l-10 4Z', steel) +
      group('translate(217 57) scale(1.11)', woodCase()) +
      path('M174 139l34 2m141 9 5-2m3 3 6-3m4 3 6-3', 'none', steel, 2) +
      bolt(124,152) + bolt(370,164),

    2: () => shadow(280,204,192) +
      path('M79 146l93-34 302 18-99 36Z', '#efc47b') +
      path('M79 146l296 20v12L79 158Z', '#d9a45f') +
      path('M375 166l99-36v11l-99 37Z', '#c99454') +
      path('M101 160l12 1v28l-12 3Zm252 18 13 1v22h-13Zm91-27 10-4v29l-10 4Z', steel) +
      group('translate(193 76) scale(1.32)', book(blue)) +
      path('M132 141l43 2m175 10 35 2m17-9 19-6', 'none', '#ac7f45', 1.6),

    5: () => {
      const broom = path('M44 68 61 4q3-7 9-3l-17 70Z', gold) +
        path('M28 66l32 7 4 38-59-12Z', '#edbc55') +
        path('M27 66l31 7-1 8-33-7Z', blue) +
        path('M23 79l-10 18m17-17-9 19m15-18-7 20m13-19-6 20m12-18-4 20m10-18-2 20', 'none', '#8d692d', 1.8);
      const hammer = path('M33 104 51 36l10 3-15 70q-7 5-13-5Z', gold) +
        path('M49 51l13 3-13 50q-6 5-13-4Z', blue) +
        path('M40 24l9-7 14 4 10 6 13 5-3 13-11-3-6-6-9-2-8 4-8-2-8-8-12 0q9-9 19-4Z', steel);
      const cracker = path('M17 47q-4-16 8-24 11-7 21 0l18 19 32 39q4 8-4 11l-53-55q-10-10-14-1l9 21Z', steel) +
        path('M19 47l10-3 12 13-4 6Zm10 20 12-9 12 3 51 27q7 6 1 12L49 76l-12 0Z', blue) +
        path('M40 39l5 3-1 3 6 4-1 3 5 4-3 5-16-17Z', gold) +
        circle(25,41,4.5,gold,ink,2) + path('M41 67l10-2m-1-4 5 3', 'none', ink, 1.7);
      const barrow = path('M3 47l19 4 13 10 42 0 15-6 8 5-33 18-37-2-9-14-18-7Z', blue) +
        path('M20 50l53 0 12-6 7 11-25 12-36-2Z', light) +
        path('M22 54 9 36H0m31 34-6 20m20-14 7 18h8l-10-20m7-1 27 9', 'none', ink, 4) +
        tire(89,84,14) + path('M93 81l10-13', 'none', ink,3);
      return shadow(83,181,49) + shadow(204,182,42) + shadow(331,181,48) + shadow(463,181,57) +
        group('translate(42 58)',broom) + group('translate(149 54)',hammer) +
        group('translate(270 57)',cracker) + group('translate(410 69)',barrow);
    },

    7: () => shadow(280,195,198) +
      path('M172 171l179-98 61 19-179 99Z', ice) +
      path('M233 191l179-99v87Z', light) +
      path('M251 181l149-80v70Z', blue) +
      path('M279 168l25-14v11Zm45-24 25-14v25Zm48-26 17-9v40Z', ice, ink, 2) +
      path('M189 166l41 13m-13-27 41 13m-13-28 41 13m-13-29 41 13m-12-28 40 13m-12-29 41 13', 'none', steel, 2.5) +
      group('translate(105 117) scale(.74)', woodCase()),

    8: () => shadow(280,200,170) +
      path('M145 143l50-20 216 12-53 23Z', '#93b6ff') +
      path('M145 143l213 15v16l-213-15Z', blue) +
      path('M358 158l53-23v15l-53 24Z', dark) +
      path('M160 143l-17-61q-1-8 6-11l27-10q6-2 9 5l16 55', 'none', ink,9) +
      path('M160 142l-17-60q-1-8 6-10l27-10q5-2 8 5l16 53', 'none', steel,4.5) +
      path('M147 72l23-9', 'none', gold,8) +
      tire(178,170,16) + tire(331,181,16) + tire(385,165,11) +
      path('M177 155v13m153-1v14m53-26 2 9', 'none', ink, 5) +
      path('M204 140l95 7m-69-14 96 7', 'none', blue, 2) +
      bolt(153,151) + bolt(349,165),

    9: () => shadow(282,202,174) +
      path('M134 170l13-51q8-28 44-31l106-7q36-2 54 26l18 48-21 29-187 6Z', ice) +
      path('M142 171l208-12-6 20-184 11Z', light) +
      gear(213,119,62,12,0.05,blue) + gear(302,104,38,9,0.19,gold) +
      bolt(157,172) + bolt(344,163) +
      group('translate(13 14)', path('M339 155l26-6 7-23 22-3 9 13 13 36-38 10-30-12Z', gold) +
        path('M345 157l-29-15-15-16-4 3 13 22 34 19Z', steel) +
        path('M376 123l22-6 11 5-12 6Z', blue) +
        path('M398 142q16-6 23 4l2 11-11 6-2-6 6-4-2-6-10 2', 'none', ink, 4)),

    11: () => shadow(279,205,196) +
      path('M93 175l243-116 70 24-241 117Z', ice) +
      path('M165 200 406 83v94Z', light) +
      path('M188 188l202-97v74Z', blue) +
      path('M221 174l29-14v12Zm47-21 28-14v26Zm47-24 28-13v38Zm44-21 17-8v48Z', ice, ink, 2) +
      path('M119 169l52 18m-17-34 52 18m-17-34 52 18m-17-34 52 18m-17-35 52 18m-17-35 52 18', 'none', steel, 3) +
      path('M405 175l31-7v-7l-30 7m-70-109 17-8 66 22-13 10', light),

    12: () => shadow(280,205,165) +
      path('M133 143l42-28 117 4-38 34Z', '#f0c079') +
      path('M133 143l121 10v40l-121-10Z', ochre) +
      path('M254 153l38-34v38l-38 36Z', '#a7773e') +
      path('M278 156l43-33 102 8-43 36Z', '#f0c079') +
      path('M278 156l102 11v38l-102-12Z', ochre) +
      path('M380 167l43-36v35l-43 39Z', '#a7773e') +
      path('M145 157q32 3 54 1 25-1 44 5m-86 8q31 4 55 1m77-1q29 0 48 7m-29 4 54 8', 'none', '#895f35',2) +
      path('M245 51l52-14 30 12-54 15Z', '#a4c4ff') +
      path('M245 51l28 13 2 100Z', blue) +
      path('M273 64l54-15-52 115Z', light) +
      path('M251 51l42-10m-12 28 31-10', 'none', paper, 2),

    15: () => {
      const screwDriver = path('M65 44 19 97l-13 7 4-14 48-54Z', steel) +
        path('M55 40l7-11 10 3 10 9-3 9-10 1Z', gold) +
        path('M62 29 89 1q6-6 13 0l10 8q8 7 4 14L81 50Z', blue) +
        path('M76 32l20-22m-13 28 21-23', 'none', light,3);
      const scissors = path('M58 66 9 9q-8-11-8-16l75 58Z', steel) +
        path('M60 61 22 5q-5-8-4-14l65 58Z', ice) +
        path('M69 53l27 20m-25-12 17 26', 'none', ink, 7) +
        path('M91 70q9-10 23-1 20 14 7 23-10 8-24-3-12-10-6-19Z', blue) +
        path('M99 75q6-5 14 3 11 9 4 12-5 3-13-3-9-8-5-12Z', paper, ink, 2) +
        path('M87 85q12-6 23 7 14 18-1 23-10 4-20-11-8-11-2-19Z', blue) +
        path('M94 91q7-2 13 9 6 10-2 10-5-1-10-8-5-8-1-11Z', paper, ink,2) +
        circle(67,56,4.5,gold,ink,2);
      return shadow(174,195,78) + shadow(387,195,87) +
        group('translate(106 50) scale(1.15)',screwDriver) + group('translate(319 53) scale(1.12)',scissors);
    },

    16: () => shadow(290,203,205) +
      path('M169 72l26-15 161 0-24 16Z', ice) +
      path('M169 72h163v86H169Z', '#7ca6ef') +
      path('M332 73l24-16v85l-24 16Z', dark) +
      path('M181 84h139v60H181Z', light) +
      path('M189 93h122m-122 13h122m-122 13h122m-122 13h122', 'none', '#83a7d5', 2) +
      path('M160 158h179l3-53 24-11h28l36 39 15 7v33H160Z', blue) +
      path('M355 104h34l23 26h-58Z', ice) +
      path('M356 134h51v26m-13-52v23', 'none', dark,2) +
      path('M426 140h15v10h-12Z',gold) +
      path('M164 163h173m20-21h7m61 21h22', 'none', ink,3) +
      tire(210,176,21) + tire(397,176,21) +
      group('translate(88 135) scale(.72)',woodCase()),

    17: () => shadow(283,202,172) +
      path('M310 61l22-10 103 15v120l-21 11-104-16Z', '#ddd1bf') +
      path('M310 61l104 15v121l-104-16Z', '#f1e1c7') +
      path('M414 76l21-10v120l-21 11Z', '#d4b792') +
      path('M311 92l103 15m-103 14 103 16m-103 13 103 16m-66-99v30m38 5v31m-58-9v31m40 6v30m46-85 20-10m-20 39 20-10m-20 40 20-10', 'none', '#a99a87',2.2) +
      group('translate(117 134) scale(1.25)',book(blue)) +
      path('M113 191l37 5m169-5 16 3', 'none',steel,1.6)
  };
  window.drawPromptArt = (number) => art[number]
    ? '<g stroke-linejoin="round" stroke-linecap="round">' + art[number]() + '</g>'
    : '';
})();
