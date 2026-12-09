/* Mechanical advantage, Lesson 2. Each teaching plate shares the 560 × 245 field. */
(() => {
  "use strict";

  const ink = "#182f50", blue = "#315fba", blueLight = "#c5d7f3";
  const yellow = "#f4c864", yellowLight = "#ffdf91", rust = "#a64025";
  const gray = "#71849a", metal = "#abc0d5", ice = "#e4ebf3", paper = "#fffcf5";

  function line(x1,y1,x2,y2,color = ink,width = 2.5) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  }
  function path(d,fill,stroke = ink,width = 2.6) {
    return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  function circle(x,y,r,fill,stroke = ink,width = 2.5) {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  }
  function label(x,y,words,opts = {}) {
    const {color=ink,size=18,weight=650,anchor="middle"} = opts;
    return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" font-family="Barlow,Arial,sans-serif">${words}</text>`;
  }
  function arrow(x1,y1,x2,y2,color,width=4) {
    const a=Math.atan2(y2-y1,x2-x1), c=Math.cos(a), s=Math.sin(a);
    const bx=x2-10*c, by=y2-10*s;
    return line(x1,y1,bx,by,color,width) +
      path(`M${x2},${y2} L${bx-5*s},${by+5*c} L${bx+5*s},${by-5*c} Z`,color,color,1.5);
  }
  function pin(x,y,r=5) {
    return circle(x,y,r,paper,ink,1.8)+line(x-r/2,y+r/2,x+r/2,y-r/2,gray,1.3);
  }
  function ground(x,y,w) {
    const hatches=Array.from({length:Math.floor(w/17)},(_,i)=>line(x+10+i*17,y+2,x+6+i*17,y+6,metal,1.3)).join("");
    return line(x,y,x+w,y,gray,2)+hatches;
  }
  function box(x,y,w,h) {
    return path(`M${x} ${y}h${w}v${h}h-${w}Z`,yellow)+
      path(`M${x+4} ${y+4}h${w-8}v${h-8}h-${w-8}Z`,yellowLight,"#936d31",1.4)+
      line(x+5,y+h-5,x+w-5,y+5,"#a47330",2.3)+
      line(x+5,y+5,x+w-5,y+h-5,"#a47330",2.3);
  }
  function beam(x1,x2,y,fulcrum,h=35) {
    return path(`M${fulcrum},${y+3}l-18,${h}h36Z`,blueLight)+
      path(`M${x1} ${y-6}H${x2}q4 0 4 4v4q0 4-4 4H${x1}q-4 0-4-4v-4q0-4 4-4Z`,metal)+pin(fulcrum,y,4.2);
  }
  function caption(words) { return label(280,230,words,{size:21}); }
  const motion = `<style>
    @keyframes h3conceptLift {0%,15%{transform:translateY(6px)}75%,100%{transform:translateY(-6px)}}
    @keyframes h3conceptDrop {0%,15%{transform:translateY(-6px)}75%,100%{transform:translateY(6px)}}
    @keyframes h3conceptPuck {0%,16%{transform:translateX(0)}85%,100%{transform:translateX(41px)}}
    @media(prefers-reduced-motion:no-preference){
      .h3conceptLift{animation:h3conceptLift 2s ease-in-out both}
      .h3conceptDrop{animation:h3conceptDrop 2s ease-in-out both}
      .h3conceptPuck{animation:h3conceptPuck 1.6s ease-out both}
    }
  </style>`;

  function leverPair(reveal) {
    function scene(x,fulcrum,lift,labelText){
      const labels = reveal ? label(51,63,"Input 20 N",{size:17,color:blue})+
        label(196,63,"Output "+lift+" N",{size:17,color:rust})+
        arrow(50,97,50,132,blue)+arrow(237,142,237,142-lift*1.75,rust)+
        label(139,218,labelText,{size:20}) : "";
      return `<g transform="translate(${x},0)">`+
        ground(31,181,214)+beam(37,223,143,fulcrum)+box(185,102,42,35)+labels+"</g>";
    }
    return line(280,40,280,210,"#c5d3e0",1.4)+scene(0,154,40,"Force increases")+scene(280,102,10,"Force decreases");
  }

  function winch(reveal){
    const cx=181,cy=108,outer=65,inner=22;
    let wheel=circle(cx,cy,outer,blueLight)+circle(cx,cy,outer-8,paper);
    for(let j=0;j<8;j++){
      const theta=j*Math.PI/4, dx=Math.cos(theta),dy=Math.sin(theta);
      wheel+=line(cx+dx*inner,cy+dy*inner,cx+dx*(outer-10),cy+dy*(outer-10),blue,5);
    }
    wheel+=circle(cx,cy,inner,yellow)+circle(cx,cy,inner-6,yellowLight,"#ad792d",1.5)+pin(cx,cy,5);
    const support=path("M163 111l-17 76h70l-17-76Z",metal)+path("M136 186h91v10h-91Z",blueLight);
    const rope=path("M181 86Q202 86 203 109V157","none","#835a32",3)+path("M203 157l-15 11m15-11 15 11","none","#835a32",2.2);
    let result=support+wheel+rope+box(184,168,38,27)+ground(117,198,137);
    if(reveal) result+=arrow(108,83,108,128,blue)+label(97,28,"Input 10 N",{color:blue})+
      arrow(259,159,259,81,rust)+label(252,28,"Output 30 N",{color:rust})+
      line(325,68,325,174,metal,1.5)+label(427,85,"Mechanical advantage",{size:18})+
      label(427,120,"30 N ÷ 10 N",{size:25})+label(427,160,"= 3",{color:blue,size:32});
    else result+=label(395,112,"Handwheel",{size:21})+path("M344 126H277l-30-14","none",gray,1.6);
    return result;
  }

  function longLever(reveal){
    const base=ground(60,192,437)+beam(78,444,151,343,38)+box(399,104,62,41);
    if(!reveal)return base;
    return base+arrow(82,101,82,143,blue)+label(89,76,"Input 20 N",{color:blue})+
      arrow(475,144,475,52,rust)+label(465,33,"Output 60 N",{color:rust})+
      line(84,165,84,174,gray,1.4)+line(84,169,337,169,gray,1.4)+
      line(349,169,430,169,gray,1.4)+line(430,165,430,174,gray,1.4)+
      caption("60 N ÷ 20 N = 3");
  }

  function tongs(reveal) {
    const metalware=path("M80 135C148 129 259 94 385 76L413 83L391 96C259 114 149 146 86 150Z",metal)+
      path("M80 137C147 142 261 169 385 177L413 170L391 160C262 151 150 126 86 123Z",blueLight)+
      path("M130 128q32-8 55-14l2 12-54 14Z",blue)+path("M130 139l56 11-2 12-54-11Z",blue)+
      path("M387 83l6 4 5-5 5 3 7-2","none",ink,1.5)+path("M387 168l6-4 5 5 6-4 6 2","none",ink,1.5)+pin(84,137,7);
    // Show the pinch applied at roughly one third of the hinge-to-tip distance.
    const block=path("M400 92l35-5 12 8v64l-35 7-12-7Z",yellow)+
      path("M400 92l12 7 35-4m-35 4v67","none","#a16f2f",1.7);
    if(!reveal) return metalware+block;
    return metalware+block+arrow(187,47,187,107,blue)+label(182,32,"Input 30 N",{color:blue})+
      arrow(413,50,413,77,rust)+label(408,32,"Output 10 N",{color:rust})+
      path("M81 150l-14 28H36","none",gray,1.7)+label(36,201,"Hinge",{size:17,anchor:"start"})+
      caption("10 N ÷ 30 N = ⅓");
  }

  function fixedPulley(reveal) {
    let result=path("M205 22h134v10H205Z",blueLight)+
      path("M260 32v15q0 6 6 6h12q6 0 6-6V32","none",ink,3)+
      path("M267 67V53q0-8 6-8t6 8v14",metal)+
      circle(273,91,33,blueLight)+circle(273,91,24,paper)+
      line(273,69,273,113,blue,4)+line(251,91,295,91,blue,4)+
      path("M264 65q9-7 18 0l-2 29q-1 7-7 7t-7-7Z",metal)+pin(273,91,4)+
      path("M240 151V91a33 33 0 0 1 66 0v67","none","#80552c",4)+
      path("M234 149h12v18h-12Z",yellow)+
      path("M306 157l-16 11m16-11 16 11","none","#80552c",2.5)+box(283,168,46,33);
    if(reveal) result+=`<g class="h3conceptDrop">${arrow(207,104,207,155,blue)}</g>`+
      `<g class="h3conceptLift">${arrow(350,157,350,106,rust)}</g>`+
      label(160,87,"Pull 20 N",{color:blue})+label(402,87,"Lift 20 N",{color:rust})+caption("20 N ÷ 20 N = 1");
    return result;
  }

  function hockey(reveal) {
    // The two gloves are on the same shaft; the blade contacts the left edge of the puck.
    const stick=path("M168 38l8-7 133 153q8 7 24 6l21-3 6 9-3 6-37 3q-14 1-24-11Z",blue)+
      path("M173 45l8-7m-4 12 9-7m-4 11 8-7","none",paper,2)+
      path("M291 179l9-7m-4 14 9-8m-3 15 8-8","none",yellow,3)+
      path("M327 191l2 12m4-13 2 12m4-13 2 12m4-13 2 11","none",paper,2);
    function glove(x,y,angle) {
      return `<g transform="translate(${x},${y}) rotate(${angle})">`+
        path("M-22 -9l10-6 13 2 6 8-3 10-9 2-7-4-8 1Z",yellow)+
        path("M-10-8l10-1m-9 5 11-1m-10 5 9-1","none","#986728",1.6)+"</g>";
    }
    const puck=path("M357 194q0-4 12-4t12 4v5q0 4-12 4t-12-4Z",ink)+
      path("M358 194q11 5 22 0","none","#76899e",1.2);
    let result=ground(123,205,331)+stick+glove(182,48,28)+glove(235,110,20);
    result+=reveal?`<g class="h3conceptPuck">${puck}</g>`:puck;
    if(reveal) result+=path("M166 44l-23-15H96","none",gray,1.8)+label(91,24,"Pivot hand",{size:17})+
      arrow(139,110,219,110,blue)+label(151,92,"Input force",{color:blue})+
      arrow(386,179,421,179,rust)+label(425,158,"Output force",{color:rust})+
      label(281,230,"Faster blade motion",{size:20});
    return result;
  }

  const scenes = [leverPair,winch,longLever,tongs,fixedPulley,hockey];
  window.hwConceptArt = (number,revealed) => {
    const draw=scenes[number-1];
    return draw ? (revealed ? motion : "")+draw(Boolean(revealed)) : "";
  };
})();
