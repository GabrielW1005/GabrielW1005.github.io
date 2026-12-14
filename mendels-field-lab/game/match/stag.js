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
      path('M0 0 Q-6 1-11 8 L-10 10 H2 Q5 8 5 4 L5 0Z', hoof, 1.8) +
      line('M-8 7 L-3 3 M-3 9 L0 5', '#a78877', 1.2) + '</g>';

    const legsBehind =
      path('M98 125 L116 139 Q108 154 96 164 L90 171 Q89 177 83 181 L65 207 L65 215 L58 215 L57 208 L74 174 Q74 169 78 165 L86 151Z', paint('leg'), 2.4) +
      path('M78 169 L86 164 L80 176 L61 208 L60 214 L58 212 L60 204Z', fur) + foot(59, 211) +
      path('M224 117 L264 113 Q266 137 260 146 Q266 155 282 163 Q286 167 282 173 L278 178 L272 205 L275 213 L267 214 L264 207 L267 177 L267 174 L241 160 L232 150Z', paint('leg'), 2.5) +
      path('M271 171 L277 170 L269 205 L271 211 L268 211 L266 206Z', fur) + foot(267, 211);
    const tail =
      path('M248 91 Q270 86 281 74 Q284 78 282 83 Q295 77 300 69 Q305 85 299 94 Q296 103 276 105 L259 114Z', paint('coat'), 2.6) +
      path('M260 100 Q281 104 295 87 L289 97 L300 90 Q296 104 275 105 L261 112Z', paint('white')) +
      line('M269 95 Q287 91 290 87', dark, 1.7);
    const silhouette =
      path('M68 77 Q77 89 75 102 L72 114 L78 111 Q76 123 87 138 Q93 147 112 150 Q145 157 171 150 Q193 145 218 146 Q231 146 242 141 Q264 137 269 120 Q275 98 257 88 Q244 77 213 83 Q180 90 157 86 L134 80 Q120 82 108 72 L97 58 L82 52Z', paint('coat'), 2.8) +
      path('M106 76 Q123 84 135 84 Q159 96 197 91 Q239 81 250 89 Q241 85 218 92 Q187 100 153 96 Q120 93 106 76Z', sun) +
      path('M115 142 Q153 149 176 141 Q190 137 210 138 L233 133 L226 145 Q200 144 179 150 Q152 157 114 150Z', paint('white')) +
      path('M242 88 Q265 92 269 109 Q272 125 255 135 L253 124 Q264 109 243 103 L256 104 Q254 96 242 88Z', cream);
    const nearHind =
      path('M237 105 Q222 117 211 139 L204 149 Q201 153 206 159 L224 174 L223 182 L209 210 L207 219 L214 221 L216 214 L236 185 L243 180 Q247 175 244 171 L229 154 L246 146 Q263 136 264 114Z', paint('coat')) +
      line('M222 122 Q219 136 204 149 Q201 153 206 159 L224 174 L223 182 L209 210 L207 219 L214 221 L216 214 L236 185 L243 180 Q247 175 244 171 L230 155 L246 146 Q263 136 264 123', outline, 2.6) +
      path('M215 141 Q210 152 226 160 L239 174 L230 175 L211 158 Q205 153 215 141Z', sun) +
      path('M255 109 Q260 131 236 141 L222 149 L240 171 L242 177 L234 181 L213 217 L215 216 L238 184 L244 178 L244 173 L228 154 L244 146 Q269 132 263 111Z', flank) +
      path('M226 179 L237 179 L214 216 L214 220 L208 220 L209 214Z', paint('leg')) +
      path('M210 209 L217 205 L214 215 L214 218 L208 219Z', cream) + foot(208, 217);
    const nearFore =
      path('M106 111 Q99 138 106 157 L113 177 L111 182 L114 188 L118 211 L115 219 L123 221 L126 214 L123 184 L126 180 L125 174 L123 153 Q142 138 139 119Z', paint('coat')) +
      line('M103 132 Q102 151 113 177 L111 182 L114 188 L118 211 L115 219 L123 221 L126 214 L123 184 L126 180 L125 174 L123 153 Q139 143 139 127', outline, 2.6) +
      path('M132 129 Q130 142 119 147 L123 173 L117 169 L109 150 Q120 154 132 129Z', flank) +
      path('M114 177 L121 180 L125 176 L122 185 L125 213 L122 218 L117 216 L119 210 L115 187 L112 182Z', paint('leg')) +
      path('M117 205 L124 209 L125 214 L122 220 L116 219 L119 212Z', cream) + foot(116, 218);
    const markings = spotted ? [
      [140,103,6],[157,108,6.6],[176,106,6],[195,104,6.6],[215,101,6.4],[234,99,5.4],
      [149,122,6.4],[165,128,5.6],[185,122,6.6],[205,120,6],[223,116,5.6],[244,116,5.5],[235,131,4.9]
    ].map(([x,y,r]) => oval(x,y,r,r*.9,cream)).join('') : '';
    const chest =
      path('M66 81 Q80 90 72 114 L78 111 Q77 130 98 145 L95 137 L107 144 L105 135 L118 143 Q116 129 106 112 Q114 119 120 119 Q103 103 96 85 L90 72Z', paint('white')) +
      line('M68 82 Q79 93 72 114 L78 111 Q77 130 98 145', outline, 2.3) +
      path('M76 80 Q91 93 95 106 Q88 98 86 98 L93 117 L82 107 L83 121 Q78 106 76 80Z', '#e0b485') +
      path('M89 60 L105 72 Q114 82 136 86 L125 89 L138 97 Q122 95 113 88 L118 99 Q111 95 102 83 L99 91 L91 72Z', flank) +
      line('M101 66 Q106 76 121 84 M107 92 L113 105', dark, 1.65);

    const ears =
      path('M56 60 Q39 65 33 46 Q49 44 61 55Z', paint('leg'), 2.4) +
      path('M36 49 Q48 50 55 58 Q42 59 36 49Z', paint('inner')) +
      path('M82 55 C92 44 110 41 126 47 Q118 62 100 66 Q92 68 85 63Z', paint('face'), 2.6) +
      path('M87 58 Q97 48 120 49 Q104 63 87 61Z', paint('inner'), 1.4, dark) +
      line('M93 60 Q100 56 109 55', '#ffd3ad', 1.5);
    const firstAntler = branched
      ? 'M65 57 Q56 55 48 44 Q31 43 15 32 Q12 27 18 29 Q31 36 43 35 L35 26 Q24 23 17 13 Q16 8 20 11 L31 17 L29 7 Q30 3 34 7 Q38 24 49 29 Q51 20 49 11 Q51 6 54 12 Q59 25 54 35 Q58 43 70 49Z'
      : 'M63 58 Q40 47 31 17 Q31 9 35 14 Q48 36 72 50Z';
    const secondAntler = branched
      ? 'M73 55 Q85 45 85 31 L82 19 Q83 14 87 18 Q94 25 93 38 Q102 36 111 29 Q100 21 101 7 Q103 3 106 8 Q109 20 118 23 Q127 17 130 5 Q133 2 135 7 Q135 17 128 25 Q143 22 153 12 Q159 9 156 15 Q143 31 121 34 Q113 41 109 42 Q135 41 154 31 Q161 31 156 36 Q133 51 97 49 L85 56Z'
      : 'M74 55 Q109 35 125 9 Q130 5 129 13 Q122 38 85 57Z';
    const crown =
      path(firstAntler, paint('antler'), 2.7) + path(secondAntler, paint('antler'), 2.7) +
      (branched
        ? line('M35 20 Q42 37 62 50 M89 43 Q112 35 126 21 M113 46 Q129 45 138 41', '#fff2bb', 1.8)
        : line('M39 27 Q50 42 63 49 M87 48 Q107 34 121 19', '#ffecb4', 2));
    const head =
      path('M99 68 Q98 52 85 50 L78 45 L76 50 Q63 47 54 55 L43 72 L22 81 Q20 86 26 93 Q30 100 44 97 L57 90 Q77 93 84 80 L91 73Z', paint('face')) +
      path('M68 67 Q79 60 91 67 L83 80 Q74 91 58 88 L47 96 L34 98 L24 91 L26 87 Q43 79 54 82 Q65 81 68 67Z', paint('white')) +
      path('M77 61 Q91 62 94 69 L85 72 L75 70 L67 78 L59 78 L66 71Z', fur) +
      line('M98 65 Q94 53 85 50 L78 45 L76 50 Q63 47 54 55 L43 72 L22 81 Q20 86 26 93 Q30 100 44 97 L57 90 Q77 93 84 80', outline, 2.7) +
      path('M42 74 Q52 73 59 79 Q45 76 36 82Z', sun) +
      path('M51 64 Q56 55 69 58 Q59 58 51 64Z', cream) +
      path('M51 70 Q54 59 68 64 L71 62 Q69 72 60 74 Q54 74 51 70Z', '#ffebbc', 2.1) +
      oval(59,68,5.8,6.2,'#332338') + oval(58,69,4.1,4.3,'#17192a') +
      oval(60,66,1.9,1.9,'#ffffff') +
      line('M52 67 Q57 59 67 63 L72 60', outline, 2.4) +
      path('M21 80 Q26 78 32 81 Q32 88 26 90 Q19 87 21 80Z', hoof, 1.8) +
      line('M23 82 L26 82', '#c5b4aa', 1.65) +
      line('M27 91 Q34 94 43 89', dark, 1.7);
    return defs + '<g stroke-linecap="round" stroke-linejoin="round">' +
      oval(171,224,126,7,'#22334b1e') + legsBehind + tail + silhouette + nearHind + nearFore +
      markings + chest + ears + crown + head + '</g>';
  };
})();
