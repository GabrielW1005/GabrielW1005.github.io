(() => {
  "use strict";
  const ink = "#182f50", navy = "#244876", blue = "#315fba", blueLight = "#b6d6ef";
  const gold = "#f4c864", orange = "#bd431c", cream = "#fff4cf", muted = "#647d94";
  const defs = `<defs>
    <linearGradient id="mc-metal" x1="0" y1="0" x2="0.12" y2="1" gradientUnits="objectBoundingBox">
      <stop stop-color="#eef4f6"/><stop offset=".4" stop-color="#b7cfdf"/><stop offset=".67" stop-color="#6685a4"/><stop offset="1" stop-color="#aec0ce"/>
    </linearGradient>
    <pattern id="mc-hatch" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 12L12 0" stroke="#7da3c7" stroke-width="1"/></pattern>
    <style>
      @media(prefers-reduced-motion:no-preference) {
        .mc-twist {animation:mc-turn 3.8s ease-in-out infinite}
        .mc-topjaw {animation:mc-jaw1 3.2s ease-in-out infinite}
        .mc-lowjaw {animation:mc-jaw2 3.2s ease-in-out infinite}
        .mc-chair {animation:mc-roll 4.5s ease-in-out infinite}
        .mc-ship {animation:mc-float 4.1s ease-in-out infinite}
        .mc-water {stroke-dasharray:6 4;animation:mc-stream 3s linear infinite}
        .mc-board {animation:mc-lever 3.3s ease-in-out infinite}
      }
      @keyframes mc-turn {0%,18%,85%,100%{transform:translateX(0)}55%{transform:translateX(8px)}}
      @keyframes mc-jaw1 {0%,18%,85%,100%{transform:rotate(0deg)}55%{transform:rotate(3deg)}}
      @keyframes mc-jaw2 {0%,18%,85%,100%{transform:rotate(0deg)}55%{transform:rotate(-3deg)}}
      @keyframes mc-roll {0%,12%,100%{transform:translate(0,0)}65%,85%{transform:translate(37px,-11px)}}
      @keyframes mc-float {0%,100%{transform:translateX(0)}60%{transform:translateX(9px)}}
      @keyframes mc-stream {to{stroke-dashoffset:-40}}
      @keyframes mc-lever {0%,18%,90%,100%{transform:rotate(0deg)}58%,70%{transform:rotate(-7deg)}}
    </style></defs>`;
  const path = (d, fill = "none", stroke = ink, width = 3, extra = "") =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const circ = (cx, cy, r, fill, stroke = ink, width = 3) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const ellipse = (x, y, rx, ry, fill, stroke = "none", sw = 0) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const label = (x, y, t, a = "middle") => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${ink}" font-family="system-ui,sans-serif" font-size="17" font-weight="650">${t}</text>`;
  const leader = d => path(d, "none", muted, 1.8);
  function arrow(x1,y1,x2,y2,color=orange){
    const angle=Math.atan2(y2-y1,x2-x1), bx=x2-9*Math.cos(angle), by=y2-9*Math.sin(angle);
    return path(`M${x1} ${y1}L${bx} ${by}`,"none",color,3.5)+path(`M${x2} ${y2}L${bx-4*Math.sin(angle)} ${by+4*Math.cos(angle)}L${bx+4*Math.sin(angle)} ${by-4*Math.cos(angle)}Z`,color,color,1);
  }
  function drill(reveal){
    const tip="M201 102L425 102L462 123L425 145L201 145Z";
    const bands=Array.from({length:6},(_,i)=>{
      const x=179+45*i;
      return path(`M${x} 99C${x+18} 109 ${x+8} 129 ${x+32} 148L${x+48} 148C${x+22} 130 ${x+35} 110 ${x+16} 99Z`,"#537395",ink,1.6)
        +path(`M${x+4} 101C${x+20} 113 ${x+14} 134 ${x+35} 144`,"none","#e3f4fa",2.4);
    }).join("");
    return `<defs><clipPath id="mc-drillclip"><path d="${tip}"/></clipPath></defs>`
      +ellipse(282,173,185,10,"#dbe6ed")
      +path("M83 105L113 91H143L167 105V143L144 156H113L83 145Z",navy)
      +path("M83 105L113 95V152L83 145Z",blue)+path("M112 94H140V154H112Z",blueLight)
      +[117,124,131,138].map(x=>path(`M${x} 98v51`,"none",muted,2)).join("")
      +path("M142 100L169 108L176 115V133L168 140L142 149Z","#506f8d")
      +path("M168 110H207V139H168Z","url(#mc-metal)")
      +path(tip,"url(#mc-metal)")+ `<g clip-path="url(#mc-drillclip)"><g ${reveal?'class="mc-twist"':""}>${bands}</g></g>`
      +path(tip,"none",ink,2.8)+path("M425 103l6 19 30 1-31 5-5 16","none",ink,2)
      +(reveal? label(271,40,"Spiral around shaft")+leader("M271 49v17l32 39")+circ(303,106,3.3,orange,"none",0)
        +label(426,206,"Cutting tip")+leader("M426 186v-17l27-42")+circ(453,127,3.2,orange,"none",0)
        +path("M161 84c17-17 34-9 36 2","none",orange,3.5)+path("M200 80l-2 10-9-5",orange,orange,1):"");
  }
  function nutcracker(reveal){
    const arm=path("M111 115C134 98 147 87 177 90C194 92 204 102 218 102L395 55Q409 51 413 62Q417 73 404 78L223 122Q204 126 193 118Q174 100 154 109L126 130Z","url(#mc-metal)")
      +path("M252 95L395 56Q407 52 412 62Q416 72 403 77L254 114Q246 110 252 95Z",blue)
      +path("M267 102l128-34","none","#9bc3f0",2.1)
      +path("M156 107l5 4 5-7 5 5 5-6 4 4 5-3","none",ink,1.8);
    const begin=reveal?'class="mc-topjaw" style="transform-origin:115px 126px"':"";
    const lower=reveal?'class="mc-lowjaw" style="transform-origin:115px 126px"':"";
    return ellipse(277,195,150,7,"#dce5ea")+`<g ${lower}><g transform="translate(0 252) scale(1 -1)">${arm}</g></g><g ${begin}>${arm}</g>`
      +path("M165 107Q176 101 181 110Q194 111 193 126Q196 142 181 148Q174 154 163 145Q150 143 151 129Q148 116 161 111Z","#c78b4b",ink,2.3)
      +path("M170 111q-8 9 0 16t-2 17m9-31q9 3 6 12m-23-3q-3 6 2 10m18 0 3 6","none","#815330",1.7)
      +circ(115,126,15,"#8eacbf")+circ(115,126,6,cream,ink,2)+path("M111 129l7-6","none",ink,1.7)
      +(reveal?label(91,208,"Hinge")+leader("M88 187l18-38 7-8")+label(195,44,"Nut")+leader("M198 53v16l-18 34")
        +label(457,139,"Squeeze")+arrow(397,23,397,50)+arrow(398,227,398,200):"");
  }
  function wheelchair(reveal){
    const chair=path("M-15 -56Q-12-63-6-59L2-46L22-40Q26-35 21-31L-1-37L-7-46","none",ink,7)
      +circ(-12,-73,10,"#d8a27e",ink,2)+path("M-20-76q2-14 15-7l3 6-9-2-8 6Z",ink,ink,1)
      +path("M-15-63Q-5-66-1-54L5-39L17-38L23-31L-6-30L-17-46Z",blue,ink,2)
      +path("M-2-34L20-34L32-13L38-12","none",ink,6)
      +path("M-27-60l7 36h36l12 18h11","none",navy,4.5)
      +circ(-13,-18,21,"#d9e6ef",ink,3)+circ(-13,-18,16,"#fffdf5","#83a3be",1.5)
      +[-90,-45,0,45,90,135,180,225].map(a=>`<g transform="rotate(${a} -13 -18)">${path("M-13-18v-15","none","#7188a0",1.3)}</g>`).join("")
      +circ(-13,-18,4,gold,ink,1.8)+circ(28,-3,6,ink,ink,1)+circ(28,-3,2.2,blueLight,ink,.5)
      +path("M-29-60l-5-1","none",ink,3);
    return path("M48 189H104L416 96H498V180L400 189Z","#dfe7ec")
      +path("M104 189L416 96V189Z","url(#mc-hatch)","#52779b",1.7)
      +path("M50 188h56l310-93h83","none",navy,5)
      +path("M417 96V64h6v31M490 94V64h6v30","none",navy,2)
      +path("M415 64H497","none","#6896ba",5)
      +path("M131 179v-28m72 5v-26m72 5v-27m71 6V84m65 12V66","none","#6989a3",2)
      +path("M122 154L412 67","none","#708da6",3.2)
      +`<g transform="translate(252 142)"><g ${reveal?'class="mc-chair"':""}><g transform="rotate(-16.6)">${chair}</g></g></g>`
      +(reveal? label(118,38,"Long sloping path")+leader("M118 48v28l44 85")+circ(163,169,3.5,orange,"none",0)
        +arrow(277,177,345,157)+label(453,221,"Vertical rise")+leader("M452 203l13-17")
        +path("M472 104v80m-6-80h12m-12 80h12","none",orange,2.3):"");
  }
  function bow(reveal){
    const hull=path("M101 83L199 83Q256 83 300 102L359 126L298 149Q249 168 198 168H101Q95 126 101 83Z",navy)
      +path("M110 91H202Q257 91 295 107L339 126L292 143Q244 161 199 160H110Z",gold,ink,1.8)
      +path("M108 91L106 160M328 122l11 4-13 4","none","#fdf5d4",2)
      +path("M145 102h59l23 13v23l-23 12h-59Z","#f4f6f3",ink,2)
      +path("M160 107h44l12 8v6h-56Z","#8cb5d8",ink,1.5)
      +path("M151 142h51l15-8m-43-20v6m15-6v6m14-5v5","none",navy,1.3)
      +circ(267,126,6,cream,ink,1.8)+path("M268 127h38","none","#ae7f41",2);
    const curve=(d)=>path(d,"none","#3a7ca2",2.6,reveal?'class="mc-water"':"");
    return ellipse(265,128,217,72,"#e4f2f7")
      +curve("M90 73q57 0 78-7m-80 112q44 0 88 10")
      +curve("M360 117q-33-19-56-31t-49-19")+curve("M360 135q-33 19-56 30t-49 18")
      +`<g ${reveal?'class="mc-ship"':""}>${hull}</g>`
      +(reveal?label(298,30,"Water moves aside")+arrow(341,95,309,68,"#246298")+arrow(343,158,311,185,"#246298")
        +arrow(375,126,441,126)+label(450,159,"Forward")
        +label(177,222,"Narrow bow")+leader("M222 208l39-12 78-60"):"");
  }
  function lever(reveal){
    const board=path("M110 140H411l4 7-4 9H110l-7-8Z",gold)
      +path("M111 151h295","none","#bc8842",1.8)
      +path("M347 101l13-9h48l-9 9Z","#d5e6ff",ink,2)
      +path("M347 101h52v38h-52Z",blueLight,ink,2)+path("M399 101l9-9v37l-9 10Z","#81a5c9",ink,2)
      +path("M351 106h43v28h-43Zm0 27 43-26","none",navy,2)
      +path("M364 94l12 0-10 8v8h-10v-8Z","#f9dd88",ink,1.3);
    return ellipse(267,189,142,7,"#d8e3ea")
      +path("M246 183l37-50h10l38 50Z",navy)+path("M257 179l28-38h5l29 38Z",blue)
      +`<g ${reveal?'class="mc-board" style="transform-origin:287px 149px"':""}>${board}</g>`
      +circ(287,149,8,"#f8df92",ink,2)+circ(287,149,3.1,ink,ink,1)
      +(reveal?label(122,47,"One push")+arrow(121,58,121,125)+label(427,50,"Load rises")+arrow(433,121,433,71)
        +label(288,222,"Pivot")+leader("M310 204l25-9-37-40"):"");
  }
  const drawings={11:drill,12:nutcracker,13:wheelchair,14:bow,15:lever};
  window.hwMachineC=(n,revealed=false)=>drawings[n]?defs+drawings[n](revealed):"";
})();
