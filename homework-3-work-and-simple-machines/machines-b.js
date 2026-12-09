/* Worksheet illustrations, Lesson 3, questions 6–10. */
(() => {
  "use strict";
  const ink = "#182f50", blue = "#315fba", light = "#b8d5fd", gold = "#f4c864";
  const orange = "#d55d27", wood = "#edc17c", grain = "#9a6c43";
  const line = (d, color = ink, width = 2.5, extra = "") =>
    '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
  const patch = (d, fill, stroke = ink, width = 2.8) =>
    '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"/>';
  const ball = (x,y,r,fill,stroke=ink,width=2.2) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
  const oval = (x,y,rx,ry,fill,stroke="none",w=2) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const text = (x,y,value,anchor="start") => '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+ink+'" font-family="Barlow, Arial, sans-serif" font-size="18" font-weight="600">'+value+'</text>';
  const group = (children, attrs = "") => '<g '+attrs+'>'+children+'</g>';
  const arrow = (x1,y1,x2,y2) => {
    const angle = Math.atan2(y2-y1,x2-x1) * 180 / Math.PI;
    return line('M'+x1+' '+y1+'L'+x2+' '+y2,orange,3.4)+
      '<path d="M0 0l-9 -4v8Z" fill="'+orange+'" transform="translate('+x2+' '+y2+') rotate('+angle+')"/>';
  };
  const pointer = (d,x,y) => line(d,"#536b8b",1.6)+ball(x,y,2.8,"#536b8b","#536b8b",0);
  const style = '<style>@media(prefers-reduced-motion:no-preference){'+
    '.hwb-nail{animation:hwb-drive 3s ease-in-out infinite}.hwb-sail{animation:hwb-hoist 3.4s ease-in-out infinite}.hwb-cart{animation:hwb-roll 3.8s ease-in-out infinite}.hwb-beam{transform-origin:280px 137px;animation:hwb-rock 3.8s ease-in-out infinite}.hwb-knob{transform-origin:226px 133px;animation:hwb-turn 3s ease-in-out infinite}}'+
    '@keyframes hwb-drive{0%,16%{transform:translateY(-8px)}56%,84%{transform:translateY(2px)}100%{transform:translateY(-8px)}}'+
    '@keyframes hwb-hoist{0%,12%{transform:translateY(12px)}60%,86%{transform:translateY(0)}100%{transform:translateY(12px)}}'+
    '@keyframes hwb-roll{0%,14%{transform:translate(10px,3px)}73%,88%{transform:translate(-24px,-7.2px)}100%{transform:translate(10px,3px)}}'+
    '@keyframes hwb-rock{0%,100%{transform:rotate(3deg)}50%{transform:rotate(-4deg)}}'+
    '@keyframes hwb-turn{0%,14%,100%{transform:rotate(-9deg)}55%,78%{transform:rotate(10deg)}}'+
    '</style>';
  function nail(revealed) {
    const block = patch("M110 146L151 119H420L454 139 422 162 110 162Z","#ffe1a6")+
      patch("M110 146H274L266 167 277 194 270 206H110Z",wood)+
      patch("M291 146H422V206H284L291 191 282 168Z",wood)+
      patch("M422 146L454 127V186L422 206Z","#ca985f")+
      line("M121 161q41 10 76 3t52 2m-124 18q26-5 69 1t55-3m54-20q29-3 51 3t53-3m-103 26q30-5 56 0t46-4",grain,1.6)+
      line("M128 141l27-15m14 15 25-15m167 15 23-15m-4 16 27-15",grain,1.4);
    const spike = patch("M273 65Q281 60 289 65L287 137 281 155 273 137Z","#a2b8ce")+
      line("M278 73v58","#edf6ff",3)+
      oval(281,63,24,6.3,"#bfcfe1",ink,2.8)+line("M264 62q14-3 29-1","#eaf4ff",1.8);
    return oval(284,208,184,6,"#e1eaf1")+block+group(spike,revealed?'class="hwb-nail"':'')+
      (revealed?text(96,39,"Drive down")+arrow(243,52,243,99)+
        text(344,88,"Tapered tip")+pointer("M347 96h-20l-37 44",290,140)+
        arrow(267,172,224,172)+arrow(298,172,341,172)+text(281,233,"Wood moves apart","middle"):"");
  }
  function sailboat(revealed) {
    const sea = line("M93 215q11-8 22 0t22 0t22 0m28 0q11-7 22 0t22 0t22 0m37 0q10-6 20 0t20 0t20 0m27 0q12-7 23 0t23 0t22 0","#8fb7d7",2);
    const hull=patch("M124 171Q266 181 420 163L389 192Q281 223 170 201Z",blue)+
      patch("M131 177Q267 189 409 172L402 180Q279 203 146 187Z",light,ink,1.3)+
      patch("M201 171l12-19h52l12 21Z","#edf4fb")+
      patch("M219 156h16v10h-22Zm23 0h16l6 10h-22Z",light,ink,1.3)+
      line("M321 169h58l4-9","#6e8eab",2.3);
    const rig = line("M135 172L283 34 385 168","#7891a5",1.5)+
      patch("M282 37h6l7 135h-8Z","#d3ac72")+
      line("M278 64V37Q278 24 289 27Q301 29 299 39l4 124",ink,3.2)+
      ball(288,33,8.1,gold)+ball(288,33,2.3,ink,ink,0)+
      line("M282 26V16",ink,2)+patch("M282 15l25 5-25 6Z","#e77c50",ink,1.5);
    const sail = patch("M276 51L273 133Q226 136 174 150Q229 102 276 51Z","#fff8db")+
      line("M274 64q-26 45-78 75M259 91q-1 21-4 46","#ccaa63",1.3)+
      line("M174 150l100-15",ink,3.3)+ball(276,51,2.2,orange,orange,0);
    return sea+rig+group(sail,revealed?'class="hwb-sail"':'')+hull+
      (revealed?text(77,64,"Sail rises")+arrow(191,102,191,69)+
        text(364,32,"Masthead pulley")+pointer("M361 38h-27l-35-5",299,33)+
        text(365,106,"Pull line down")+arrow(316,66,316,123):"");
  }
  function truck(revealed) {
    const wheel = (x,y)=>ball(x,y,17,ink)+ball(x,y,9,"#c1d1dd",ink,2)+ball(x,y,3,blue,ink,1);
    const road = line("M68 205H482","#93a7b7",2)+oval(268,209,189,5,"#e1eaf1");
    const cab = patch("M73 179v-27l13-12 12-33h44l13 13v68H76Z",blue)+
      patch("M92 141l13-27h21v27Z","#d9eeff")+patch("M132 114h7l10 11v16h-17Z","#b8d5fd",ink,1.6)+
      line("M131 148h15m-59 0h8","#f7d579",3)+line("M129 148v27",ink,1.5)+
      patch("M68 177h15v8H68Zm75-7h100v14h-99Z","#aec1d1")+
      patch("M152 76L225 75 242 84V141H152Z","#e4effb")+
      line("M161 84h63v49h-63Z",blue,2)+line("M167 97h50m-50 7h50","#a8bfdb",1.4)+
      patch("M225 78l17 7v54h-17Z","#8caaca")+
      patch("M229 84l10 4v47h-10Z","#485c72",ink,1.0)+
      patch("M145 137H248V147H145Z",gold)+wheel(102,186)+wheel(213,186);
    const ramp = patch("M241 141L264 137 455 196 439 202Z","#d5e5f5")+
      patch("M241 141l198 61v4l-198-60Z","#849fb9",ink,2)+
      line("M285 155l13-4m15 12 14-4m16 13 13-5m14 13 14-4m16 13 13-5","#8498ab",1.4);
    const dolly = group(patch("M-22 -48H15V-15H-22Z","#efc16f")+patch("M15 -48l7 3v31l-7-1Z","#d6a15d")+
      line("M-7-48v12l4-3 4 3v-12","#976638",2)+
      line("M-27-11h53m-53-1v-35l-6-2",ink,4)+ball(-19,-5,5,blue)+ball(18,-5,5,blue), 'transform="translate(342 171) rotate(17)"');
    return road+cab+ramp+group(dolly,revealed?'class="hwb-cart"':'')+
      (revealed?text(342,48,"Load rolls uphill")+arrow(393,125,346,111)+
        text(290,235,"Sloped surface")+pointer("M419 229h16l-29-39",406,190):"");
  }
  function seesaw(revealed) {
    const stand = oval(281,205,113,8,"#e0e8ef")+patch("M251 201l17-62h22l20 62Z",light)+
      patch("M289 139l20 62h13l-25-62Z",blue)+patch("M242 199h76l8 7h-88Z","#8fa7be")+
      ball(249,202,2,ink,ink,0)+ball(308,202,2,ink,ink,0);
    const beam = patch("M98 110L452 140 446 155 101 126Z",gold)+patch("M96 109l12-5 348 31-4 5Z","#ffdf87")+
      patch("M109 102l46 4 3 8-51-4Z",blue)+patch("M398 127l45 4 4 9-52-5Z",blue)+
      line("M162 114l4-25q1-8 9-7l9 1q7 0 7 8l-2 25",ink,5)+
      line("M365 131l3-24q1-7 9-7l11 1q7 1 6 9l-2 24",ink,5);
    return stand+group(beam,revealed?'class="hwb-beam"':'')+ball(280,137,9,"#c1d3e4")+ball(280,137,3.3,ink,ink,0)+
      (revealed?text(76,47,"Push down")+arrow(119,60,119,91)+
        text(395,55,"Other end rises")+arrow(430,117,430,76)+
        text(366,219,"Fulcrum")+pointer("M357 212h-19l-48-70",290,142):"");
  }
  function doorknob(revealed) {
    const door = patch("M290 50l39-12 36 11v143l-38 15-37-12Z","#efd09b")+
      patch("M290 50l39-12v153l-39 14Z","#f6deaf")+
      patch("M329 38l36 11v143l-36-9Z","#c49c68")+
      line("M299 62v45m7 56v27m35-129v30m10 76v19","#a47c50",1.4);
    const lock = patch("M316 104l12-5 29 8v49l-11 6-30-9Z","#dbe6f0")+
      patch("M346 112l11-5v49l-11 6Z","#91a9bf")+
      patch("M351 122l18-6 9 4v13l-23 9-4-4Z","#afbdca")+
      line("M354 128l20-7",ink,1.4);
    const mid = patch("M233 132l96-22 10 5-97 24Z","#d0dcea")+
      patch("M242 139l97-24v10l-97 26Z","#829bb4")+
      patch("M226 129l16 10v12l-16-8Z","#adbed0");
    const collar=oval(219,137,25,22,blue)+oval(214,136,23,21,light)+
      patch("M189 127l30-5q17 11 5 25l-32 5Z","#839fb5");
    const knob = patch("M187 101q24-4 36 12 12 17 3 35-6 15-22 19-24 7-42-10-16-16-6-36 9-16 31-20Z",gold)+
      patch("M161 129q6-19 27-22l10 1q-18 4-26 19Z","#ffdf87","none",0)+
      line("M166 146q12 14 29 14","#b98535",2);
    const turned = revealed?text(47,73,"Turn the knob")+line("M155 110q-18 10-12 33",orange,3.4)+
      patch("M137 139l7 10 4-12Z",orange,orange,0)+
      text(379,76,"Spindle (axle)")+pointer("M379 83h-23l-76 44",280,127)+
      text(390,168,"Latch")+pointer("M386 161l-13-26",373,135):"";
    return oval(274,207,125,7,"#e1e8ef")+door+lock+mid+collar+knob+
      (revealed?group(line("M217 132q0-7-3-11m6 18-1 4","#9c6d35",2.8),'class="hwb-knob"'):"")+turned;
  }
  const figures = {6:nail,7:sailboat,8:truck,9:seesaw,10:doorknob};
  window.hwMachineB = (localQuestionNumber,revealed) => {
    const draw = figures[localQuestionNumber];
    return draw ? (revealed?style:"")+draw(revealed) : "";
  };
})();
