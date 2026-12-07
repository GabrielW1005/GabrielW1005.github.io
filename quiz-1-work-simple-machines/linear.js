// The cart, hoist, and ramp use SI units. Canvas coordinates only scale the drawing.
(() => {
  "use strict";
  const C = {
    ink: "#203d49", muted: "#536d73", teal: "#207b74", tealLight: "#a2d9c8",
    tealPale: "#d9ebe2", dark: "#34555a", force: "#b45e09",
    loss: "#a64135", paper: "#fbfaf3", cream: "#f2eddb", grid: "#dfe8df"
  };
  const g = 9.8;
  const viewW = 620, viewH = 360;
  const clip = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const format = (n, places = 1) => Number(n.toFixed(places)).toLocaleString("en-US");
  const numeric = (p, key, fallback) => Number.isFinite(+p[key]) ? +p[key] : fallback;

  function path(c, pts, color, width = 2, fill) {
    c.beginPath();
    pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
    if (color) { c.lineWidth = width; c.strokeStyle = color; c.stroke(); }
  }
  function line(c, x, y, x2, y2, color = C.ink, width = 2) {
    path(c, [[x, y], [x2, y2]], color, width);
  }
  function disc(c, x, y, r, fill, stroke, width = 1.5) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); }
  }
  function rect(c, x, y, w, h, fill, stroke, width = 1.5) {
    if (fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.strokeRect(x, y, w, h); }
  }
  function label(c, str, x, y, size = 15, color = C.ink, align = "left", weight = 500) {
    c.fillStyle = color; c.font = (weight >= 650 ? "bold " : "normal ") + size + "px Arial, sans-serif";
    c.textAlign = align; c.textBaseline = "middle"; c.fillText(str, x, y);
  }
  function arrow(c, x, y, x2, y2, color = C.force, width = 4, tip = 10) {
    const a = Math.atan2(y2 - y, x2 - x), len = Math.hypot(x2 - x, y2 - y);
    if (len < 1) return;
    const head = Math.min(tip, len * .5);
    line(c, x, y, x2 - Math.cos(a) * head * .6, y2 - Math.sin(a) * head * .6, color, width);
    c.save(); c.translate(x2, y2); c.rotate(a);
    path(c, [[0, 0], [-head, -head * .55], [-head, head * .55]], null, 0, color);
    c.restore();
  }
  function dash(c, x1, y1, x2, y2, color = C.muted) {
    c.save(); c.setLineDash([4, 5]); line(c, x1, y1, x2, y2, color, 1.25); c.restore();
  }
  function begin(c, w, h) {
    c.save();
    c.fillStyle = C.paper; c.fillRect(0, 0, w, h);
    const scale = Math.min(w / viewW, h / viewH);
    c.translate((w - viewW * scale) / 2, (h - viewH * scale) / 2);
    c.scale(scale, scale); c.lineJoin = "round"; c.lineCap = "round";
    c.fillStyle = C.grid;
    for (let x = 12; x < viewW; x += 16)
      for (let y = 12; y < viewH; y += 16) c.fillRect(x, y, 1.35, 1.35);
  }
  function wheel(c, x, y, r, rotation) {
    disc(c, x, y, r, C.dark, C.ink, 2); disc(c, x, y, r * .63, C.cream);
    for (let i = 0; i < 3; i++) {
      const a = rotation + i * Math.PI * 2 / 3;
      line(c, x, y, x + Math.cos(a) * r * .54, y + Math.sin(a) * r * .54, C.dark, 1.6);
    }
    disc(c, x, y, 2.1, C.ink);
  }
  function ground(c, y) {
    rect(c, 30, y, 560, 9, C.tealPale); line(c, 30, y, 590, y, C.dark, 2.5);
    for (let x = 41; x < 590; x += 16) line(c, x, y + 1, x - 7, y + 8, "#90ada5", 1);
  }
  function crate(c, x, y, w, h, text) {
    // Front view with metal corners and a recessed load label.
    rect(c, x, y, w, h, C.tealLight, C.ink, 2.5);
    const corner = Math.min(w / 7, 10);
    rect(c, x + 2, y + 2, corner, h - 4, C.teal);
    rect(c, x + w - corner - 2, y + 2, corner, h - 4, C.teal);
    for (const dx of [corner / 2 + 2, w - corner / 2 - 2]) {
      disc(c, x + dx, y + 5, 1.5, C.cream); disc(c, x + dx, y + h - 5, 1.5, C.cream);
    }
    if (text) {
      const textW = Math.min(w - 2 * corner - 9, 60);
      rect(c, x + (w - textW) / 2, y + h / 2 - 11, textW, 22, "#e9f5e8", C.dark, 1);
      label(c, text, x + w / 2, y + h / 2 + 1, Math.min(14, textW / 3.3), C.ink, "center", 700);
    }
  }
  function trialLegend(c, text, x = 32, y = 29, color = C.force) {
    arrow(c, x, y, x + 24, y, color, 3.5, 8);
    label(c, text, x + 32, y, 15, C.ink);
  }

  const workD = 6, cartM = 12, carryV = 1.5;
  function workState(p, time) {
    const mode = p.mode || "push", F = numeric(p, "force", 12);
    const T = mode === "push" ? Math.sqrt(2 * workD * cartM / F) : workD / carryV;
    const t = clip(time, 0, T);
    const x = mode === "push" ? .5 * (F / cartM) * t * t : mode === "carry" ? carryV * t : 0;
    return {mode, F, T, t, x, W: mode === "push" ? F * x : 0};
  }
  function cart(c, x, y, rot, carry, loadText) {
    c.save(); c.translate(x, y);
    wheel(c, -28, -9, 9, rot); wheel(c, 28, -9, 9, rot);
    path(c, [[-48,-23],[44,-23],[49,-18],[43,-13],[-46,-13]], C.ink, 2, C.teal);
    if (!carry) { crate(c, -40, -63, 80, 39, loadText); }
    else {
      rect(c, -33, -43, 66, 7, C.cream, C.ink);
      rect(c, -21, -35, 7, 12, C.dark); rect(c, 14, -35, 7, 12, C.dark);
      crate(c, -32, -80, 64, 36, "");
    }
    c.restore();
  }
  function drawWork(c, w, h, p, t) {
    const s = workState(p, t);
    begin(c, w, h);
    const start = 98, finish = 484, floor = 234, held = s.mode === "hold", push = s.mode === "push";
    const x = held ? 294 : start + (finish - start) * s.x / workD;
    const stageLabel = push ? "12 kg cart on a smooth, level track" :
      (held ? "Load held at a fixed height" : "Load carried level at 1.5 m/s");
    trialLegend(c, push ? "Applied force" : "Upward support force");
    label(c, stageLabel, 32, 61, 16, C.muted);
    ground(c, floor);
    if (s.x > .3) {
      c.save(); c.globalAlpha = .26; cart(c, start, floor, 0, !push, push ? "12 kg" : ""); c.restore();
    }
    cart(c, x, floor, s.x / .14, !push, push ? "12 kg" : "");
    if (push) {
      const len = 26 + 3 * s.F, ax = x + 37, ay = floor - 45;
      arrow(c, ax, ay, ax + len, ay, C.force);
      label(c, format(s.F) + " N", ax + len / 2, ay - 20, 18, C.force, "center", 700);
    } else {
      // Draw at the load itself. The support force acts upward at its underside.
      const ay = floor - 44, len = 31 + 2.7 * s.F;
      arrow(c, x, ay, x, ay - len, C.force);
      label(c, format(s.F) + " N", x + 11, ay - len - 6, 17, C.force, "left", 700);
    }
    if (held) {
      dash(c, x, floor + 12, x, 291); line(c, x - 9, 287, x + 9, 287, C.teal, 2.5);
      label(c, "Position stays fixed", x, 313, 17, C.ink, "center");
    } else {
      const ry = 277;
      line(c, start, ry, finish, ry, C.muted, 1.5);
      for (let i = 0; i <= workD; i++) {
        const tx = start + (finish - start) * i / workD;
        line(c, tx, ry - 5, tx, ry + 5, C.muted, 1.5);
        label(c, String(i), tx, ry + 20, 14, C.muted, "center");
      }
      dash(c, x, floor + 10, x, ry - 8, C.teal);
      path(c, [[x, ry-2],[x-5, ry-11],[x+5, ry-11]], null, 0, C.teal);
      label(c, "Position along track (m)", (start + finish)/2, 325, 16, C.ink, "center");
    }
    c.restore();
  }
  const riseLift = 3;
  function liftState(p, time) {
    const m = numeric(p, "mass", 3), T = numeric(p, "time", 4), t = clip(time, 0, T);
    const a = 2 * riseLift / (T * T), y = .5 * a * t * t, v = a * t, F = m * (g + a);
    return {m, T, t, y, v, F, U: m * g * y, K: .5 * m * v * v, W: F * y};
  }
  function drawLift(c, w, h, p, t) {
    const s = liftState(p, t);
    begin(c, w, h);
    const cx = 181, zero = 276, span = 127, y = zero - span * s.y / riseLift;
    // A fixed overhead shaft and drum, with unspooling cable and a level load.
    rect(c, 66, 36, 223, 12, C.tealPale, C.dark, 2);
    for (let x = 76; x < 283; x += 22) line(c, x, 47, x + 12, 36, C.muted, 1.25);
    rect(c, cx - 19, 49, 38, 10, C.dark);
    disc(c, cx - 10, 67, 15, C.teal, C.ink, 2);
    disc(c, cx - 10, 67, 9, C.tealLight, C.ink, 1);
    const drumAngle = -s.y / .10;
    for (let i = 0; i < 3; i++) {
      const a = drumAngle + i * 2 * Math.PI / 3;
      line(c, cx - 10, 67, cx - 10 + 7 * Math.cos(a), 67 + 7 * Math.sin(a), C.ink, 1.5);
    }
    line(c, cx + 4, 67, cx + 4, y - 59, C.ink, 2.4);
    disc(c, cx + 4, y - 59, 4.5, C.cream, C.ink, 2);
    path(c, [[cx - 32, y - 40], [cx + 4, y - 55], [cx + 35, y - 40]], C.ink, 2);
    crate(c, cx - 42, y - 40, 84, 40, format(s.m) + " kg");
    // Arrow lengths share a scale for the two forces acting on this load.
    const weightLen = 42, tensionLen = weightLen * s.F / (s.m * g);
    arrow(c, cx + 42, y - 35, cx + 42, y - 35 - tensionLen, C.force, 3.6);
    arrow(c, cx - 47, y - 20, cx - 47, y - 20 + weightLen, C.ink, 3.2);
    ground(c, zero + 28);
    const ticksX = 302;
    line(c, ticksX, zero - span, ticksX, zero, C.muted, 1.25);
    for (let i = 0; i <= 3; i++) {
      const ty = zero - span * i / 3;
      line(c, ticksX - 5, ty, ticksX + 5, ty, C.muted, 1.25);
      label(c, i + " m", ticksX + 10, ty, 13, C.muted);
    }
    dash(c, cx + 44, y, ticksX - 6, y, C.teal);
    label(c, "Forces on the load", 68, 333, 14, C.muted);
    arrow(c, 217, 340, 217, 322, C.force, 3, 6);
    label(c, "cable", 229, 333, 14, C.force);
    arrow(c, 292, 323, 292, 341, C.ink, 3, 6);
    label(c, "gravity", 306, 333, 14, C.ink);
    label(c, "Energy gained", 375, 66, 22, C.ink, "left", 700);
    const endWork = s.F * riseLift;
    [[s.U, "Gravitational potential", C.teal], [s.K, "Kinetic", C.force]].forEach(([val, name, color], i) => {
      const top = 113 + i * 85;
      label(c, name, 375, top, 15, C.muted);
      rect(c, 375, top + 16, 193, 9, C.grid);
      rect(c, 375, top + 16, 193 * val / endWork, 9, color);
      label(c, format(val, 2) + " J", 375, top + 43, 18, C.ink, "left", 700);
    });
    c.restore();
  }

  const rampM = 6, rampH = 1.2, rampV = .65, roughL = 3.6;
  function rampState(p, time, rough) {
    const L = rough ? roughL : numeric(p, "length", 3.6);
    const mu = rough ? numeric(p, "mu", .25) : 0;
    const T = L / rampV, t = clip(time, 0, T), d = rampV * t, theta = Math.asin(rampH / L);
    const friction = mu * rampM * g * Math.cos(theta), lift = rampM * g * Math.sin(theta);
    const F = lift + friction;
    return {L, mu, T, d, theta, F, friction, out:lift*d, loss:friction*d, efficiency:100*lift/F};
  }
  function drawRamp(c, w, h, p, t, rough) {
    const s = rampState(p, t, rough);
    begin(c, w, h);
    const sx = 80, sy = 251, scale = 86, ex = sx + Math.cos(s.theta) * s.L * scale;
    const ey = sy - rampH * scale;
    trialLegend(c, "Applied pull");
    if (rough) {
      arrow(c, 219, 29, 195, 29, C.loss, 3.5, 8);
      label(c, "Sliding friction", 230, 29, 15, C.ink);
    }
    label(c, rough ? "Sled moving uphill at constant speed" : "Cart moving uphill at constant speed", 32, 60, 16, C.muted);
    ground(c, sy + 6);
    path(c, [[sx,sy],[ex,ey],[ex,sy+5],[sx,sy+5]], C.dark, 1.8, "#e0e7dc");
    for (let bx = sx + 35; bx < ex; bx += 36) {
      const by = sy - Math.tan(s.theta) * (bx - sx);
      line(c, bx, by + 4, bx, sy + 4, "#9aafa3", 1);
    }
    path(c, [[ex,ey],[ex+24,ey],[ex+24,sy+5],[ex,sy+5]], C.dark, 1.5, C.tealPale);
    line(c, sx, sy, ex, ey, C.ink, 3);
    if (rough && s.mu > .005) {
      // Show the surface texture at equal intervals measured along the ramp.
      const grit = 14 - 14 * s.mu;
      for (let along = 5; along < s.L * scale - 3; along += grit) {
        const gx = sx + along * Math.cos(s.theta), gy = sy - along * Math.sin(s.theta);
        line(c, gx - 1.5, gy + 1, gx + 1, gy - 1.5, C.loss, 1.1);
      }
    }
    const vx = sx + s.d * scale * Math.cos(s.theta), vy = sy - s.d * scale * Math.sin(s.theta);
    c.save(); c.translate(vx, vy); c.rotate(-s.theta);
    if (rough) {
      path(c, [[-36,-9],[30,-9],[38,-14],[34,-4],[27,-1],[-34,-1]], C.ink, 2, C.cream);
      crate(c, -26, -40, 52, 30, "6 kg");
    } else {
      wheel(c, -18, -6, 6, s.d / .07); wheel(c, 18, -6, 6, s.d / .07);
      rect(c, -34, -15, 68, 6, C.teal, C.ink, 1.5);
      crate(c, -25, -44, 50, 29, "6 kg");
    }
    // Both arrows use the same scale in the friction experiment.
    const fy = -27, forceScale = 1.6;
    arrow(c, 24, fy, 24 + s.F * forceScale, fy, C.force, 3.7, 8);
    if (rough && s.friction > .01) arrow(c, -24, -15, -24 - s.friction * forceScale, -15, C.loss, 3.5, 8);
    c.restore();
    const dimX = ex + 43;
    line(c, dimX, ey, dimX, sy, C.muted, 1.5);
    line(c, dimX-4,ey,dimX+4,ey,C.muted,1.5);
    line(c, dimX-4,sy,dimX+4,sy,C.muted,1.5);
    label(c, "1.2 m", dimX + 7, (ey+sy)/2, 14, C.ink);
    const dy = 35, midX=(sx+ex)/2, midY=(sy+ey)/2;
    dash(c, sx, sy+10, sx, sy+dy+2, "#98a79f");
    dash(c, ex, ey+4, ex, ey+dy+2, "#98a79f");
    c.save(); c.translate(midX,midY+dy); c.rotate(-s.theta);
    const half = scale*s.L/2;
    line(c,-half,0,half,0,C.muted,1.3);
    for (const sign of [-1,1]) line(c,sign*half,-4,sign*half,4,C.muted,1.3);
    rect(c, -35, -10, 70, 20, C.paper);
    label(c,format(s.L,1)+" m",0,0,15,C.ink,"center",650); c.restore();
    label(c, "Pull", 40, 320, 14, C.muted);
    label(c, format(s.F,1) + " N", 79, 320, 20, C.force, "left", 720);
    label(c, rough ? "Sliding friction" : "Load weight", 198, 320, 14, C.muted);
    label(c, format(rough ? s.friction : rampM*g,1) + " N", rough?308:289, 320, 20, rough?C.loss:C.ink, "left", 720);
    if (rough) {
      label(c, "Input work", 417, 320, 14, C.muted);
      label(c, format(s.F*s.d,1) + " J", 496, 320, 20, C.ink, "left", 700);
    }
    c.restore();
  }

  window.QSim = window.QSim || {};
  window.QSim.linear = function (kind) {
    if (kind === "work") return {
      controls: [
        {key:"mode",label:"Trial",value:"push",options:[{value:"push",label:"Push cart"},{value:"carry",label:"Carry level"},{value:"hold",label:"Hold still"}]},
        {key:"force",label:"Force size",min:4,max:20,step:2,value:12,unit:"N"}
      ],
      description:"The cart starts from rest. In the carry and hold trials, the load weighs exactly as much as the selected upward force.",
      duration:p => workState(p, 0).T,
      metrics:(p,t) => {
        const s=workState(p,t);
        return [{label:"Applied force",value:format(s.F)+" N"},{label:"Distance moved",value:format(s.x,2)+" m"},{label:"Work by this force",value:format(s.W,2)+" J"}];
      }, draw:drawWork
    };
    if (kind === "lift") return {
      controls:[
        {key:"mass",label:"Load mass",min:2,max:8,step:1,value:3,unit:"kg"},
        {key:"time",label:"Lift time",min:2,max:6,step:1,value:4,unit:"s"}
      ],
      description:"A hoist accelerates a load upward from rest. The trial ends as the rising load passes the 3 m mark.",
      duration:p=>liftState(p,0).T,
      metrics:(p,t)=>{
        const s=liftState(p,t);
        return [{label:"Load height",value:format(s.y,2)+" m"},{label:"Cable work",value:format(s.W,2)+" J"},{label:"Average power so far",value:s.t>0?format(s.W/s.t,2)+" W":"—"}];
      }, draw:drawLift
    };
    const rough = kind === "friction";
    return {
      controls:rough ? [{key:"mu",label:"Sliding friction (μ)",min:0,max:.5,step:.05,value:.25,unit:""}] :
        [{key:"length",label:"Ramp length",min:2,max:5,step:.2,value:3.6,unit:"m"}],
      description:rough ? "Compare smooth and rough surfaces on the same ramp. The uphill pull balances gravity along the ramp and sliding friction." :
        "A 6 kg cart climbs a smooth ramp at 0.65 m/s. Each ramp reaches the same 1.2 m height.",
      duration:p=>rampState(p,0,rough).T,
      metrics:(p,t)=>{
        const s=rampState(p,t,rough);
        return rough ? [{label:"Useful work",value:format(s.out,1)+" J"},{label:"Friction loss",value:format(s.loss,1)+" J"},{label:"Efficiency in motion",value:format(s.efficiency,1)+"%"}] :
          [{label:"Ideal advantage",value:format(s.L/rampH,2)+"×"},{label:"Work by pull",value:format(s.F*s.d,1)+" J"},{label:"Height gained",value:format(s.d*Math.sin(s.theta),2)+" m"}];
      },
      draw:(c,w,h,p,t)=>drawRamp(c,w,h,p,t,rough)
    };
  };
})();
