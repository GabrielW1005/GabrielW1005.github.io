// Emberveil fox. The same three-quarter pose is used across all eight appearances.
(() => {
  'use strict';
  window.PortraitArtists ??= {};
  window.PortraitArtists.fox = (id, [copper, twinTails, striped]) => {
    const ink = copper ? '#3e2931' : '#192f4d';
    const shadow = copper ? '#933c2c' : '#335683';
    const mid = copper ? '#ce592c' : '#628fbd';
    const light = copper ? '#ffb24d' : '#bde9ff';
    const stripe = copper ? '#4c2831' : '#142e52';
    const toe = copper ? '#835255' : '#526f90';
    const cream = copper ? '#fff5d6' : '#f5fcff';
    const pearl = copper ? '#e5bf9a' : '#bad6e1';
    const coat = copper ? ['#ffbd54','#ed762d','#b2462a'] : ['#d5f8ff','#83c3e8','#4476aa'];
    const guard = copper ? ['#8d4940','#482e37','#29202e'] : ['#496686','#293d5f','#152a43'];
    const gradient = (name, colors, x=0.25, y=1) =>
      '<linearGradient id="'+id+name+'" x1="0" y1="0" x2="'+x+'" y2="'+y+'">'+
      colors.map((color, i) => '<stop offset="'+i/(colors.length-1)+'" stop-color="'+color+'"/>').join('')+
      '</linearGradient>';
    const ref = name => 'url(#'+id+name+')';
    const path = (d, color, width=0) =>
      '<path d="'+d+'" fill="'+color+'" stroke="'+(width ? ink : 'none')+'" stroke-width="'+width+'"/>';
    const line = (d, color=ink, width=1.6) =>
      '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
    const dot = (x,y,r,fill) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
    const outline = 3.2;
    const definitions = '<defs>'+
      gradient('coat',coat) + gradient('head',coat,0.7,0.83) +
      gradient('tail',[light,coat[1],shadow],0.35,0.94) +
      gradient('boot',guard) + gradient('bib',['#fffef6',cream,pearl]) +
      gradient('ear',['#f5a97d','#a6545c','#603247'],0.3,1) +
      gradient('eye',['#ffda69','#e4842f','#af492b'],0,-1) +
      '</defs>';
    const highPlume = twinTails ?
      path('M183 146 Q202 116 181 86 C160 59 149 42 155 10 Q174 23 194 27 Q208 29 219 41 L217 34 Q238 50 241 71 L246 65 Q254 94 242 111 Q223 146 202 159Z',ref('tail'),outline) +
      path('M156 13 Q174 25 193 29 Q205 31 215 42 Q197 35 180 47 L188 46 Q169 57 167 66 Q154 44 156 13Z',ref('bib')) +
      path('M231 64 Q245 97 214 123 Q228 98 222 84 L231 92 Q235 78 231 64',shadow) +
      path('M168 73 Q177 57 194 55 L182 63 Q197 57 205 59 Q180 63 176 85Z',light) +
      (striped ?
        path('M176 80 Q195 45 233 56 L238 66 Q199 58 183 90Z M187 98 Q211 67 246 77 L247 90 Q218 77 193 111Z',stripe) : '') +
      line('M161 23 Q164 37 170 43 M169 28 L176 34','#fffef2',2.5) : '';

    const lowPlume =
      path('M179 165 C202 163 221 157 229 134 Q237 111 251 99 L246 100 Q259 84 276 76 Q296 66 301 47 Q314 82 306 112 L312 107 Q310 128 298 144 L305 141 C292 170 272 188 248 196 Q216 210 185 197Z',ref('tail'),outline) +
      path('M222 169 Q261 164 277 137 L275 148 Q294 130 301 111 Q298 137 287 146 L297 143 Q274 183 236 187 Q247 183 250 176 Q231 183 217 180Z',shadow) +
      path('M234 125 Q253 103 281 96 L278 90 Q293 79 300 52 Q313 83 303 114 L310 110 Q306 128 294 144 Q296 123 282 112 L284 121 Q269 108 256 111 L262 114 Q248 114 234 125Z',ref('bib')) +
      path('M239 118 Q253 94 276 87 Q261 94 255 105 L268 97 Q260 108 239 118Z',light) +
      line('M299 68 Q290 87 278 94 M303 86 L300 103','#fffef7',2.6) +
      (striped ?
        path('M229 139 Q259 112 294 152 L285 165 Q268 125 224 147Z M215 156 Q253 134 272 180 L259 188 Q245 150 207 160Z',stripe) :
        line('M235 134 Q247 125 260 125 M236 142 Q245 135 248 135',light,2.3)) +
      line('M221 198 Q235 197 245 192 M248 191 Q266 182 272 173',ink,1.7);

    const farForeleg =
      path('M78 118 Q77 155 68 173 L56 197 Q39 197 35 208 Q31 217 41 218 L63 218 Q72 216 75 208 L102 144Z',ref('boot'),outline) +
      path('M81 119 L101 144 L86 178 L84 169 L78 175 L78 164 L70 170Z',shadow) +
      line('M39 213 Q40 209 43 208 M48 214 Q49 210 52 209',toe,1.5);
    const torso =
      path('M86 81 L124 77 C132 94 170 90 198 109 C221 124 229 150 223 175 Q221 198 197 209 L148 209 L130 190 Q114 178 89 150 L82 111Z',ref('coat'),outline) +
      path('M97 101 Q112 137 163 161 L162 170 Q194 179 220 154 Q218 195 190 203 L144 201 Q133 185 103 170Z',shadow) +
      path('M116 91 Q149 95 175 102 L150 101 L164 109 Q139 101 126 103Z',light) +
      path('M127 154 Q128 173 161 185 L144 184 L152 190 Q135 187 120 171Z',pearl) +
      (striped ?
        path('M130 88 Q137 92 148 94 Q139 112 147 133 Q133 123 130 88Z M157 96 L172 99 Q161 117 168 141 Q149 120 157 96Z M183 103 L197 111 Q180 128 186 147 Q170 133 183 103Z',stripe) : '');
    const foldedHaunch =
      path('M212 133 C200 110 161 116 149 140 Q134 168 164 190 L145 199 Q121 198 117 212 Q116 219 125 219 L175 219 L183 214 Q211 211 219 184',ref('head')) +
      path('M209 138 Q218 167 195 184 Q183 192 167 192 L175 187 Q148 185 150 148 Q146 174 161 191 L146 199 L144 210 L178 211 Q210 204 220 179Z',mid) +
      path('M146 198 L162 190 L160 210 Q146 219 122 217 Q112 213 128 202Z',ref('boot')) +
      path('M154 143 Q166 119 192 124 Q174 127 160 148 L162 141Z',light) +
      (striped ?
        path('M214 132 Q187 119 164 147 Q194 133 219 148Z M221 159 Q196 143 171 159 Q193 156 218 173Z',stripe) : '') +
      line('M163 126 C140 140 141 173 163 189 L145 198 Q123 196 117 209 Q113 218 125 220 L172 220 Q183 220 187 214 Q218 207 223 174',ink,outline) +
      line('M143 200 Q150 198 157 203 L157 199 Q171 204 181 202',ink,1.8) +
      line('M123 215 Q122 210 129 208 M135 216 Q135 212 140 210',toe,1.6);
    const foreleg =
      path('M99 126 Q102 159 95 183 L87 202 Q71 202 67 213 Q64 224 77 225 L98 225 Q110 224 111 211 L122 174 Q130 162 129 143',ref('boot'),outline) +
      path('M99 129 L130 139 Q129 161 121 175 L117 186 L115 175 L111 185 L108 173 L99 182 Q106 159 99 129Z',ref('coat')) +
      path('M117 162 Q126 155 130 142 L126 162 L121 173 L114 177Z',mid) +
      line('M79 221 Q78 216 85 213 M91 221 Q91 217 96 216',toe,1.8) +
      line('M91 203 L97 188 M75 209 L80 207',copper?'#a36151':'#6d8fb3',2.1);
    const chest =
      path('M68 100 Q71 119 58 143 L68 139 L63 151 L73 147 Q76 164 94 176 L94 164 L102 171 L107 157 L116 162 Q115 146 132 132 L127 130 L142 117 L132 112 L126 95Z',ref('bib'),outline) +
      path('M73 109 Q97 121 117 104 L137 110 Q117 129 103 131 L109 125 Q91 136 75 127Z',pearl) +
      path('M120 116 Q110 137 103 138 L108 137 Q96 150 103 162 Q114 132 128 131 L126 128 L139 117Z',pearl) +
      line('M73 147 L76 138 M93 164 L89 155 M97 151 L101 140 M102 130 Q95 138 89 139',pearl,1.9);

    const farEar =
      path('M48 62 Q34 37 40 12 Q60 16 78 46Z',ref('boot'),outline) +
      path('M44 22 Q60 30 68 45 L48 53Z',ref('ear')) +
      path('M41 15 Q54 18 58 23 L51 21 L52 26 L46 23 L42 29Z',cream);
    const nearEar =
      path('M86 48 Q99 20 135 9 Q142 31 119 74Z',ref('boot'),outline) +
      path('M97 48 Q111 25 132 17 Q134 44 118 63Z',ref('ear')) +
      path('M116 58 L128 34 L119 40 L121 33 L109 49 L112 40 L99 53Z',pearl) +
      path('M117 18 L134 12 L134 29 L131 25 L129 29 L128 20 L121 24 L122 20Z',cream);
    const face =
      path('M47 50 Q61 37 73 38 L70 34 L88 38 L85 33 Q99 37 109 48 Q122 56 124 72 L136 79 L129 80 L140 92 L127 91 L134 101 Q126 101 118 104 Q98 117 74 115 L55 118 L38 109 L18 94 L31 82 Q32 70 41 62Z',ref('head'),outline) +
      path('M103 51 Q121 58 122 80 L130 89 L116 86 L127 95 Q116 97 101 112 Q110 94 103 84 L113 88 Q113 70 103 51Z',mid) +
      path('M33 85 Q39 95 53 94 Q85 97 101 83 Q104 92 98 97 Q121 86 130 89 L119 93 L129 99 L117 101 Q98 115 76 113 L55 116 Q31 104 22 96Z',ref('bib')) +
      path('M50 59 Q66 43 82 46 L72 49 Q83 46 97 56 L84 54 Q70 56 59 69 L62 61 L53 71Z',light) +
      (striped ? path('M67 39 L78 41 L61 61Z M83 41 L96 44 L71 62Z M113 63 L124 73 L104 80Z M106 88 L126 83 L118 87Z',stripe) : '') +
      path('M61 77 Q65 90 76 90 Q65 94 49 94 L35 89Z',mid);
    const expression =
      path('M39 75 Q44 65 54 71 Q57 79 51 85 Q41 85 39 75Z',ink,1.1) +
      path('M41 75 Q45 69 51 72 Q54 77 50 82 Q43 82 41 75Z',ref('eye')) +
      dot(46,76,4.5,'#242032') + dot(47,73.5,1.7,'white') +
      path('M67 78 Q79 65 95 68 Q93 82 80 85 Q72 84 67 78Z',ink,1.1) +
      path('M70 78 Q82 69 91 71 Q90 82 80 83 Q73 82 70 78Z',ref('eye')) +
      dot(79,76,6,'#1e1b2b') + dot(80,73.5,2.3,'white') + dot(76,78,1,'white') +
      line('M68 77 Q82 66 91 69 L97 66',ink,2.6) +
      line('M42 64 Q48 60 53 63 M73 62 Q81 56 90 58',cream,3) +
      path('M21 91 Q33 91 45 85 L42 90 Q50 87 57 80 Q62 94 76 94 L62 98 Q46 116 25 102Z',ref('bib')) +
      path('M17 92 Q21 88 29 90 Q40 91 35 97 Q31 103 26 102 Q19 99 17 92Z','#2d2230',2) +
      line('M21 93 L27 92','#c6a6a0',2.1) +
      line('M31 102 Q41 107 53 102 L58 99',ink,1.9) +
      line('M42 97 L45 97 M52 94 L53 94 M84 102 L100 95 M89 106 L98 102',pearl,1.5) +
      line('M104 50 L111 56 M100 55 L110 63 M123 79 L126 81',shadow,1.9);
    return definitions + '<ellipse cx="151" cy="219" rx="130" ry="10" fill="#353146" opacity=".12"/>'+
      '<g stroke-linejoin="round" stroke-linecap="round">'+highPlume+lowPlume+farForeleg+torso+
      foldedHaunch+foreleg+chest+farEar+nearEar+face+expression+'</g>';
  };
})();
