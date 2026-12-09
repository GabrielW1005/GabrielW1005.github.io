(() => {
  "use strict";

  const ink = "#173737";
  const teal = "#117f78";
  const orange = "#df783e";
  const paleTeal = "#dcefe8";
  const paleOrange = "#fae1c8";
  const muted = "#526a68";

  function label(x, y, value, options = {}) {
    const { anchor = "start", color = ink, size = 17, weight = 600 } = options;
    return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" stroke="none">${value}</text>`;
  }

  function arrow(x1, y1, x2, y2, color, width = 4) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const baseX = x2 - 10 * dx;
    const baseY = y2 - 10 * dy;
    return `<path d="M${x1} ${y1} L${baseX} ${baseY}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>
      <path d="M${x2} ${y2} L${baseX - 5.5 * dy} ${baseY + 5.5 * dx} L${baseX + 5.5 * dy} ${baseY - 5.5 * dx} Z" fill="${color}"/>`;
  }

  function leader(path) {
    return `<path d="${path}" fill="none" stroke="${muted}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  function wheel(x, y, r) {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}"/><circle cx="${x}" cy="${y}" r="${r * .44}" fill="white"/>`;
  }

  function caption(value) {
    return `<path d="M24 202H536" stroke="#c9dcd6"/>${label(280, 226, value, {anchor:"middle", size:16, weight:600})}`;
  }

  function opener() {
    return `<path d="M148 191V166Q148 158 157 151L170 139V116H198V139L211 151Q220 158 220 166V191Z" fill="${paleTeal}" stroke="${teal}" stroke-width="3"/>
      <path d="M165 117L167 109H201L204 117L200 122L196 119L190 122L184 119L177 122L172 119L167 122Z" fill="${paleOrange}" stroke="${ink}" stroke-width="2.5"/>
      <path d="M170 109L174 100L198 92Q207 89 217 86L390 42Q399 41 402 48Q404 55 396 58L218 106L205 109L203 122L195 120L195 113L201 101L177 106L177 111Z" fill="#a6c9bf" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="174" cy="109" r="4.8" fill="${teal}"/>
      ${leader("M126 87H150L172 107")}${label(42, 82, "Pivot on cap")}
      ${arrow(216, 139, 216, 113, orange, 3.5)}${label(230, 142, "Cap lifts", {color:ink})}
      ${arrow(383, 42, 383, 12, teal)}${label(418, 29, "Lift handle", {color:teal})}
      ${caption("The long handle moves farther and lifts the cap with more force.")}`;
  }

  function ramp() {
    return `<path d="M43 181H520" fill="none" stroke="#b7c9c3" stroke-width="3"/>
      <path d="M65 179L369 82V179Z" fill="${paleTeal}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M369 82H487V179H369Z" fill="#e6ece8" stroke="${ink}" stroke-width="3"/>
      <path d="M384 81V24H453V81" fill="${paleOrange}" stroke="${ink}" stroke-width="3"/>
      <circle cx="441" cy="57" r="3" fill="${ink}"/>
      <g transform="translate(203 132) rotate(-17.7)"><path d="M-35 -16H32V-41" stroke="${ink}" stroke-width="5" fill="none"/><rect x="-27" y="-47" width="49" height="30" rx="3" fill="${paleOrange}" stroke="${ink}" stroke-width="2.5"/>${wheel(-22,-7,7)}${wheel(20,-7,7)}</g>
      ${arrow(231, 105, 303, 82, teal)}${label(141, 65, "Push along ramp", {color:teal})}
      <path d="M338 94V177M333 94H343M333 177H343" stroke="${orange}" stroke-width="2.6" fill="none"/>
      ${label(319, 159, "Rise", {anchor:"end", size:15})}
      ${caption("The cart reaches the doorway over a longer distance with less force.")}`;
  }

  function knob() {
    return `<path d="M100 25H352V190H100Z" fill="#f1eee3" stroke="#b8b7a6" stroke-width="2"/>
      <rect x="100" y="25" width="12" height="165" fill="#e5decb"/>
      <circle cx="229" cy="107" r="61" fill="#b7cec5" stroke="${ink}" stroke-width="3"/>
      <circle cx="225" cy="103" r="52" fill="${paleTeal}" stroke="${teal}" stroke-width="2.5"/>
      <circle cx="225" cy="103" r="10" fill="${orange}" stroke="${ink}" stroke-width="2.5"/>
      <path d="M225 103L261 79" stroke="${teal}" stroke-width="3" stroke-linecap="round"/>
      <path d="M171 63A66 66 0 0 1 277 66" fill="none" stroke="${teal}" stroke-width="4" stroke-linecap="round"/>
      ${arrow(272,58,280,72,teal)}
      ${leader("M285 95L316 63H359")}${label(369, 66, "Wide knob")}
      ${leader("M235 105L295 139H359")}${label(369, 143, "Narrow axle")}
      ${label(369, 165, "(inside door)", {size:15,color:muted,weight:500})}
      ${caption("Turning the wide knob turns the small axle that moves the latch.")}`;
  }

  function pulley() {
    return `<rect x="247" y="22" width="11" height="165" rx="4" fill="#cbd8d3" stroke="${ink}" stroke-width="2.5"/>
      <path d="M252 25H277V34" fill="none" stroke="${ink}" stroke-width="5"/>
      <circle cx="278" cy="52" r="21" fill="${paleTeal}" stroke="${ink}" stroke-width="3"/>
      <circle cx="278" cy="52" r="4" fill="${teal}"/>
      <path d="M254 163V52A24 24 0 0 1 302 52V153" stroke="${muted}" stroke-width="3" fill="none"/>
      <g class="pc-flag"><path d="M254 95Q235 84 218 94Q201 102 184 94V128Q202 137 220 127Q238 119 254 131Z" fill="${orange}" stroke="${ink}" stroke-width="2.5"/></g>
      ${arrow(161,139,161,83,teal)}${label(147, 117, "Flag rises", {anchor:"end",color:teal})}
      ${arrow(324,86,324,148,orange)}${label(338, 119, "Pull down", {color:ink})}
      ${label(324, 36, "Fixed pulley", {size:16})}
      ${caption("Pulling down on one side of the rope raises the flag on the other.")}`;
  }

  function wedge() {
    return `<path d="M201 83Q173 72 151 92Q127 114 143 151Q159 188 185 181Q202 176 215 181L249 100Q231 83 201 83Z" fill="#eaa57e" stroke="${ink}" stroke-width="3"/>
      <path d="M269 102Q291 81 314 84Q346 82 360 110Q372 135 348 167Q334 188 312 180Q302 177 295 181Z" fill="#eaa57e" stroke="${ink}" stroke-width="3"/>
      <path d="M254 89Q253 74 266 62" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>
      <path d="M246 54H271L265 112L257 138L249 112Z" fill="#cadae0" stroke="${ink}" stroke-width="3"/>
      <rect x="247" y="16" width="22" height="43" rx="5" fill="${teal}" stroke="${ink}" stroke-width="3"/>
      ${arrow(297,22,297,64,teal)}${label(310,45,"Push down",{color:teal})}
      ${arrow(210,142,165,142,ink)}${arrow(303,142,346,142,ink)}
      ${leader("M265 108L364 83H390")}${label(394,87,"Sloping face",{size:16})}
      ${caption("The blade moves down. Its sloping faces push the apple apart.")}`;
  }

  function screw() {
    return `<rect x="272" y="30" width="107" height="151" rx="3" fill="#eed0a6" stroke="${ink}" stroke-width="3"/>
      <path d="M289 43V170M309 54V148M329 38V115M348 86V169M365 39V70" stroke="#c49a70" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M276 75H259V139Q258 157 242 157Q229 157 226 143" fill="none" stroke="${ink}" stroke-width="10" stroke-linecap="round"/>
      <g class="pc-screw"><path d="M213 89H306L322 97L306 105H213Z" fill="#c8d9d5" stroke="${ink}" stroke-width="2.5"/>
      <path d="M220 89L230 104M232 89L242 104M244 89L254 104M256 89L266 104M268 89L278 104M280 89L290 104M292 89L302 104" stroke="${teal}" stroke-width="2.6"/>
      <path d="M213 84H204V110H213Z" fill="${ink}"/></g>
      <path d="M192 84Q179 73 175 89Q170 110 185 118" fill="none" stroke="${teal}" stroke-width="3.5"/>
      ${arrow(181,116,194,117,teal,3.5)}${label(144,106,"Turn",{anchor:"end",color:teal})}
      ${arrow(214,60,253,60,orange)}${label(115,48,"Screw advances",{size:16})}
      ${label(397,65,"Board")}${leader("M378 71L393 64")}
      ${label(153,172,"Hook",{size:16})}${leader("M196 167L228 152")}
      ${caption("The thread turns rotation into forward motion and holds the hook.")}`;
  }

  function scissors() {
    return `<path d="M270 15V187" stroke="#dae5df" stroke-width="2"/>
      ${label(130, 34, "Simple machine", {anchor:"middle",size:18})}
      ${label(407, 34, "Compound machine", {anchor:"middle",size:18})}
      <path d="M105 131L125 94L145 131Z" fill="${paleOrange}" stroke="${ink}" stroke-width="3"/>
      <path d="M49 108L217 74" stroke="${ink}" stroke-width="10" stroke-linecap="round"/>
      <path d="M49 105L217 71" stroke="${teal}" stroke-width="6" stroke-linecap="round"/>
      ${label(130, 164, "One lever", {anchor:"middle"})}
      <path d="M383 104L485 59L448 92L395 115Z" fill="#c2d4d3" stroke="${ink}" stroke-width="2.5"/>
      <path d="M381 109L489 139L448 114L395 99Z" fill="#dae7e1" stroke="${ink}" stroke-width="2.5"/>
      <path d="M387 105L355 83M388 108L354 133" fill="none" stroke="${ink}" stroke-width="8"/>
      <ellipse cx="342" cy="75" rx="20" ry="11" transform="rotate(25 342 75)" fill="#fff" stroke="${teal}" stroke-width="7"/>
      <ellipse cx="338" cy="141" rx="21" ry="12" transform="rotate(-31 338 141)" fill="#fff" stroke="${teal}" stroke-width="7"/>
      <circle cx="389" cy="106" r="6" fill="${orange}" stroke="${ink}" stroke-width="2"/>
      ${label(403, 177, "Scissors", {anchor:"middle"})}
      ${caption("Scissors use levers at the pivot and wedges along the blade edges.")}`;
  }

  function loading() {
    return `<path d="M35 177H522" stroke="#cad7d2" stroke-width="3"/>
      <path d="M61 175L350 85L352 92L66 182Z" fill="#aad1c3" stroke="${ink}" stroke-width="3"/>
      <path d="M345 119H510V149H345Z" fill="#64847b" stroke="${ink}" stroke-width="3"/>
      <path d="M345 85H452V132H345Z" fill="#d4e5de" stroke="${ink}" stroke-width="3"/>
      <path d="M451 58H477L500 91L510 99V128H451Z" fill="${teal}" stroke="${ink}" stroke-width="3"/>
      <path d="M461 66H474L489 90H461Z" fill="#f1f8f5" stroke="${ink}" stroke-width="2"/>
      ${wheel(374,158,19)}${wheel(476,158,19)}
      <g transform="translate(202 131) rotate(-17.3)">
        <g class="pc-cart"><path d="M-41 -18H39V-48" fill="none" stroke="${teal}" stroke-width="5" stroke-linecap="round"/>
        <rect x="-30" y="-55" width="57" height="36" rx="2" fill="${paleOrange}" stroke="${ink}" stroke-width="2.5"/>
        <path d="M-25 -50L21 -24M21 -50L-25 -24" stroke="#b57a4f" stroke-width="2"/>
        ${wheel(-24,-9,8)}${wheel(24,-9,8)}</g>
      </g>
      ${arrow(170,65,253,39,teal)}${label(81,48,"Roll uphill",{color:teal})}
      ${leader("M254 116L266 144H283")}${label(291,150,"Ramp", {size:16})}
      ${label(77,193,"Cart wheels and axles", {size:15})}${leader("M185 169L182 153")}
      ${caption("The cart rolls the crate. The ramp lets it reach the truck gradually.")}`;
  }

  function zeroWork() {
    return `<path d="M271 15V187" stroke="#dae5df" stroke-width="2"/>
      ${label(137,33,"Pushing a fixed wall",{anchor:"middle",size:17})}
      ${label(413,33,"Carrying a level book",{anchor:"middle",size:17})}
      <rect x="164" y="53" width="49" height="98" fill="#e3e9e5" stroke="${ink}" stroke-width="2.5"/>
      <path d="M164 77H213M164 102H213M164 126H213M187 53V77M176 77V102M195 102V126M183 126V151" fill="none" stroke="#9aafa6" stroke-width="2"/>
      ${arrow(67,100,158,100,teal)}${label(85,81,"Force",{size:15,color:teal})}
      ${label(137,178,"Wall stays still",{anchor:"middle",size:16})}
      <path d="M334 100L399 85L450 100L384 118Z" fill="#a4cebe" stroke="${ink}" stroke-width="2.5"/>
      <path d="M334 100V109L384 128L450 109V100L384 118Z" fill="#f1f0d9" stroke="${ink}" stroke-width="2.5"/>
      ${arrow(387,161,387,130,teal)}${label(400,156,"Upward force",{size:15,color:teal})}
      ${arrow(397,70,479,70,orange)}${label(397,57,"Motion",{size:15})}
      ${label(413,183,"Force is perpendicular to motion",{anchor:"middle",size:15})}
      ${caption("In both cases, the pictured force does zero work on the object.")}`;
  }

  const machines = [opener, ramp, knob, pulley, wedge, screw];
  const scenes = {15: scissors, 16: loading, 17: zeroWork};

  window.drawPhysicsC = (n, machineIndex = 0) => {
    const scene = n === 13 || n === 14 ? machines[machineIndex] || machines[0] : scenes[n];
    if (!scene) return "";
    return `<style>
      @keyframes pc-raise {0%,16%,100%{transform:translateY(6px)}55%,79%{transform:translateY(-13px)}}
      @keyframes pc-roll {0%,16%,100%{transform:translateX(-7px)}55%,79%{transform:translateX(9px)}}
      @keyframes pc-advance {0%,16%,100%{transform:translateX(-4px)}55%,79%{transform:translateX(3px)}}
      @media (prefers-reduced-motion:no-preference){.pc-flag{animation:pc-raise 4s ease-in-out infinite}.pc-cart{animation:pc-roll 4s ease-in-out infinite}.pc-screw{animation:pc-advance 4s ease-in-out infinite}}
    </style><g font-family="system-ui, sans-serif" pointer-events="none">${scene()}</g>`;
  };
})();
