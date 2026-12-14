// The stag's coat, spotting and antlers are independent of its stance and markings.
(() => {
  'use strict';
  window.PortraitArtists ??= {};
  window.PortraitArtists.stag = (id, [chestnut, spotted, branched]) => {
    const outline = chestnut ? '#482932' : '#243043';
    const [sun, fur, flank, dark, umber] = chestnut
      ? ['#ffba6a', '#d97636', '#af492a', '#78302a', '#51212a']
      : ['#9ad8e9', '#527faa', '#3b5b87', '#2d3c61', '#212b45'];
    const cream = '#fff3cf';
    const hoof = '#342c3a';
    const paint = key => 'url(#' + id + '-' + key + ')';
    const linear = (key, a, b, c, x = .25) =>
      '<linearGradient id="' + id + '-' + key + '" x1="0" y1="0" x2="' + x + '" y2="1">' +
      '<stop stop-color="' + a + '"/><stop offset=".52" stop-color="' + b +
      '"/><stop offset="1" stop-color="' + c + '"/></linearGradient>';
    const defs = '<defs>' +
      linear('coat', sun, fur, flank, .1) +
      linear('leg', flank, dark, umber, .35) +
      linear('face', sun, fur, dark, .56) +
      linear('white', '#fff9df', '#ffeec8', '#ddb184', .18) +
      linear('antler', '#ffedab', '#e2a858', '#9d5430') +
      linear('inner', '#f9d2ad', '#d7846d', '#975157') + '</defs>';
    const path = (shape, fill, width = 0, stroke = outline) =>
      '<path d="' + shape + '" fill="' + fill + '" stroke="' + (width ? stroke : 'none') +
      '" stroke-width="' + width + '"/>';
    const line = (shape, color, width) => path(shape, 'none', width, color);
    const oval = (x, y, rx, ry, color) =>
      '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + color + '"/>';
    const foot = (x, y) =>
      '<g transform="translate(' + x + ' ' + y + ')">' +
      path('M-2 -1 Q-6 0 -11 8 L-9 9 L3 9 Q6 7 6 4 L6 0 Q2 -2 -2 -1Z', hoof, 1.8) +
      line('M-6 8 Q-4 4 -2 3 M1 2 L3 3', '#b39a88', 1.2) + '</g>';

    // Back legs are set just above the nearest pair on the ground plane.
    const legsBehind =
      path('M97 122 Q88 143 76 162 Q72 167 72 173 L57 203 Q55 206 56 211 L64 212 L66 205 Q74 187 83 178 Q88 174 89 168 L115 141Z', paint('leg'), 2.4) +
      path('M76 167 Q78 164 82 163 L78 172 L59 206 L59 202Z', fur) + foot(58, 212) +
      path('M218 120 L261 113 Q265 133 255 145 Q262 155 277 166 Q282 169 280 175 L275 182 L267 203 Q265 206 263 212 L255 211 Q256 206 259 200 L264 179 Q255 172 241 166 L221 149Z', paint('leg'), 2.5) +
      path('M266 177 L273 175 Q265 191 258 205Z', fur) + foot(257, 212);
    const tail =
      path('M248 91 Q278 87 293 73 Q298 91 287 98 L290 97 Q281 107 260 108Z', paint('coat'), 2.6) +
      path('M258 99 Q280 96 291 80 Q290 93 282 99 L285 99 Q271 107 263 106Z', paint('white')) +
      line('M261 95 Q275 91 278 88', dark, 1.4);

    // The near foreleg and thigh share an uninterrupted outline with the trunk.
    const silhouette =
      path('M67 72 Q76 90 74 102 L71 112 L75 110 Q77 132 100 144 Q135 156 164 147 Q199 136 228 139 Q261 142 266 123 Q272 101 258 88 Q244 76 213 81 Q181 88 153 83 Q118 80 105 68 L88 50 L69 56Z', paint('coat'), 2.8) +
      path('M106 73 Q129 83 143 84 Q165 90 197 86 Q238 78 251 87 Q238 84 218 89 Q182 96 153 91 Q120 88 106 73Z', sun) +
      path('M112 135 Q143 144 175 136 Q191 131 210 130 L233 128 L226 137 Q200 135 178 142 Q152 153 114 145Z', paint('white')) +
      path('M246 85 Q261 91 266 106 Q270 125 254 134 L252 120 Q262 108 248 100 L257 103 Q256 95 246 85Z', cream);
    const nearHind =
      path('M234 100 C216 104 220 121 205 139 Q200 145 206 151 L226 170 L224 178 L210 204 Q207 208 207 212 L204 218 L212 219 L214 213 L216 208 Q227 191 240 179 Q245 176 242 169 L227 148 Q248 142 257 128 L255 110 Q244 101 234 100Z', paint('coat')) +
      path('M215 126 Q209 143 217 149 L233 170 L226 168 L206 148 Q202 144 215 126Z', sun) +
      path('M255 109 Q258 128 230 140 L220 146 L238 170 L230 173 L215 209 L239 178 Q245 176 242 169 L227 148 Q256 138 258 119Z', flank) +
      path('M226 173 L242 170 L238 180 L216 208 L210 218 L205 218 L208 209 L225 178Z', paint('leg')) +
      path('M210 204 L218 203 L214 213 L212 218 L204 218Z', cream) +
      line('M220 109 Q217 125 205 139 Q200 145 206 151 L226 170 L224 178 L210 204 Q207 208 207 212 L204 218 L212 219 L214 213 L216 208 Q227 191 240 179 Q245 176 242 169 L227 148 Q257 137 258 118', outline, 2.6) +
      line('M228 175 L236 173', fur, 1.4) + foot(206, 218);
    const nearFore =
      path('M101 112 Q93 127 105 149 L110 169 Q108 174 110 179 Q113 191 112 204 Q113 211 108 218 L117 219 L120 214 Q121 211 119 205 L120 179 Q124 174 122 168 L122 149 Q138 133 136 117 Q118 111 101 112Z',paint('coat')) +
      path('M133 124 Q131 138 116 145 L120 168 L113 165 L106 145 Q118 148 133 124Z', flank) +
      path('M110 169 L117 171 L122 168 L120 179 L119 205 Q121 210 116 219 L109 219 L113 209 L109 174Z', paint('leg')) +
      path('M112 202 L119 205 Q121 213 117 219 L108 218 L112 209Z', cream) +
      line('M99 133 Q100 141 105 149 L110 169 Q108 174 110 179 Q113 191 112 204 Q113 211 108 218 L117 219 L120 214 Q121 211 119 205 L120 179 Q124 174 122 168 L122 149 Q135 136 135 124', outline, 2.6) +
      line('M113 174 L118 173', fur, 1.2) +foot(110, 218);
    const markings = spotted ? [
      [140,102,5.6],[157,107,6.2],[176,106,5.6],[195,103,6.2],[213,100,5.3],[233,98,4.7],
      [149,120,6.2],[166,126,5.1],[185,120,6.4],[203,118,5.4],[228,114,5.7],[245,113,4.5],[235,129,4.9]
    ].map(([x,y,r]) => oval(x,y,r,r*.9,cream)).join('') : '';
    const chest =
      path('M70 77 Q79 93 73 109 L77 107 Q78 127 99 142 L96 135 L107 142 L104 133 L114 138 Q113 125 103 107 Q111 114 117 115 Q100 99 93 81 L88 69Z', paint('white')) +
      path('M74 80 Q88 90 92 103 Q86 95 82 94 L89 113 L81 104 L82 116 Q79 98 74 80Z', '#e0b485') +
      path('M91 58 L105 69 Q114 78 136 82 L125 85 L138 93 Q122 91 113 84 L118 95 Q111 91 102 79 L99 87 L91 68Z', flank) +
      line('M101 66 Q106 75 121 80 M107 89 L113 102', dark, 1.65);

    const ears =
      path('M56 61 Q39 65 31 47 Q45 44 61 55Z', paint('leg'), 2.4) +
      path('M36 49 Q48 50 55 58 Q42 59 36 49Z', paint('inner')) +
      path('M82 55 C92 44 108 43 124 46 Q116 62 100 65 Q92 67 85 62Z', paint('face'), 2.6) +
      path('M87 58 Q97 48 119 48 Q104 63 87 61Z', paint('inner'), 1.4, dark) +
      line('M93 60 Q100 55 109 54', '#ffd3ad', 1.5);
    const beam = branched
      ? 'M74 56 Q87 42 82 23 Q83 18 87 22 Q92 28 91 36 Q101 32 107 26 Q101 21 101 8 Q102 4 105 7 Q107 16 113 21 Q120 16 124 5 Q128 2 128 7 Q127 15 122 21 Q135 17 146 8 Q151 6 149 11 Q138 25 116 30 Q110 36 105 38 Q124 36 140 29 Q146 28 142 33 Q121 45 95 45 L84 56Z'
      : 'M74 54 Q106 33 121 10 Q126 6 125 14 Q118 37 85 56Z';
    const antler = path(beam, paint('antler'), 2.7) + (branched
      ? line('M86 44 Q105 35 119 20 M108 41 Q120 40 132 35', '#fff2bb', 1.8)
      : line('M87 48 Q107 33 118 19', '#ffecb4', 2));
    const crown = '<g transform="translate(130 4) scale(-.78 .94)">'+antler+'</g>'+antler;
    const head =
      path('M98 68 Q97 53 83 49 Q68 45 57 52 Q53 55 42 71 L22 81 Q20 86 26 93 Q31 99 43 96 L58 88 Q77 93 84 78 L93 70Z', paint('face')) +
      path('M68 67 Q79 61 91 67 L83 80 Q74 89 58 86 L44 95 L34 97 L24 91 L26 87 Q43 76 54 81 Q65 80 68 67Z', paint('white')) +
      path('M77 61 Q91 62 94 69 L85 72 L75 70 L67 78 L59 78 L66 71Z', fur) +
      line('M98 65 Q97 53 83 49 Q68 45 57 52 Q53 55 42 71 L22 81 Q20 86 26 93 Q31 99 43 96 L58 88 Q77 93 84 78', outline, 2.7) +
      path('M42 73 Q52 72 59 78 Q45 75 36 81Z', sun) +
      path('M51 64 Q56 55 69 58 Q59 58 51 64Z', cream) +
      path('M51 70 Q54 59 68 64 L71 62 Q69 72 60 74 Q54 74 51 70Z', '#ffebbc', 2.1) +
      oval(59,68,5.8,6.2,'#332338') + oval(58,69,4.1,4.3,'#17192a') +
      oval(60,66,1.9,1.9,'#ffffff') +
      line('M52 67 Q57 59 67 63 L72 60', outline, 2.4) +
      path('M21 80 Q26 78 32 81 Q32 88 26 90 Q19 87 21 80Z', hoof, 1.8) +
      line('M23 82 L26 82', '#c5b4aa', 1.65) +
      line('M27 91 Q34 94 43 89', dark, 1.7);
    return defs + '<g stroke-linecap="round" stroke-linejoin="round">' +
      oval(161,224,126,7,'#22334b1e') + legsBehind + tail + silhouette + nearHind + nearFore +
      markings + chest + crown + ears + head + '</g>';
  };
})();
