(() => {
  'use strict';
  const scenes = window.labScenes ||= {};
  const motion = window.labMotion ||= {};
  const ink = '#182e49', metal = '#8196b2', pale = '#dce9f7';
  const gold = '#ffca50', coral = '#d85742', muted = '#506985';
  const labelFont = 'font-family="system-ui, sans-serif" font-weight="650"';
  const clamp = n => Math.max(0, Math.min(1, Number(n) || 0));

  function label(x, y, text, length, color) {
    return `<g transform="translate(${x} ${y})">
      <rect x="0" y="0" width="${length}" height="27" rx="13.5" fill="#fff" stroke="#adbed1"/>
      <circle cx="15" cy="13.5" r="4.3" fill="${color}" stroke="${ink}" stroke-width="1.1"/>
      <text x="27" y="18.5" fill="${ink}" ${labelFont} font-size="14">${text}</text>
    </g>`;
  }

  function wheel(cx, cy, radius) {
    let spokes = '';
    for (let n = 0; n < 6; n++) {
      spokes += `<path d="M-4,-6 -7,-25 Q-3,-28 1,-27 L5,-9 Z" transform="rotate(${n*60})" fill="#9bacbf" stroke="${ink}" stroke-width="1.4"/>`;
    }
    return `<g transform="translate(${cx} ${cy}) scale(${radius/48})">
      <circle r="48" fill="#263748" stroke="${ink}" stroke-width="3"/>
      <circle r="40" fill="none" stroke="#42546a" stroke-width="2"/>
      <circle r="31" fill="#abbac9" stroke="#122536" stroke-width="3"/>
      <circle r="26" fill="#4a5c72" stroke="#dce6ec" stroke-width="1.1"/>
      ${spokes}<circle r="9" fill="#e4eaf0" stroke="${ink}" stroke-width="2"/>
      <circle r="3" fill="#667b92"/>
    </g>`;
  }

  scenes.jack = (q, variant) => {
    const pad = Boolean(variant);
    return `<title>Car jack with a rotating handle and lifting pad</title>
      <desc>A side view of the car sill, front tire, scissor jack and crank. The selected part is highlighted as the mechanism moves.</desc>
      <defs>
        <linearGradient id="j-body" x1="0" y1="0" x2=".24" y2="1" gradientUnits="objectBoundingBox">
          <stop stop-color="#8dbbff"/><stop offset=".62" stop-color="#547ed1"/><stop offset="1" stop-color="#4564ac"/>
        </linearGradient>
        <linearGradient id="j-window" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
          <stop stop-color="#f2fcff"/><stop offset="1" stop-color="#86b0d0"/>
        </linearGradient>
        <clipPath id="j-front-clip"><path d="M44 0H540L535 21 546 45 538 70 548 98 540 119 547 144 539 165 547 191 539 211 546 237 539 254 546 281H44Z"/></clipPath>
      </defs>
      <path d="M42 282H597" stroke="#a4b6c8" stroke-width="2"/>
      <ellipse cx="305" cy="281" rx="219" ry="4" fill="#bccbdd" opacity=".45"/>
      <g data-j="car" clip-path="url(#j-front-clip)">
        <ellipse cx="172" cy="227" rx="56" ry="55" fill="#203448"/>
        ${wheel(172,230,50)}
        <path d="M58 164 Q63 138 82 120 Q101 111 181 108 L249 63 Q265 52 300 49
          Q366 41 462 47 L564 53 L563 202 L231 203
          C228 178 207 165 181 164 C144 160 120 183 116 211 L78 211
          Q53 205 55 186Z"
          fill="url(#j-body)" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M193 108 L254 69 Q269 58 297 56 L342 53 L329 108 Z
          M350 53 Q416 49 464 55 L515 63 L530 107 L341 107 Z"
          fill="url(#j-window)" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M225 103 272 68 291 64 241 102Z M365 59 397 55 357 100 342 102Z"
          fill="#fff" opacity=".48"/>
        <path d="M75 145 Q132 134 190 136 Q276 118 342 119 H552 M236 191 Q344 185 552 183"
          fill="none" stroke="#afceff" stroke-width="2.5"/>
        <path d="M339 110 334 128 337 174 Q338 181 348 182 L483 179 Q490 177 491 169 L489 110"
          stroke="#304b86" stroke-width="1.7" fill="none"/>
        <path d="M77 146 94 134 117 132 110 144 82 154 68 154 Z"
          fill="#ffdf92" stroke="${ink}" stroke-width="2"/>
        <path d="M59 174 81 175 75 184 56 184" fill="#354e72" stroke="${ink}" stroke-width="1.4"/>
        <rect x="458" y="117" width="20" height="4.6" rx="2.3" fill="#d5e6fb" stroke="${ink}" stroke-width="1.4"/>
        <path d="M251 110 255 103 268 102 Q272 106 267 112Z" fill="#344e73" stroke="${ink}" stroke-width="1.6"/>
        <path d="M233 198 553 194 552 204 232 205Z" fill="#354b72" stroke="${ink}" stroke-width="1.7"/>
        <path d="M78 202 116 201 115 209 79 211Z" fill="#354b72" stroke="${ink}" stroke-width="1.7"/>
      </g>
      <g stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">
        <path d="M321 277 330 269 342 265 355 265 369 269 377 277 377 280 321 280Z" fill="${metal}" stroke-width="2.5"/>
        <path data-j="arm-shadow" d="" fill="none" stroke="#4b5b74" stroke-width="14"/>
        <path data-j="arms" d="" fill="none" stroke="#7998c5" stroke-width="8"/>
        <path data-j="arm-edge" d="" fill="none" stroke="#c6ddf4" stroke-width="1.5" stroke-dasharray="9 4"/>
        <path data-j="screw" d="" fill="none" stroke="${ink}" stroke-width="5"/>
        <path data-j="threads" d="" fill="none" stroke="#d2dfec" stroke-width="2" stroke-dasharray="1 4"/>
        <g data-j="joints"></g>
        <g data-j="pad">
          <path d="M333 -11 H365 V-7 Q363 -4 358 -4 L354 1 H344 L340 -4 333 -5Z" fill="${pad ? gold : metal}" stroke-width="2.5"/>
          <path d="M332 -12 H366" stroke="${ink}" stroke-width="3.5"/>
          ${pad ? '<rect x="327" y="-18" width="44" height="21" rx="7" fill="none" stroke="#b05022" stroke-width="1.7" stroke-dasharray="4 3"/>' : ''}
        </g>
        <path data-j="handle-edge" d="" fill="none" stroke="${ink}" stroke-width="7"/>
        <path data-j="handle" d="" fill="none" stroke="#a7bdd5" stroke-width="3.6"/>
        <g data-j="knob">
          ${pad ? '' : '<ellipse cx="10" cy="0" rx="22" ry="12" fill="#ffe19c" fill-opacity=".5" stroke="#ab552b" stroke-width="1.6" stroke-dasharray="4 3"/>'}
          <rect x="-2" y="-5" width="24" height="10" rx="4.5" fill="${pad ? metal : gold}" stroke-width="2"/>
          <path d="M4 -2 V2 M9 -2 V2 M14 -2 V2" stroke="#6a7182" stroke-width="1.15"/>
        </g>
      </g>
      ${label(449,295,pad ? 'Lifting pad' : 'Handle',pad ? 116 : 95,gold)}`;
  };

  function set(svg, part, attr, value) {
    svg.querySelector('[data-j="'+part+'"]').setAttribute(attr,value);
  }
  motion.jack = (svg,t) => {
    t = clamp(t);
    const cx=349, bottom=267, halfHeight=25+17*t;
    const dx=Math.sqrt(57*57-halfHeight*halfHeight), mid=bottom-halfHeight, top=bottom-2*halfHeight;
    const left=cx-dx, right=cx+dx;
    const lower=[cx,bottom].join(' '), upper=[cx,top].join(' ');
    const arm=`M${upper} L${right} ${mid} ${lower} ${left} ${mid} Z`;
    set(svg,'arms','d',arm); set(svg,'arm-shadow','d',arm); set(svg,'arm-edge','d',arm);
    const screw=`M${left-7} ${mid} H${right+12}`;
    set(svg,'screw','d',screw); set(svg,'threads','d',screw);
    const joints = svg.querySelector('[data-j="joints"]');
    if (!joints.firstElementChild) {
      for(let n=0;n<4;n++){
        const pin = document.createElementNS('http://www.w3.org/2000/svg','circle');
        pin.setAttribute('r','4.5'); pin.setAttribute('fill',pale); pin.setAttribute('stroke-width','1.7');
        joints.append(pin);
      }
    }
    [[cx,bottom],[left,mid],[right,mid],[cx,top]].forEach(([x,y],i)=>{
      joints.children[i].setAttribute('cx',x); joints.children[i].setAttribute('cy',y);
    });
    set(svg,'pad','transform',`translate(0 ${top})`);
    set(svg,'car','transform',`translate(0 ${-34*t})`);
    const phase=t*6*Math.PI+.6, end=right+87;
    const offsetX=10*Math.cos(phase), offsetY=19*Math.sin(phase);
    const crank=`M${right+3} ${mid} H${end} l${offsetX} ${offsetY} h12`;
    set(svg,'handle-edge','d',crank);set(svg,'handle','d',crank);
    set(svg,'knob','transform',`translate(${end+offsetX+12} ${mid+offsetY})`);
  };

  const swing = {x:275, y:239, hands:68, barrel:215, start:-151, end:-36};
  function onSwing(radius,angle) {
    const a = angle * Math.PI / 180;
    return [swing.x+radius*Math.cos(a),swing.y+radius*Math.sin(a)];
  }
  function arc(r,a,b) {
    const [x1,y1]=onSwing(r,a),[x2,y2]=onSwing(r,b);
    return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`;
  }

  scenes.bat = (q,variant) => {
    const barrel=Boolean(variant);
    return `<title>Baseball swing viewed from above</title>
      <desc>Watch a marker at the hands and a marker on the barrel as the bat swings through one angle about a fixed pivot. The selected marker leaves a trace.</desc>
      <defs>
        <linearGradient id="b-wood" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
          <stop stop-color="#f8d398"/><stop offset=".45" stop-color="#e4ac69"/><stop offset="1" stop-color="#c5814a"/>
        </linearGradient>
      </defs>
      <path d="M54 260 Q85 221 141 206 M88 282 Q118 253 146 240 M479 234 Q530 209 574 153"
        fill="none" stroke="#c6d6e7" stroke-width="2" stroke-dasharray="2 8"/>
      <g transform="translate(495 216) rotate(-13)" stroke-linejoin="round">
        <path d="M-26 -18 H26 V5 L0 27 -26 5Z" stroke="#b4c4d4" fill="#fff" stroke-width="2.3"/>
        <path d="M-21 -13 H21 V3 L0 21 -21 3Z" stroke="#e2e9ef" fill="none" stroke-width="1.25"/>
      </g>
      <path d="${arc(swing.hands,swing.start,swing.end)}" fill="none" stroke="#9bacc2" stroke-width="2" stroke-dasharray="3 6"/>
      <path d="${arc(swing.barrel,swing.start,swing.end)}" fill="none" stroke="#9bacc2" stroke-width="2" stroke-dasharray="3 6"/>
      <path data-b="trace" fill="none" stroke="${coral}" stroke-width="3.7" stroke-linecap="round"/>
      <g transform="translate(473 91) rotate(23)">
        <circle r="10.5" fill="#fffdf5" stroke="${ink}" stroke-width="1.8"/>
        <path d="M-5 -9Q2 -1 -5 9 M6 -8Q1 0 6 8" stroke="#af4948" fill="none" stroke-width="1.15"/>
        <path d="M-6 -5l3 -2m-1 6 3 -1m-5 6 3 2m7 -10 3 1m-5 2 3 1m-3 4 3 -1" stroke="#af4948" stroke-width=".85"/>
      </g>
      <g data-b="swing" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">
        <path d="M-34 6 Q-30 -11 -8 -17 L16 -14 27 -6 22 5 -3 16 -23 19Z" fill="#738dcc" stroke-width="2.5"/>
        <path d="M-10 -14 5 -15 22 -10 M-22 12 -3 8" fill="none" stroke="#aac0eb" stroke-width="2.5"/>
        <path d="M19 -12 44 -11 55 -7 68 -8 72 -4 69 1 49 2 23 6Z" fill="#d39a74" stroke-width="2"/>
        <path d="M40 -6 Q43 -9 47 -8 L50 -5 123 -6 Q142 -7 162 -11 Q193 -16 216 -13 Q227 -12 228 -5
          L228 6 Q228 12 216 13 Q188 14 158 9 Q137 5 121 5 L49 4 46 8 40 7Z"
          fill="url(#b-wood)" stroke-width="2.3"/>
        <path d="M140 -2 Q172 -6 206 -5 M174 3 Q194 1 212 3" fill="none" stroke="#b47b4b" stroke-width="1.25"/>
        <path d="M49 -5 86 -5 87 4 49 4Z" fill="#54687f" stroke-width="1.4"/>
        <path d="M52 -4 55 3 M58 -4 61 3 M64 -4 67 3 M70 -4 73 3 M77 -4 80 3" stroke="#cbd8e1" stroke-width="1.05"/>
        <path d="M15 1 45 2 56 -2 61 -9 68 -11 Q73 -12 75 -9 L72 -6
          Q79 -10 82 -7 Q85 -4 79 0 L73 5 Q65 9 58 9 L24 15Z"
          fill="#e2aa82" stroke-width="2"/>
        <path d="M61 -8 68 -4 m0 -5 6 -1 m-6 9 8 -5 m-13 8 7 -2" fill="none" stroke="#9a634e" stroke-width="1.1"/>
        <path d="M7 -4 21 -5 27 12 15 16 6 15Z" fill="#7a95cd" stroke-width="2"/>
        <path d="M18 -4 23 11" fill="none" stroke="#d7e5ff" stroke-width="2"/>
        <circle cx="${barrel?swing.barrel:swing.hands}" r="11" fill="none" stroke="#fff" stroke-width="4.8"/>
        <circle cx="${barrel?swing.barrel:swing.hands}" r="11" fill="none" stroke="${coral}" stroke-width="2.8"/>
        <circle cx="${barrel?swing.barrel:swing.hands}" r="3.2" fill="${coral}" stroke="#fff" stroke-width="1"/>
      </g>
      <circle cx="${swing.x}" cy="${swing.y}" r="4.5" fill="#fff" stroke="${ink}" stroke-width="2.5"/>
      <path d="M280 243 303 258 H322" fill="none" stroke="${muted}" stroke-width="1.2"/>
      <text x="328" y="263" ${labelFont} font-size="14" fill="${ink}">Pivot</text>
      ${label(449,295,barrel?'Barrel':'Hands',90,coral)}`;
  };
  motion.bat = (svg,t,q,variant) => {
    t=clamp(t);
    const angle = swing.start + (swing.end-swing.start)*t;
    svg.querySelector('[data-b="swing"]').setAttribute('transform', `translate(${swing.x} ${swing.y}) rotate(${angle})`);
    svg.querySelector('[data-b="trace"]').setAttribute('d', arc(variant ? swing.barrel : swing.hands, swing.start, angle));
  };
})();
