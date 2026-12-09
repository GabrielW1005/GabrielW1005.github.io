// Diagrams for the first six questions. All coordinates use a 560 × 245 viewBox.
(() => {
  const ink = '#173737';
  const green = '#117f78';
  const orange = '#af5426';
  const pale = '#d9ede5';
  const soft = '#bed4cc';

  function line(x1, y1, x2, y2, color = ink, width = 2, extra = '') {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;
  }

  function label(x, y, value, size = 18, color = ink, weight = 600, anchor = 'middle') {
    return `<text x="${x}" y="${y}" fill="${color}" font-family="system-ui, sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${value}</text>`;
  }

  function arrow(x1, y1, x2, y2, color, width = 4) {
    const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    return line(x1, y1, x2, y2, color, width) +
      `<path d="M -11 -6 L 0 0 L -11 6" transform="translate(${x2} ${y2}) rotate(${angle})" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  function distance(x1, x2, y, value) {
    return line(x1, y, x2, y, ink, 1.8) +
      line(x1, y - 5, x1, y + 5) + line(x2, y - 5, x2, y + 5) +
      label((x1 + x2) / 2, y + 24, value, 18);
  }

  function caption(value) {
    return label(280, 231, value, 21, green, 700);
  }

  const motion = `<style>
    @keyframes qa-slide {0%,15%{transform:translateX(0)}75%,100%{transform:translateX(252px)}}
    @keyframes qa-chair {0%,15%{transform:translateX(0)}75%,100%{transform:translateX(284px)}}
    @keyframes qa-fill {0%,12%{transform:scaleX(0)}78%,100%{transform:scaleX(1)}}
    .qa-slide {animation:qa-slide 4.2s ease-in-out both}
    .qa-chair {animation:qa-chair 4.2s ease-in-out both}
    .qa-fill {transform-box:fill-box;transform-origin:left;animation:qa-fill 3.1s linear both}
    @media (prefers-reduced-motion:reduce) {
      .qa-slide,.qa-chair,.qa-fill {animation:none !important}
      .qa-slide {transform:translateX(252px)} .qa-chair {transform:translateX(284px)}
    }
  </style>`;

  function oneJoule() {
    const crate = `<rect x="-30" y="-42" width="60" height="42" rx="4" fill="${pale}" stroke="${ink}" stroke-width="2.4"/>
      <path d="M -25 -36 L 25 -6 M -25 -6 L 25 -36" stroke="${green}" stroke-width="2.2"/>
      <path d="M -29 -34 H 29 M -29 -7 H 29" fill="none" stroke="${green}" stroke-width="2"/>`;
    return label(280, 32, '1 N push', 21, orange, 700) +
      arrow(194, 51, 367, 51, orange, 4) +
      line(58, 145, 504, 145, ink, 2.5) +
      `<g transform="translate(148 144)" opacity=".31">${crate}</g>
       <g transform="translate(400 144)" opacity=".31">${crate}</g>
       <g transform="translate(148 144)"><g class="qa-slide">${crate}</g></g>` +
      distance(148, 400, 162, '1 m forward') + caption('1 N × 1 m = 1 joule');
  }

  function book(x, y) {
    return `<g transform="translate(${x} ${y})">
      <path d="M -29 -12 H 23 Q 29 -12 29 -6 V -2 H -29 Q -35 -6 -29 -12Z" fill="#f9f4dc" stroke="${ink}" stroke-width="1.9"/>
      <path d="M 27 -14 H -28 Q -37 -14 -37 -7 Q -37 1 -28 1 H 27" fill="none" stroke="${green}" stroke-width="4" stroke-linecap="round"/>
      <path d="M -24 -6 H 23" stroke="#bac7a9" stroke-width="1.5"/>
    </g>`;
  }

  function liftingBook() {
    const scene = (x, stage, elevation, title, subtitle, moving) => {
      const bottom = 147;
      return label(x, 28, stage, 18, green, 700) +
        line(x - 54, bottom, x + 54, bottom, soft, 2) +
        book(x, bottom - elevation - 2) +
        (moving ? arrow(x + 44, bottom - elevation + 4, x + 44, bottom - elevation - 29, orange, 3) : '') +
        label(x, 181, title, 19, ink, 700) + label(x, 207, subtitle, 16.5, ink, 500);
    };
    return line(183, 48, 183, 216, soft, 1, 'stroke-dasharray="2 6"') +
      line(377, 48, 377, 216, soft, 1, 'stroke-dasharray="2 6"') +
      scene(88, 'At rest', 0, 'On the desk', 'Speed is zero', false) +
      scene(280, 'Lift begins', 30, 'Speeding up', 'Speed and height rise', true) +
      scene(470, 'Lift continues', 65, 'Steady speed', 'Height keeps rising', true);
  }

  function movingChair() {
    const chair = `<path d="M -27 -70 H -19 L -15 -35 H 32 V -28 H -21 Z" fill="#e8ab7b" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M -18 -27 L -21 -2 M 27 -27 L 29 -2" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
      <path d="M -22 -67 L -18 -38" stroke="${orange}" stroke-width="1.5"/>`;
    return label(280, 29, '20 N push', 21, orange, 700) +
      arrow(188, 47, 370, 47, orange, 4) +
      line(55, 151, 505, 151, ink, 2.5) +
      `<g transform="translate(135 149)" opacity=".30">${chair}</g>
       <g transform="translate(419 149)" opacity=".30">${chair}</g>
       <g transform="translate(135 149)"><g class="qa-chair">${chair}</g></g>` +
      distance(135, 419, 166, '5 m forward') + caption('Work = 20 N × 5 m = 100 J');
  }

  function chairPower() {
    return label(280, 37, '100 J of work over 2 s', 21, ink, 700) +
      `<rect x="80" y="77" width="400" height="44" rx="5" fill="#e2ede7"/>
       <rect class="qa-fill" x="80" y="77" width="400" height="44" rx="5" fill="${green}"/>
       <rect x="80" y="77" width="400" height="44" rx="5" fill="none" stroke="${ink}" stroke-width="2.5"/>` +
      line(280, 79, 280, 119, 'white', 2) +
      line(80, 121, 80, 133) + line(280, 121, 280, 133) + line(480, 121, 480, 133) +
      label(80, 158, '0 s') + label(280, 158, '1 s') + label(480, 158, '2 s') +
      label(280, 199, 'Average power', 17, ink, 600) + caption('100 J ÷ 2 s = 50 J/s = 50 W');
  }

  function broom() {
    return `<g>
      <path d="M 113 45 L 379 159" stroke="${ink}" stroke-width="11" stroke-linecap="round"/>
      <path d="M 113 45 L 379 159" stroke="#d4a278" stroke-width="6" stroke-linecap="round"/>
      <path d="M 366 151 L 385 142 Q 408 152 451 169 L 429 209 Q 401 194 370 177Z" fill="#e7b470" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M 386 153 L 438 176 M 385 159 L 436 183 M 382 166 L 433 189 M 380 172 L 429 196" stroke="#96723d" stroke-width="2"/>
      <path d="M 365 153 L 381 147 L 391 151 L 377 181 L 365 174 Z" fill="${green}" stroke="${ink}" stroke-width="2"/>
    </g>` +
      line(83, 90, 125, 51, green, 2) + line(250, 64, 250, 103, orange, 2) +
      line(462, 112, 427, 169, green, 2) +
      `<circle cx="125" cy="51" r="6.5" fill="${green}" stroke="white" stroke-width="2"/>
      <circle cx="250" cy="103" r="6.5" fill="${orange}" stroke="white" stroke-width="2"/>
      <circle cx="427" cy="169" r="6.5" fill="${green}" stroke="white" stroke-width="2"/>` +
      label(80, 114, 'Fulcrum', 19, green, 700) + label(80, 137, 'Upper hand', 16, ink, 500) +
      label(250, 32, 'Input force', 19, orange, 700) + label(250, 54, 'Lower hand', 16, ink, 500) +
      label(478, 79, 'Load', 19, green, 700) + label(478, 101, 'At bristles', 16, ink, 500) +
      label(221, 223, 'The effort is between the fulcrum and the load.', 16, ink, 600);
  }

  function mechanicalAdvantage() {
    return label(100, 37, 'Input: 10 N', 20, orange, 700) +
      label(408, 37, 'Output: 30 N', 20, green, 700) +
      arrow(100, 52, 100, 107, orange, 4) + arrow(388, 109, 388, 55, green, 4) +
      `<rect x="73" y="119" width="351" height="10" rx="4" fill="#dab58d" stroke="${ink}" stroke-width="2"/>
       <path d="M 316 129 L 297 162 H 335Z" fill="${pale}" stroke="${ink}" stroke-linejoin="round" stroke-width="2"/>
       <circle cx="316" cy="128" r="4.5" fill="${green}"/>` +
      line(286, 163, 347, 163, ink, 2) +
      label(280, 196, 'Output force ÷ input force', 18) +
      caption('Mechanical advantage = 30 N ÷ 10 N = 3');
  }

  const diagrams = [oneJoule, liftingBook, movingChair, chairPower, broom, mechanicalAdvantage];
  window.drawPhysicsA = number => {
    const diagram = diagrams[number - 1];
    return diagram ? motion + diagram() : '';
  };
})();
