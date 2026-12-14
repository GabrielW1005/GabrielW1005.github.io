// Suncrest macaw. Each feather group is drawn for the same side-on pose.
(() => {
  'use strict';
  window.PortraitArtists ??= {};
  window.PortraitArtists.bird = (id, [azure, crest, bands]) => {
    const ink = '#202b43';
    const plumage = azure ? {
      crown: '#80e9fb', light: '#25b8f1', mid: '#146ac1', deep: '#1e4096',
      shade: '#203767', dark: '#18264d', glint: '#b5f6ff'
    } : {
      crown: '#ffb67f', light: '#ff6f4c', mid: '#e63135', deep: '#b41941',
      shade: '#761f3c', dark: '#481f39', glint: '#ffdb91'
    };
    const {crown, light, mid, deep, shade, dark, glint} = plumage;
    const ref = key => 'url(#' + id + '-' + key + ')';
    const gradient = (key, colors, x2 = '60%', y2 = '100%') =>
      '<linearGradient id="' + id + '-' + key + '" x2="' + x2 + '" y2="' + y2 + '">' +
      colors.map((color, i) => '<stop offset="' + i / (colors.length - 1) + '" stop-color="' + color + '"/>').join('') +
      '</linearGradient>';
    const path = (d, fill, stroke = ink, width = 2.3) =>
      '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + width + '"/>';
    const shape = (d, fill) => path(d, fill, 'none');
    const line = (d, color, width = 1.6) => path(d, 'none', color, width);
    const disc = (cx, cy, r, fill, stroke = 'none', width = 1.5) =>
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill +
      '" stroke="' + stroke + '" stroke-width="' + width + '"/>';
    const paint = '<defs>' +
      gradient('body', [crown, light, mid, deep], '54%', '88%') +
      gradient('chest', [glint, light, mid], '67%', '87%') +
      gradient('coverts', [crown, light, mid, deep], '74%', '82%') +
      gradient('quills', [mid, deep, shade, dark], '86%', '70%') +
      gradient('gold', ['#fff69b', '#ffcd36', '#e8781c'], '28%', '100%') +
      gradient('cheek', ['#fffef9', '#fff9d8', '#e4daba']) +
      gradient('horn', ['#fff6d0', '#ecd09b', '#ab754f'], '71%', '63%') +
      gradient('toe', ['#d7ced0', '#988d9d', '#595678'], '20%') +
      gradient('bark', ['#c69866', '#785242', '#523d3c'], '16%', '94%') +
      '</defs>';

    // Long central tail feathers lie behind both the perch and the folded wing.
    const tail =
      path('M146 139Q174 181 237 220Q229 195 194 155Z', ref('quills')) +
      path('M161 142Q205 211 272 232Q249 184 190 146Z', ref('quills')) +
      shape('M185 165Q211 200 263 225Q218 191 185 165', mid) +
      line('M187 164Q226 207 264 226', light, 1.3) +
      path('M178 139Q226 198 295 213Q264 171 200 141Z', ref('quills')) +
      shape('M198 151Q246 192 287 208Q242 181 218 156Z', mid) +
      line('M213 161Q257 196 287 208', light) +
      shape('M259 193Q278 203 290 210Q282 201 272 192Z', crown) +
      shape('M243 210L254 211Q262 220 268 228Q254 221 243 210', crown);
    const branch =
      path('M28 189Q64 188 98 183L153 176Q183 175 215 170L220 181Q191 191 159 192Q104 196 70 205Q51 209 30 205Q24 199 28 189Z',
        ref('bark'), '#443636', 2.4) +
      path('M31 189Q38 192 35 202Q30 210 26 202Q23 194 31 189Z', '#e2b780', '#62473f', 1.5) +
      line('M40 192Q74 190 93 186M46 195L64 193M80 194L103 190M164 179L187 177', '#edbb7e', 2) +
      line('M43 202L54 201M62 202Q68 198 86 197M93 195L113 191M135 191L162 187M171 187L202 182', '#53393b', 1.7) +
      line('M64 192Q78 192 77 196M124 183L141 180', '#8e5c42', 1.4);
    function foot(x, y, scale) {
      return '<g transform="translate(' + x + ' ' + y + ') rotate(-7) scale(' + scale + ')">' +
        path('M-9-25L-5-3Q-3 3 7 1L9-26Z', ref('toe'), ink, 2.1) +
        line('M-7-13L6-12M-6-8L6-7', '#544a61', 1.15) +
        path('M-4-5Q-12-8-19-1Q-23 5-19 11Q-16 5-14 4L-1 2Z', ref('toe'), ink, 2) +
        path('M3-5Q13-6 17-2Q22 4 19 10L14 4L3 3Z', ref('toe'), ink, 2) +
        path('M2-4Q-11-7-13 1Q-16 11-10 14Q-9 7-6 5L4 4Z', ref('toe'), ink, 2) +
        path('M-3-3Q4-7 9 0Q14 7 9 13Q6 6 1 5L-3 5Z', ref('toe'), ink, 2) +
        shape('M-21 5L-15 5L-19 11ZM-14 7L-9 8L-10 14ZM8 8L11 7L9 13ZM16 5L20 4L19 10Z', ink) +
        line('M-10-1Q-7-3-5-2M0-1Q4-2 6 1M12-2L15 0', '#f5dfcc', 1.3) +
        '</g>';
    }

    const crownFeathers = crest ?
      path('M82 44Q78 15 103 5Q102 23 110 28Q123 5 150 5Q134 15 129 31Q152 9 177 20Q154 30 140 49L116 59Z',
        ref('gold'), ink, 2.6) +
      shape('M85 41Q84 21 98 12Q91 26 96 42M111 36Q121 14 139 10Q123 20 120 38M135 39Q153 19 169 21Q153 27 144 44',
        '#fff6a5') +
      line('M106 42Q105 34 110 28M125 46Q126 38 131 29', '#ab532b', 1.8) : '';

    const body =
      path('M67 57C78 30 103 26 123 35Q142 42 149 64Q154 76 171 85Q198 102 205 138L219 161Q199 169 181 166Q174 169 167 166Q166 172 155 175L156 170Q141 177 125 171L122 176L113 172L108 175L105 169C87 165 70 146 67 127Q64 109 72 91Z',
        ref('body'), ink, 2.8) +
      shape('M73 96Q60 127 85 149Q109 167 125 152Q105 134 119 104L95 88Z', ref('chest')) +
      shape('M103 166Q141 169 128 146Q116 129 119 109Q140 147 192 158L198 165L177 162L162 170L154 170Q144 175 122 169L120 173Z', deep) +
      shape('M69 60Q85 28 115 35Q132 38 140 51Q118 37 99 42Q82 45 69 60Z', crown) +
      line('M107 37Q122 36 132 47M136 51L141 61M71 114Q69 128 77 137', glint, 2) +
      line('M83 111Q90 119 98 113M74 122Q82 130 89 126M91 132Q98 138 104 131M100 149Q108 156 115 151M120 161Q126 166 131 161',
        mid, 1.6) +
      line('M81 118L85 121M95 124L98 125M82 136L88 140M97 144L103 146', crown, 2.1);

    const face =
      path('M66 58Q73 44 92 44Q110 44 120 62Q129 77 111 91Q100 103 82 101L73 94L67 84Z', ref('cheek'), shade, 1.9) +
      line('M108 56Q122 71 114 77M80 84Q98 92 113 80M82 89Q94 98 108 90', deep, 1.6) +
      line('M75 59Q85 45 98 51', shade, 2.4) +
      disc(91, 65, 13.2, '#fff7dc', ink, 2.3) +
      disc(91, 65, 10.4, '#f6b446', '#bd632f', 1.2) +
      disc(89.5, 64.5, 8.3, '#161e34') +
      disc(86.4, 61.1, 3.1, '#ffffff') +
      disc(93.6, 68.5, 1.15, '#91d8ff') +
      path('M49 91Q54 106 68 105Q81 100 80 81L67 72Z', '#33415e', ink, 2.4) +
      shape('M56 98Q68 106 76 91Q72 102 67 103Q61 104 56 98', '#8196aa') +
      path('M72 59C48 48 27 66 31 91Q33 107 47 114Q45 96 61 89Q70 86 79 84Q80 68 72 59Z',
        ref('horn'), ink, 2.7) +
      shape('M33 89Q35 103 45 111Q44 100 53 93Q42 96 33 89', '#434359') +
      line('M37 76Q45 58 64 61', '#fffdef', 2.6) +
      path('M59 65Q65 61 69 69Q63 71 59 65Z', '#665063', '#483945', 1.25);

    // The two bands follow the rounded tips of the wing coverts.
    const wing =
      path('M123 89Q148 69 175 87C199 98 219 134 250 164Q241 168 229 165L236 173Q226 174 210 170L213 174Q177 173 150 155C119 146 101 111 123 89Z',
        ref('quills'), ink, 2.6) +
      shape('M164 97Q190 91 207 120L245 162Q220 155 206 147Q182 132 164 97Z', mid) +
      line('M174 105Q203 150 229 165M167 119Q185 157 210 170M151 128Q167 155 190 167', dark, 2.2) +
      line('M183 115Q210 147 235 157M169 128Q193 156 218 165M159 138Q176 158 193 164', light, 1.5) +
      path('M121 89C138 68 166 75 182 91C190 98 199 114 209 127Q208 131 200 131Q200 137 192 139Q190 145 183 145Q181 150 171 150Q168 155 160 154C125 147 102 112 121 89Z',
        ref('coverts'), shade, 2.2) +
      (bands ?
        path('M147 81Q163 79 169 85C171 105 154 129 129 133Q122 128 120 119Q144 112 147 81Z', ref('gold'), shade, 1.9) +
        path('M182 92L193 105Q192 130 156 153L141 146Q174 129 182 92Z', ref('gold'), shade, 1.9) +
        line('M153 84Q151 111 124 123M185 101Q178 130 149 146', '#fff19b', 2.2) : '') +
      line('M121 96Q128 83 141 85M126 106Q132 105 134 99M141 140Q151 137 157 131M166 142Q174 136 179 130M191 127L194 122',
        dark, 1.6) +
      line('M124 92Q132 82 144 82M132 90Q135 87 139 87M120 104L122 99', glint, 2.1);
    return '<g stroke-linecap="round" stroke-linejoin="round">' +
      paint + tail + branch + foot(158, 177, .95) + foot(111, 183, 1) +
      crownFeathers + body + face + wing + '</g>';
  };
})();
