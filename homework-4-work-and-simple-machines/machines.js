(() => {
  'use strict';
  const scenes = window.labScenes || (window.labScenes = {});
  const motion = window.labMotion || (window.labMotion = {});
  const ink = '#203654', mid = '#486382', blue = '#4273ac', pale = '#c5d8ed';
  const yellow = '#ffd064', coral = '#ec7863';
  const font = 'system-ui, Arial, sans-serif';

  function scene(label, body) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 330" width="100%" height="100%" role="img" aria-label="${label}" fill="none" font-family="${font}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
  }
  function text(x,y,words,size=18,weight=600,anchor='middle',color=ink) {
    return `<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}">${words}</text>`;
  }
  function tick(cx,cy,r1,r2,angle,width,color=ink) {
    const a=angle*Math.PI/180, dx=Math.sin(a), dy=-Math.cos(a);
    return `<path d="M${cx+r1*dx},${cy+r1*dy} L${cx+r2*dx},${cy+r2*dy}" stroke="${color}" stroke-width="${width}"/>`;
  }

  scenes.power = (q,variant) => {
    const second = Number(variant)===1;
    const joules = second ? '3,000' : '1,440', time = second ? '75' : '24';
    const ticks=Array.from({length:19},(_,i)=>tick(196,165,i%3===0?45:49,54,-90+i*10,i%3===0?2.3:1.3,mid)).join('');
    const watchTicks=Array.from({length:60},(_,i)=>tick(459,151,i%5===0?48:54,59,i*6,i%5===0?2.8:1.1,mid)).join('');
    return scene(`Work meter and stopwatch for Task ${second?'B':'A'}. Total work ${joules} joules. Elapsed time ${time} seconds. The instruments trace the same task from start to finish.`, `
      <ellipse cx="193" cy="234" rx="125" ry="8" fill="#c9d7e7" opacity=".58"/>
      <ellipse cx="460" cy="234" rx="78" ry="6" fill="#c9d7e7" opacity=".58"/>
      <!-- A tabletop work meter, with an analog face, a painted case and rubber feet. -->
      <g stroke="${ink}" stroke-width="2.8">
        <path d="M92 216v13c0 4 3 5 7 5h24c4 0 6-2 6-6v-12m121 0v13c0 4 2 5 6 5h24c4 0 6-2 6-6v-15" fill="#51749c"/>
        <path d="M80 85l12-11h211q10 0 14 8l6 15v110q0 9-8 14l-9 6H89z" fill="#93b0ca"/>
        <rect x="73" y="84" width="235" height="142" rx="10" fill="#a9c5df"/>
        <path d="M84 93h212" stroke="#e3f0fa" stroke-width="4"/>
        <path d="M87 184v-68q0-12 12-12h182q11 0 11 11v69z" fill="#f8fbff"/>
        <path d="M93 176v-58q0-8 8-8h176" stroke="#dce6ef" stroke-width="3"/>
        <circle cx="88" cy="211" r="3.3" fill="#e7f1f9"/>
        <circle cx="293" cy="211" r="3.3" fill="#e7f1f9"/>
      </g>
      <path d="M142 165a54 54 0 0 1 108 0" stroke="${pale}" stroke-width="6"/>
      ${ticks}
      <g data-power-hand transform="rotate(-90 196 165)">
        <path d="M192 165l4-44 4 44z" fill="${coral}" stroke="${ink}" stroke-width="1.6"/>
      </g>
      <circle cx="196" cy="165" r="6" fill="${ink}"/><circle cx="196" cy="165" r="2.3" fill="#afc6dd"/>
      <rect x="162" y="193" width="66" height="22" rx="4" fill="#e5eef7" stroke="${ink}" stroke-width="1.5"/>
      ${text(195,209,'J',14,750)}
      <!-- Stopwatch. Its hand may complete more than one turn. -->
      <g stroke="${ink}" stroke-width="2.8">
        <path d="M450 76V59h18v18" fill="#96abc2"/>
        <rect x="444" y="49" width="30" height="12" rx="3" fill="${yellow}"/>
        <path d="M505 87l7-10 11 8-8 11" fill="#a6b9cb"/>
        <path d="M510 73q2-3 5-1l13 9q3 2 1 5l-2 3q-1 2-4 0l-14-9q-2-2-1-4z" fill="#a6b9cb"/>
        <circle cx="459" cy="151" r="78" fill="#9bb6ce"/>
        <circle cx="459" cy="151" r="68" fill="#fcfdff"/>
        <path d="M392 130q8-28 31-43" stroke="#dfeef9" stroke-width="4"/>
      </g>
      ${watchTicks}
      ${q===4?`<path d="M459 93a58 58 0 0 1 6.06.32" stroke="${coral}" stroke-width="4"/>
        <path d="M462 88L436 44h-69" stroke="${mid}" stroke-width="1.4" stroke-dasharray="3 4"/>
        ${text(367,37,'One second',15,620,'start',mid)}`:''}
      ${text(459,130,'s',17,650,'middle',mid)}
      <g data-watch-hand>
        <path d="M456.5 154l2.5-48 2.5 48z" fill="${coral}" stroke="${ink}" stroke-width="1.6"/>
        <path d="M459 151v10" stroke="${ink}" stroke-width="2.8"/>
      </g>
      <circle cx="459" cy="151" r="5.5" fill="${ink}"/>
      ${text(196,263,'Total work',17,600,'middle',mid)}
      ${text(196,290,`${joules} J`,25,760)}
      ${text(459,263,'Elapsed time',17,600,'middle',mid)}
      ${text(459,290,`${time} s`,25,760)}
    `);
  };
  motion.power = (svg,t,q,variant) => {
    const b=Number(variant)===1;
    const work=b?3000:1440, seconds=b?75:24, progress=Math.min(1,Math.max(0,t));
    svg.querySelector('[data-power-hand]')?.setAttribute('transform',`rotate(${-90+180*work/3600*progress} 196 165)`);
    svg.querySelector('[data-watch-hand]')?.setAttribute('transform',`rotate(${360*seconds/60*progress} 459 151)`);
  };

  scenes.lever = (q,variant) => {
    const second=Number(variant)===1, mark=second?10:15, pull=second?2:3;
    const start=105, y=235, length=387, clay=start+mark*length/30;
    const marks=Array.from({length:31},(_,i)=>{
      const x=start+length*i/30, size=i%5===0?9:5;
      return `<path d="M${x} 244v-${size}" stroke="${ink}" stroke-width="${i%5===0?1.9:1.1}"/>`;
    }).join('');
    const scaleMarks=[0,1,2,3,4,5].map(i=>`<path d="M${i%2===0?506:508} ${124+i*4}h${i%2===0?7:5}" stroke="${mid}" stroke-width="1.1"/>`).join('');
    return scene(`Ruler lever, trial ${second?'B':'A'}. A 6-newton clay weight is at the ${mark}-centimeter mark. The spring scale pulls upward with ${pull} newtons at 30 centimeters. The ruler rotates about its taped end.`, `
      <ellipse cx="316" cy="261" rx="247" ry="6" fill="#cbd8e6" opacity=".48"/>
      <!-- Bench and a taped hinge; the wooden beam pivots at its zero mark. -->
      <path d="M54 247h492l14 10H65z" fill="#cad9e8" stroke="${mid}" stroke-width="2.2"/>
      <path d="M54 248l11 9h495v8H65l-11-8z" fill="#adbed2" stroke="${mid}" stroke-width="2"/>
      <path d="M97 247v-11h17v11" fill="#adc1d4" stroke="${ink}" stroke-width="2"/>
      <g data-lever-beam>
        <path d="M103 231h390l4 3v11H103z" fill="${yellow}" stroke="${ink}" stroke-width="2.7"/>
        <path d="M104 232h387" stroke="#fff1aa" stroke-width="2.2"/>
        ${marks}
        <path d="M${clay-27} 231q-6-3-3-10q3-10 10-11q3-13 16-12q5 0 9 4q10-2 15 6q9 1 11 12q3 8-2 11z" fill="${coral}" stroke="${ink}" stroke-width="2.6"/>
        <path d="M${clay-9} 209q5-6 11-3m-21 14q3-4 7-4" stroke="#ffb8a2" stroke-width="2.8"/>
      </g>
      <path d="M77 241l5-12 20-2 3 11-4 8-19 1z" fill="#dae8f2" stroke="${mid}" stroke-width="1.8"/>
      <circle cx="105" cy="235" r="4" fill="${ink}"/>
      <g data-clay-label>
        ${text(clay,172,'6 N clay',18,680)}
        <path d="M${clay} 179v12" stroke="${mid}" stroke-width="1.5"/>
      </g>
      <g data-lever-scale>
        <path d="M492 106V95q0-9 7-9q7 0 7 7v3" stroke="${ink}" stroke-width="2.5"/>
        <rect x="477" y="106" width="39" height="64" rx="9" fill="${pale}" stroke="${ink}" stroke-width="2.7"/>
        <path d="M484 113h22" stroke="#f4faff" stroke-width="2.3"/>
        <rect x="483" y="118" width="15" height="42" rx="3.5" fill="#eef6fa" stroke="${mid}" stroke-width="1.6"/>
        <path d="M491 120v4l-4 3 8 3-8 3 8 3-8 3 8 3-4 4v8" stroke="${ink}" stroke-width="1.4"/>
        ${scaleMarks}
        <path d="M491 170v39q0 6 4 9q5 5 3 9q-1 4-6 4q-5 0-6-5" stroke="${ink}" stroke-width="2.6"/>
        <path d="M531 156v-44m-6 8 6-8 6 8" stroke="${blue}" stroke-width="3.3"/>
        ${text(546,142,`${pull} N`,18,700,'start')}
        ${text(546,162,'pull',15,550,'start',mid)}
      </g>
      <g stroke="${mid}" stroke-width="1.5" stroke-dasharray="3 5">
        <path d="M105 268v10m${clay-105} -10v10m${492-clay} -10v10"/>
      </g>
      ${q===6?`<path d="M105 275H${clay}M105 271v8m${clay-105} -8v8" stroke="${blue}" stroke-width="2"/>`:''}
      ${text(105,298,'0 cm',17,650)}
      ${text(clay,298,`${mark} cm`,17,650)}
      ${text(492,298,'30 cm',17,650)}
      ${text(105,318,'pivot',14,600,'middle',mid)}
    `);
  };
  motion.lever = (svg,t,q,variant) => {
    const frac=(1-Math.cos(2*Math.PI*Math.max(0,Math.min(1,t))))/2;
    const angle=-6.7*frac, rad=angle*Math.PI/180;
    const mark=Number(variant)===1?10:15;
    const dx=387*(Math.cos(rad)-1), dy=387*Math.sin(rad);
    svg.querySelector('[data-lever-beam]')?.setAttribute('transform',`rotate(${angle} 105 235)`);
    svg.querySelector('[data-lever-scale]')?.setAttribute('transform',`translate(${dx} ${dy})`);
    svg.querySelector('[data-clay-label]')?.setAttribute('transform',`translate(${dx*mark/30} ${dy*mark/30})`);
  };
})();
