(() => {
  'use strict';

  window.labScenes = window.labScenes || {};
  window.labMotion = window.labMotion || {};

  const ink = '#173452';
  const blue = '#304faf';
  const pale = '#c8d5fa';
  const orange = '#a53d24';
  const start = 151;
  const travel = 138;

  function surface(isFloor) {
    const edge = isFloor ? '#b9bed1' : '#d9b380';
    const top = isFloor ? '#e4e6ef' : '#f8deae';
    const details = isFloor
      ? '<path d="M117 211l-13 15m111-15-13 15m111-15-13 15m111-15-13 15m111-15-13 15" stroke="#aeb7c8" stroke-width="1.6"/><path d="M86 216h14m48 4h8m129-4h7m54 2h13m72 3h7m90-6h15" stroke="#b6bfcd" stroke-width="2" stroke-linecap="round"/>'
      : '<path d="M74 216h41m35 4h62m63-6h28m48 5h61m24-5h41m22 6h31" stroke="#a67c4b" stroke-width="1.2" opacity=".6" stroke-linecap="round"/><path d="M454 230h39m-23 3h33m36-4h13" stroke="#916a46" stroke-width="1" stroke-linecap="round"/>';
    const lower = isFloor
      ? '<path d="M104 226v12m98-12v12m98-12v12m98-12v12m98-12v12" stroke="#8796ac" stroke-width="1.4"/>'
      : '<path d="M76 238h13v30H76zM548 238h13v30h-13z" fill="#d4deef" stroke="#617791" stroke-width="1.6"/><path d="M80 242v23m472-23v23" stroke="white" stroke-width="1.3"/>';
    return '<g stroke-linejoin="round">'+
      '<path d="M52 226l19-16h523l-19 16z" fill="'+top+'" stroke="'+ink+'" stroke-width="2.2"/>'+
      '<path d="M52 226h523v12H52z" fill="'+edge+'" stroke="'+ink+'" stroke-width="2.2"/>'+
      '<path d="M575 226l19-16v12l-19 16z" fill="'+edge+'" stroke="'+ink+'" stroke-width="2.2"/>'+
      details+lower+'</g>';
  }

  function textbook() {
    return '<g stroke-linejoin="round" stroke-linecap="round">'+
      '<ellipse cx="152" cy="218" rx="80" ry="6" fill="#253c5e" opacity=".12"/>'+
      '<path d="M86 200l22-23h123v20l-23 24H86q-5-1-5-6v-10q0-4 5-5z" fill="'+ink+'" stroke="'+ink+'" stroke-width="2.4"/>'+
      '<path d="M207 200l22-23v19l-22 22z" fill="#c4c4b8" stroke="'+ink+'" stroke-width="1.8"/>'+
      '<path d="M86 200h122v17H88q-4 0-4-4v-9q0-3 2-4z" fill="#fff7df" stroke="'+ink+'" stroke-width="1.8"/>'+
      '<path d="M92 204h110m-107 4h104m-109 4h113m7-11 16-17m-16 22 16-17m-16 22 16-17" fill="none" stroke="#b7a88d" stroke-width=".95"/>'+
      '<path d="M83 217h124l24-24 2 3-24 25H85q-3 0-3-2z" fill="#3855b0" stroke="'+ink+'" stroke-width="1.8"/>'+
      '<path d="M82 200l23-26h128l-24 26z" fill="#677fdf" stroke="'+ink+'" stroke-width="2.7"/>'+
      '<path d="M84 196l21-22h10l-24 26h-9z" fill="'+blue+'"/>'+
      '<path d="M88 200h120l24-26" fill="none" stroke="#aab7ef" stroke-width="1.8"/>'+
      '<g transform="matrix(1 0 -.88 .94 112 178)"><path d="M0 0h4v16H0z" fill="#f9cf66"/>'+
      '<text x="9" y="7" fill="white" font-family="Arial,sans-serif" font-size="7.8" font-weight="700" letter-spacing=".8">PHYSICAL</text>'+
      '<text x="9" y="16" fill="white" font-family="Arial,sans-serif" font-size="7.8" font-weight="700" letter-spacing=".8">SCIENCE</text>'+
      '<g transform="translate(91 8)" stroke="#dfe6ff" stroke-width="1" fill="none"><ellipse rx="10" ry="3.3"/><ellipse rx="10" ry="3.3" transform="rotate(56)"/><ellipse rx="10" ry="3.3" transform="rotate(-56)"/><circle r="1.5" fill="#ffdb75" stroke="none"/></g></g>'+
      '<path d="M207 200l24-25m-26 25v18" fill="none" stroke="#2b4572" stroke-width="2.2"/>'+
      '</g>';
  }

  function scale(isFloor) {
    const ticks = Array.from({length:9}, (_,i)=> {
      const x = 317+i*5;
      return '<path d="M'+x+' 194v'+(i%2===0?5:3)+'" />';
    }).join('');
    const indicator = isFloor ? 352 : 322;
    return '<g stroke-linecap="round" stroke-linejoin="round">'+
      '<path d="M219 203h64m-66-3q6-6 10 0t-8 5" fill="none" stroke="'+ink+'" stroke-width="2.5"/>'+
      '<path d="M282 203q1-8 8-6q4 1 3 5h10" fill="none" stroke="'+ink+'" stroke-width="2.5"/>'+
      '<rect x="300" y="187" width="83" height="31" rx="7" fill="#94a7ce" stroke="'+ink+'" stroke-width="2.3"/>'+
      '<rect x="303" y="189" width="76" height="25" rx="5" fill="#fcfaff"/>'+
      '<rect x="309" y="193" width="61" height="17" rx="3" fill="#dce5f3" stroke="#637994" stroke-width="1"/>'+
      '<g fill="none" stroke="#45617c" stroke-width="1">'+ticks+'</g>'+
      '<path d="M'+indicator+' 201l-3 6h6z" fill="#ba4b31" stroke="#743728" stroke-width=".7"/>'+
      '<path d="M383 203h10q4-8 11-5q6 4 2 9q-6 6-12-4" fill="none" stroke="'+ink+'" stroke-width="2.4"/>'+
      '<path d="M414 203h44" stroke="#be5034" stroke-width="3"/><path d="M455 197l10 6-10 6" fill="#be5034"/>'+
      '<text x="442" y="185" text-anchor="middle" font-size="13" font-weight="700" fill="'+orange+'">Pull</text></g>';
  }

  window.labScenes.book = function(q, variant) {
    const isFloor = Number(variant)===1;
    const force = isFloor ? 8 : 2;
    const surfaceName = isFloor ? 'Floor' : 'Desk';
    const q2 = Number(q)===2;
    const friction = q2
      ? '<g stroke-linecap="round" stroke-linejoin="round"><path d="M113 217H77" stroke="#304f94" stroke-width="3"/><path d="M81 211l-10 6 10 6" fill="#304f94"/><path d="M79 209v-35l-8-9" stroke="#5e7291" stroke-width="1.2" fill="none"/><text x="74" y="155" text-anchor="middle" font-size="13" font-weight="700" fill="#304f94">Friction</text></g>'
      : '';
    return '<title>Pulling a book across the '+surfaceName.toLowerCase()+'</title><desc>A spring scale pulls a book horizontally across the '+surfaceName.toLowerCase()+' at constant speed. Its reading is '+force+' newtons. The travel markers are half a meter apart.'+(q2?' A separate arrow indicates the direction in which surface friction acts.':'')+'</desc>'+
      '<g font-family="Arial, Helvetica, sans-serif" fill="'+ink+'">'+
      surface(isFloor)+
      '<g stroke="#8091a7" stroke-width="1.25" stroke-dasharray="3 4"><path d="M'+start+' 237v34m'+travel+'-34v34"/></g>'+
      '<g stroke="'+ink+'" stroke-width="1.5" fill="none"><path d="M'+start+' 273h'+travel+'m-'+travel+'-5v10m'+travel+'-10v10"/></g>'+
      '<text x="'+(start+travel/2)+'" y="297" text-anchor="middle" font-size="17" font-weight="700">0.5 m</text>'+
      '<text x="493" y="273" text-anchor="middle" font-size="14" font-weight="700" fill="#435c76">'+surfaceName+'</text>'+
      '<path d="M493 254v-12" stroke="#687f94" stroke-width="1.3"/>'+
      '<g data-book-train="true">'+
      textbook()+scale(isFloor)+friction+
      '<path d="M341 183v-29l-17-18v-7" stroke="#536c87" stroke-width="1.5" fill="none"/><circle cx="341" cy="183" r="2.6" fill="#536c87"/>'+
      '<g transform="translate(276 74)"><rect width="97" height="55" rx="9" fill="#fff" stroke="#9fb0c8" stroke-width="1.4"/>'+
      '<text x="48.5" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#526780">Spring scale</text>'+
      '<text x="48.5" y="42" text-anchor="middle" font-size="23" font-weight="700">'+force+' N</text></g>'+
      '</g></g>';
  };

  window.labMotion.book = function(svg,t) {
    const train=svg.querySelector('[data-book-train]');
    if (train) train.setAttribute('transform','translate('+(Math.max(0,Math.min(1,t))*travel).toFixed(2)+' 0)');
  };
})();
