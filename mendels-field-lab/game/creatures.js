// Field-guide illustrations. Every figure owns its gradients and engraving pattern.
(() => {
  "use strict";
  let serial = 0;
  const ink = "#2b293c";
  const path = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const line = (d, color = ink, width = 1.5, opacity = 1) =>
    path(d, "none", `stroke="${color}" stroke-width="${width}" opacity="${opacity}"`);
  const grad = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2=".7" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="${a}"/><stop offset=".52" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  function eye(x, y, s, iris) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="field-guide-eye">
      ${path("M-8 -1 Q-3 -8 5 -5 Q9 -3 7 1 Q1 8 -6 4Z", "#fff0c1", 'stroke-width="1.6"')}
      <ellipse cx="0" cy="0" rx="4.8" ry="5.25" fill="${iris}" stroke-width="1.2"/>
      <ellipse cx="-.6" cy="-.2" rx="2.3" ry="4" fill="#212333" stroke="none"/>
      <circle cx="-1.8" cy="-2.1" r="1.5" fill="#fffdf2" stroke="none"/>
    </g></g>`;
  }
  function drake(id, dom) {
    const gold = dom ? ["#fff4a5","#e9b84b","#bc6f31"] : ["#f1f6fc","#b8cfdf","#7087a5"];
    const pale = dom ? "#fff0ad" : "#f3f6fa";
    const dark = dom ? "#956336" : "#52687e";
    const defs = grad(id+"hide", ...gold) + grad(id+"wing","#bc9fc8","#8273a3","#514c78") +
      grad(id+"horn","#fff3c4","#e9d0a2","#a58269") +
      `<pattern id="${id}scale" patternUnits="userSpaceOnUse" width="14" height="11"><path d="M-3 0 Q0 6 4 1 M4 1 Q8 6 11 0 M3 7 Q7 11 10 7" fill="none" stroke="${dark}" stroke-width="1" opacity=".53"/></pattern>`;
    const skin = `url(#${id}hide)`, wing = `url(#${id}wing)`, horn = `url(#${id}horn)`;
    const main = "M74 82 Q84 66 100 75 Q119 84 125 109 Q132 121 153 119 Q179 116 194 121 Q211 121 227 135 Q239 145 252 143 Q272 141 281 122 Q292 105 294 85 Q307 114 291 138 Q276 166 251 169 Q228 172 207 163 Q191 180 172 183 Q152 187 132 180 Q115 175 105 163 Q99 156 97 145 Q91 132 78 126 Q68 122 59 116Z";
    const wingOutline = "M125 141 Q138 113 138 90 Q141 59 154 28 Q158 45 184 49 Q210 52 245 69 Q224 69 215 86 Q199 80 185 99 Q169 94 155 116 Q141 117 128 146Z";
    const graphic =
      // Far wing, legs and dorsal spines lie behind the body.
      path("M151 127 Q146 87 168 40 Q175 55 195 66 Q215 77 225 95 Q210 90 200 101 Q188 97 178 112 Q165 109 155 130Z","#726789") +
      line("M168 42 Q168 72 152 112 M168 44 Q178 70 200 100","#b29cb9",1.8) +
      path("M138 159 Q151 162 151 174 L142 189 L140 197 L146 199 Q149 203 143 204 L128 204 Q125 202 128 197 L131 185 L129 170Z",dark) +
      path("M191 149 Q214 145 222 162 Q225 174 217 182 L226 193 Q238 193 238 198 Q232 202 219 200 L205 187 Q201 183 203 177 L192 172Z",dark) +
      path("M102 89 L112 70 L113 90 L126 81 L122 104 L136 98 L133 117 L145 111 L150 123 L162 114 L168 124 L181 116 L185 126 L198 118 L200 129 L213 124 L213 139 L227 133 L228 143 L238 139 L241 147Z","#ad827b",'stroke-width="2"') +
      path(main,skin) + path(main,`url(#${id}scale)`,'stroke="none"') +
      path("M82 119 Q104 118 111 140 Q117 161 138 172 Q163 185 190 168 Q173 187 152 185 Q121 185 105 164 Q98 153 96 144 Q90 132 78 126Z",pale,'stroke="none"') +
      line("M92 130 Q101 131 109 126 M95 137 Q103 138 113 132 M100 144 Q108 145 116 139 M104 152 Q111 153 120 147 M109 159 Q120 160 124 153 M117 167 Q123 168 131 161",dark,1.45,.8) +
      line("M232 157 Q258 169 279 149 Q290 138 295 126",pale,2,.75) +
      // Near wing membrane and its finger supports.
      path(wingOutline,wing) +
      path("M151 37 Q147 70 139 106 Q150 85 169 77 Q156 59 154 37Z","#c6abcf",'stroke="none" opacity=".7"') +
      line("M128 142 Q145 112 153 32 M154 31 Q161 66 185 97 M154 31 Q176 59 215 84 M154 30 Q190 55 243 69",ink,2.5) +
      line("M150 49 Q148 73 143 92 M165 58 Q174 77 182 87 M178 57 Q193 69 204 75","#f0d7e4",1.2,.85) +
      line("M155 84 l-2 8 m5 -11 l-2 8 m24 -16 l3 5 m3 -3 l3 4 m14 -5 l3 3",ink,1,.55) +
      path("M123 145 Q128 124 135 109 Q138 104 141 106 Q145 108 142 114 Q135 127 130 145Z",skin,'stroke-width="1.4"') +
      // Near hindquarters and forefoot.
      path("M187 149 Q200 143 209 150 Q220 159 214 171 Q210 179 202 182 L199 193 L208 198 Q217 198 219 203 L216 206 L194 206 Q188 203 189 198 L189 189 Q178 185 176 177 Q172 166 179 159",skin) +
      path("M121 150 Q130 151 130 159 Q129 170 119 178 L114 196 L119 199 Q126 199 127 204 Q126 207 121 207 L102 207 Q98 205 101 199 L106 177 Q105 169 105 162",skin) +
      line("M192 159 Q203 154 207 161 M183 178 Q188 181 196 180 M107 190 L114 191 M106 194 L113 195",dark,1.5) +
      line("M112 206 l3 -5 m4 5 l2 -4 m83 3 l3 -5 m5 5 l2 -4",ink,1.45) +
      // Horns and head with jutting brow and a soft snout.
      path("M89 82 Q90 61 77 45 Q93 47 104 74 L101 85Z",horn) +
      line("M87 54 l5 2 m-2 4 l6 2 m-4 4 l7 2",dark,1) +
      path("M85 78 Q78 72 65 78 Q57 80 52 91 Q48 95 34 96 Q23 97 25 106 Q27 113 43 117 Q53 122 63 124 Q74 127 88 116 Q94 111 99 105 L102 94Z",skin) +
      path("M28 108 Q43 113 52 112 Q65 113 76 104 Q69 119 59 121 Q44 118 34 114Z",pale,'stroke="none"') +
      path("M86 86 Q89 70 109 60 L128 48 Q120 68 105 78 L95 91Z",horn) +
      line("M113 61 l5 2 m-11 2 l6 3 m-12 1 l6 3 m-10 1 l5 3",dark,1.2) +
      path("M92 92 Q103 83 119 85 L111 91 L118 94 L105 97 L109 101 L95 102Z","#ada0b4",'stroke-width="1.7"') +
      eye(68,93,.91,"#66b9aa") +
      path("M57 90 Q65 78 78 85 L80 88 Q69 85 62 92Z",skin,'stroke-width="1.6"') +
      path("M32 101 Q37 98 40 101 Q38 105 34 105Z",ink,'stroke="none"') +
      line("M27 108 Q36 112 48 112 Q59 112 69 106 M72 106 l3 -2",ink,1.7) +
      path("M49 112 l2 5 l4 -5Z","#fff7db",'stroke-width="1.15"') +
      line("M79 101 l5 -3 m-3 8 l7 -4 m-4 7 l6 -3 M39 107 l2 0 m3 -1 l2 0 m28 -27 l3 -2 M218 151 l6 3",dark,1.1);
    return {defs, graphic};
  }

  function jackalope(id, dom) {
    const fur = `url(#${id}fur)`, belly = `url(#${id}cream)`, antler = `url(#${id}bone)`;
    const defs = grad(id+"fur","#f2bd77","#ce804b","#98604d") + grad(id+"cream","#fff6dc","#f4dbb5","#d3aa8a") +
      grad(id+"bone","#ffebbc","#dfb37b","#9d725b");
    const nearHorn = dom ?
      "M102 102 Q92 87 85 75 Q77 71 67 70 Q55 68 48 61 Q62 66 79 65 Q75 61 70 53 Q57 46 52 36 Q63 44 69 45 Q64 32 69 19 Q69 34 78 48 Q86 56 90 65 Q89 51 96 38 Q95 52 97 64 Q95 75 96 78 Q100 87 109 97Z" :
      "M102 102 Q83 77 74 56 Q65 34 69 19 Q72 39 84 55 Q91 64 96 77 Q100 88 109 97Z";
    const farHorn = dom ?
      "M118 100 Q123 82 128 68 Q132 57 131 48 Q125 42 122 31 Q128 38 134 41 Q140 30 139 16 Q147 29 139 48 L135 61 Q147 54 155 44 Q153 56 143 63 Q135 68 133 73 L125 100Z" :
      "M118 100 Q123 81 131 59 Q140 37 139 16 Q148 32 140 57 Q133 75 125 100Z";
    const graphic =
      // Tall rear ear, then the antler on the other side of the head.
      path("M121 106 Q126 82 141 58 Q153 42 166 36 Q169 53 154 74 Q141 96 129 109Z","#ba7958") +
      path("M128 101 Q141 67 159 48 Q155 67 142 83 Q136 94 130 103Z","#de9b86",'stroke="none"') +
      path(farHorn,antler,'stroke-width="2.35"') +
      path("M188 186 Q206 193 216 183 Q223 177 232 179 Q243 185 250 192 Q254 196 247 198 L222 198 Q209 203 192 198Z","#a36c56") +
      // Tail and weight-bearing paws.
      path("M211 154 Q222 141 239 141 L236 145 Q248 141 254 145 Q263 150 260 158 L263 158 Q260 165 252 168 L255 169 Q243 180 229 175 Q221 172 216 170Z",belly) +
      line("M240 152 l6 -3 m-4 9 l9 -4 m-16 8 l10 -4","#c39373",1.25) +
      path("M128 158 Q141 160 142 170 L139 189 L144 192 Q149 192 151 196 L148 199 L122 199 Q117 197 121 190 L124 182Z","#a97862") +
      // Compact rounded body and haunch, open white chest ruff.
      path("M105 104 Q128 105 141 118 Q153 123 168 121 Q191 118 210 129 Q232 143 237 161 Q243 186 226 197 Q216 204 193 201 L156 199 Q137 194 128 186 Q111 178 104 163 Q94 151 91 135Z",fur) +
      path("M99 121 Q99 138 112 145 L109 138 Q117 147 124 145 Q121 154 131 161 L127 160 Q132 172 144 175 L139 175 Q146 186 158 191 Q141 194 129 185 Q114 180 108 164 Q98 156 94 143Z", belly, 'stroke="none"') +
      path("M188 143 Q211 136 224 153 Q237 170 224 185 Q218 192 205 193 Q186 193 170 191 Q158 190 150 194 Q143 197 144 201 Q146 205 154 205 L204 205 Q224 205 234 196",fur) +
      line("M192 149 Q202 146 211 150 M221 164 l4 6 m-7 -6 l3 6 M166 204 q0 -4 4 -6 m-13 6 q0 -4 4 -6","#976050",1.45) +
      path("M113 155 Q126 157 127 168 Q126 177 119 189 L118 195 Q127 194 133 200 Q137 206 130 208 L102 208 Q97 206 101 199 L105 186 Q100 173 102 165",fur) +
      path("M101 199 Q109 195 119 198 Q125 197 131 201 Q135 205 129 207 L104 207 Q99 207 101 199Z",belly,'stroke="none"') +
      line("M110 207 Q110 203 113 201 M119 207 Q119 203 122 202",ink,1.2) +
      // Near upright ear with long subtly serrated margin.
      path("M107 107 Q104 83 110 63 Q116 38 127 27 Q134 42 129 63 Q125 88 118 107Z",fur) +
      path("M110 99 Q110 74 117 54 Q121 42 126 37 Q127 55 123 68 Q118 90 113 99Z","#d68379",'stroke-width="1.4"') +
      path("M116 83 Q118 67 123 55 Q120 74 116 87Z","#f3b5a1",'stroke="none"') +
      line("M107 85 l-1 8 m23 -50 l1 7 m-7 -13 l-3 6", "#8b5e53",1.2) +
      // Head, face marking, chin and velvety cheek.
      path("M108 93 Q100 89 89 94 Q77 96 71 104 Q65 111 58 116 Q51 121 55 128 Q58 134 70 136 Q76 144 90 145 Q100 146 109 141 L107 146 Q120 141 126 134 L124 139 Q137 131 136 120 Q133 109 120 103Z",fur) +
      path("M56 121 Q68 117 76 120 Q82 125 90 126 Q80 130 80 136 Q91 141 101 138 Q94 147 82 143 Q74 142 70 136 Q58 133 55 129Z",belly,'stroke="none"') +
      path("M79 109 Q83 98 97 99 Q101 98 105 100 Q95 99 89 104 L86 110Z","#eac393",'stroke="none"') +
      path("M52 121 Q59 118 64 121 Q64 124 57 128 Q51 126 52 121Z","#5f4047",'stroke-width="1.3"') +
      eye(85,114,.90,"#75513f") +
      line("M57 129 Q60 133 69 131 Q74 133 79 131 M96 107 l7 -3 m-6 8 l9 -3 m-5 8 l7 -4","#805348",1.3) +
      path(nearHorn,antler,'stroke-width="2.45"') +
      line("M73 43 Q79 58 85 63 M88 72 Q93 87 103 97","#fff2c6",1.55,.88) +
      path("M98 99 Q101 95 106 95 L108 99 L111 101 L108 104Z",fur,'stroke-width="1.1"') +
      // Whiskers and loose directional hatch marks.
      line("M69 125 Q50 119 39 120 M70 128 Q50 126 37 132 M69 131 Q53 134 44 141",ink,1.05,.75) +
      line("M73 124 l1 0 m2 2 l1 0 m-5 1 l1 0 m67 6 l6 2 m-3 -5 l7 2 m2 -2 l7 2 m-4 3 l6 1 m8 -3 l6 0 m3 3 l6 0 m-43 19 l6 5 m-7 -1 l5 5 m47 -23 l7 1","#90634f",1.25,.85);
    return {defs, graphic};
  }

  function griffin(id, dom) {
    const bronze = `url(#${id}lion)`, feather = `url(#${id}feather)`, white = `url(#${id}white)`, bill = `url(#${id}bill)`;
    const defs = grad(id+"lion","#ffdb88","#de9c58","#a16e53") + grad(id+"feather","#87c9c2","#508991","#46597b") +
      grad(id+"white","#fff8e1","#efdec4","#c1aabb") + grad(id+"bill","#ffe09a","#edb44c","#ba793e") +
      grad(id+"crest","#f4a87c","#b96768","#79506c");
    const graphic =
      // Far wing, lion tail and legs.
      path("M140 138 Q144 107 162 76 Q178 53 208 46 Q202 54 197 61 Q215 55 231 56 Q216 71 200 80 Q205 80 215 76 Q209 88 191 97 Q199 94 202 95 Q196 105 180 111 Q186 111 191 109 Q179 122 166 128 L153 143Z","#6b7889") +
      line("M157 117 Q184 83 208 66 M165 118 Q190 93 206 83","#b5c8c5",1.45) +
      path("M203 154 Q226 164 242 151 Q257 139 260 121 Q263 108 275 102 Q279 101 280 105 Q280 108 275 111 Q270 113 269 123 Q265 150 248 164 Q230 178 208 167Z",bronze) +
      path("M268 113 Q263 102 270 95 L270 99 Q275 83 286 82 Q282 88 284 94 Q286 101 291 102 Q286 104 282 103 Q279 109 272 112 L273 116Z","#866979",'stroke-width="2"') +
      line("M270 110 Q272 100 279 93","#ead6a9",1.3) +
      path("M187 161 Q203 154 213 164 Q222 170 220 180 L230 191 Q238 191 240 196 Q241 199 235 200 L219 199 L203 184 Q199 181 201 177 L191 176Z","#b98563") +
      path("M132 151 Q140 150 146 159 L141 184 L146 193 L155 194 L155 198 L141 199 L134 197 L127 200 L124 197 L130 190 L130 178Z","#c39961") +
      // Golden cat hindquarters.
      path("M105 112 Q122 107 138 120 Q151 130 175 126 Q199 122 214 135 Q231 148 226 163 Q223 174 206 180 Q188 184 176 180 Q168 190 151 189 Q126 191 108 175 Q95 161 94 143Z",bronze) +
      path("M181 162 Q198 148 209 152 Q224 158 217 172 Q213 178 200 183 L197 193 L207 200 Q211 202 217 201 Q224 202 224 207 Q223 210 215 210 L199 210 Q195 210 191 206 L179 196 Q176 193 177 188 L181 178 Q174 173 175 167",bronze) +
      line("M201 158 Q207 157 212 161 M180 190 l3 5 m21 15 q0 -4 3 -6 m5 6 q0 -3 3 -5","#97664e",1.4) +
      // Contrasting turquoise flight feathers with dark trailing tips.
      path("M137 146 Q136 120 150 99 Q160 79 173 71 Q202 50 222 35 Q246 17 261 15 Q245 33 224 51 Q254 34 275 32 Q267 46 235 65 Q253 56 268 55 Q258 68 237 80 Q252 75 258 76 Q247 89 225 99 Q234 97 239 98 Q232 108 210 117 L218 117 Q207 129 186 135 L192 135 Q172 151 154 153Z",feather) +
      path("M155 124 Q164 102 185 88 Q217 65 246 34 Q227 48 213 54 Q194 66 179 79 Q163 93 155 111Z","#a5d3c0",'stroke="none"') +
      line("M150 139 Q169 110 186 98 Q212 76 235 64 M159 142 Q176 121 201 110 Q223 98 236 81 M168 143 Q187 131 207 119 M178 92 Q204 66 224 52 M183 102 Q204 80 231 66 M195 109 Q220 94 237 80","#354c65",1.9) +
      line("M221 54 Q239 41 249 33 M239 58 Q258 45 266 40 M231 81 Q249 68 255 62","#cbe2c6",1.15,.92) +
      path("M138 142 Q138 126 146 112 Q157 89 177 81 Q194 71 209 69 Q206 79 191 89 L196 88 Q190 97 177 103 L181 103 Q184 100 188 99 Q180 113 163 120 L169 119 Q160 132 145 140Z","#73aba8",'stroke-width="1.9"') +
      line("M151 122 Q161 104 175 97 M158 115 Q177 99 187 93 M168 99 Q181 87 193 83 M148 125 l5 -2","#cbddc2",1.6) +
      path("M136 146 Q132 129 139 118 Q147 103 163 99 Q166 106 160 113 L165 112 Q161 121 152 126 L157 126 Q155 133 145 138 L149 138 Q144 145 136 149Z","#6a989f",'stroke-width="1.6"') +
      // Tawny eagle foreleg, articulated toes and hooked claws.
      path("M109 153 Q122 151 127 163 Q129 175 117 182 L116 192 L126 198 Q131 199 131 202 Q131 205 127 205 L113 202 L104 206 L98 206 L100 201 L107 194 L108 175Z",bill) +
      line("M108 180 l9 2 m-10 3 l9 2 m-9 3 l8 2 m-11 7 l3 3 m7 -5 l1 5","#9e744f",1.65) +
      path("M99 202 Q94 204 94 210 Q98 207 102 206Z M106 204 Q103 206 104 211 Q108 208 110 204Z M128 200 Q133 200 135 207 L128 204Z","#514a54",'stroke-width="1.2"') +
      // White eagle head and ruff, beak kept distinct at thumbnail sizes.
      path("M62 96 Q66 80 78 73 Q88 67 101 71 Q117 74 122 90 Q125 103 124 111 Q124 126 137 134 L130 133 Q135 146 145 151 Q134 154 126 150 Q129 157 137 160 Q124 164 118 160 Q120 166 123 169 Q113 168 107 163 L107 169 Q97 164 95 157 L94 161 Q86 152 86 143 Q77 142 71 136 L75 135 Q62 131 60 121Z",white) +
      path("M67 116 Q79 111 94 115 Q87 126 80 128 Q92 132 100 126 Q101 137 109 142 Q103 140 100 138 Q102 148 108 153 Q95 148 89 138 Q71 136 63 126Z","#cfbbc0",'stroke="none"') +
      (dom ? path("M82 77 Q78 64 84 48 Q85 61 94 66 Q98 50 111 39 Q107 53 106 61 Q117 48 135 47 Q123 55 117 67 Q129 59 142 64 Q127 67 120 78 Q129 77 132 80 Q123 81 115 89 Q104 75 95 76Z",`url(#${id}crest)`,'stroke-width="2.4"') +
             line("M95 70 Q99 58 105 51 M106 72 Q115 61 124 56 M113 74 L132 65","#f7bd91",1.5) : "") +
      path("M77 92 Q81 86 90 85 Q97 86 101 90 Q91 88 86 93Z","#ba9da3",'stroke="none"') +
      eye(77,98,.98,"#d49b47") +
      path("M63 96 Q67 85 79 84 Q85 82 89 83 Q85 88 77 89 Q71 91 68 97Z",white,'stroke-width="1.6"') +
      path("M64 98 Q53 96 44 103 Q35 109 38 123 Q41 129 45 130 Q44 121 50 117 Q56 113 67 114 Q71 111 68 105Z",bill) +
      path("M43 117 Q45 112 53 110 Q60 107 67 108 M40 116 Q39 119 41 123", "none", 'stroke="#aa753e" stroke-width="1.4"') +
      path("M51 104 Q55 101 59 103 Q58 106 54 107Z",ink,'stroke="none"') +
      line("M89 103 l7 -2 m-6 5 l7 -2 m-3 10 q7 -2 10 -7 m0 15 q6 -3 8 -8 m0 13 l5 -6 m-12 15 l4 -5 m-14 -10 l4 -3","#a18e9c",1.35) +
      line("M186 140 l6 -1 m-1 4 l7 -1 m14 4 l5 3 m-9 -1 l4 3","#956d54",1.2);
    return {defs, graphic};
  }

  // Magnified phenotype plates use a second composition so the important shape
  // stays legible when a card is only a few dozen pixels wide.
  function scalePlate(id, dom) {
    const palette = dom ? ["#fff1a0","#f4b32c","#bd6b23"] : ["#f5fafc","#c1d4e1","#748aab"];
    const highlight = dom ? "#fff7c5" : "#ffffff";
    const mid = dom ? "#c57c21" : "#8299b0";
    const edge = dom ? "#8b551f" : "#566782";
    const defs = grad(id+"plate",...palette) + grad(id+"base",palette[1],palette[2],edge);
    const shield = "M-36 -13 Q-19 -26 0 -29 Q18 -27 35 -13 L31 6 Q23 25 1 39 Q-21 30 -31 9Z";
    const positions = [[87,134,-13,.91],[150,156,0,.94],[211,145,9,.96],[237,105,13,.87],
      [63,99,-17,.81],[111,111,-9,1.04],[174,119,1,1.06],[210,82,10,.86],[83,72,-12,.83],
      [135,74,-3,1.06],[175,58,5,.83]];
    let graphic = path("M35 97 Q51 68 88 52 Q139 18 175 28 Q211 33 243 61 Q274 89 279 119 Q260 156 228 176 Q204 204 170 210 Q121 208 80 176 Q48 156 35 116Z",`url(#${id}base)`);
    positions.forEach(([x,y,r,k]) => {
      graphic += `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">` +
        path(shield,`url(#${id}plate)`,`stroke="${edge}" stroke-width="3.6"`) +
        path("M-28 -10 Q-14 -19 -1 -20 L19 -15 Q3 -12 -14 -2 L-24 8Z",highlight,'stroke="none" opacity=".84"') +
        path("M4 28 Q18 16 25 1 L31 -9 L26 7 Q17 24 1 33Z",mid,'stroke="none"') +
        line("M-25 -5 l9 -5",highlight,2.8,.9) + "</g>";
    });
    graphic += path("M216 29 L220 42 L235 47 L220 51 L216 63 L212 51 L199 47 L212 43Z",highlight,`stroke="${edge}" stroke-width="2"`) +
      path("M73 167 L76 175 L85 178 L76 181 L73 190 L70 181 L61 178 L70 175Z",highlight,`stroke="${edge}" stroke-width="1.7"`);
    return {defs, graphic};
  }

  function antlerPlate(id, dom) {
    const defs = grad(id+"platefur","#f6c394","#d38758","#ad6a51") +
                 grad(id+"platebone","#ffebc2","#d9ae7d","#a67550");
    const fur = `url(#${id}platefur)`, bone = `url(#${id}platebone)`;
    // The two silhouettes have the same main beam and differ in their tines.
    const fork = dom ?
      "M130 153 Q116 115 94 101 Q74 99 54 90 Q42 85 33 74 Q52 85 75 86 Q67 77 59 60 Q49 55 37 40 Q46 47 56 49 Q54 38 57 22 Q60 42 69 56 Q80 69 89 78 Q87 59 96 46 Q94 66 100 81 Q101 88 103 93 Q117 105 127 119 Q124 106 134 89 Q131 108 137 123 Q142 136 143 151Z" :
      "M130 153 Q123 124 105 107 Q81 87 66 64 Q54 43 57 22 Q58 44 77 64 Q89 75 102 87 Q128 108 138 132 L143 151Z";
    const antler = () => path(fork,bone,'stroke-width="4"') +
      line("M64 48 Q72 70 92 89 Q117 110 131 139","#f9daa7",3);
    const graphic =
      // Foreshortened ears are low on purpose; the antlers own the silhouette.
      path("M128 173 Q88 171 62 147 Q54 138 48 124 Q71 125 95 135 Q114 142 134 158Z",fur) +
      path("M115 157 Q85 150 61 133 Q83 136 109 148Z","#d98e83",'stroke="none"') +
      path("M187 174 Q226 169 251 146 Q263 134 267 122 Q239 126 217 135 Q198 142 182 157Z",fur) +
      path("M200 156 Q226 146 252 131 Q232 135 206 147Z","#d98e83",'stroke="none"') +
      antler() + `<g transform="translate(320 0) scale(-1 1)">` + antler() + "</g>" +
      path("M115 158 Q120 143 139 141 Q154 134 168 140 Q185 137 200 150 Q216 166 215 182 Q218 208 193 219 Q164 234 132 219 Q111 212 106 195 Q104 177 115 158Z",fur) +
      path("M112 186 Q129 196 149 195 Q157 199 159 206 Q161 197 170 196 Q189 194 208 184 Q208 209 188 217 Q162 228 136 218 Q116 212 112 195Z","#f5dbb6",'stroke="none"') +
      eye(132,178,1.2,"#895f4b") + eye(185,177,1.2,"#895f4b") +
      path("M151 196 Q160 191 169 195 Q166 202 160 204 Q153 201 151 196Z","#654752",'stroke-width="2"') +
      line("M160 204 q0 7 -7 8 m7 -8 q1 6 8 6 M133 199 Q110 191 94 191 M134 204 Q110 201 96 204 M183 198 Q204 190 224 189 M183 204 Q204 200 223 201","#775651",1.9) +
      line("M143 154 l5 -3 m-4 9 l6 -3 m16 -6 l6 3 m-5 2 l6 3","#a77057",1.55);
    return {defs,graphic};
  }

  function crownPlate(id, dom) {
    const defs = grad(id+"plume","#f6a48d","#c56569","#854664") +
                 grad(id+"down","#fffcef","#f0e4d1","#bfaaaf") + grad(id+"beak","#ffdb83","#edab4a","#bb753b");
    const white = `url(#${id}down)`, bill = `url(#${id}beak)`;
    const head = "M83 127 Q94 83 128 69 Q155 54 184 65 Q215 76 225 108 Q233 130 228 158 Q229 181 251 201 L237 196 L246 208 Q223 212 211 204 L215 215 Q197 216 183 207 Q172 218 157 216 L159 209 Q150 212 136 209 Q119 205 115 192 Q95 186 87 168Z";
    const graphic = path(head,white,'stroke-width="4"') +
      (dom ? path("M115 77 Q110 58 117 31 Q121 48 133 58 Q132 41 145 15 Q147 36 147 45 Q160 25 186 9 Q178 29 169 46 Q190 29 218 25 Q198 40 187 57 Q211 43 241 49 Q217 59 201 80 Q213 77 229 82 Q214 88 208 94 Q183 73 159 72 Q137 71 116 85Z",`url(#${id}plume)`,'stroke-width="4"') +
        line("M131 68 l-9 -20 m23 13 l0 -24 m14 23 l17 -33 m-2 35 l27 -24 m-12 33 l28 -15","#ffd5b4",3.5) : "") +
      path("M87 140 Q115 127 146 136 Q136 151 119 155 Q131 162 148 154 Q147 171 165 181 L151 175 Q154 190 165 196 Q140 191 130 177 Q103 174 93 159Z","#d8c5be",'stroke="none"') +
      eye(122,123,2.3,"#d09845") +
      path("M92 117 Q104 95 127 93 Q140 93 148 99 Q127 98 111 110 L102 119Z",white,'stroke-width="2.8"') +
      path("M92 119 Q66 117 50 137 Q38 154 50 176 Q51 160 68 154 Q81 150 101 151 Q110 137 99 126Z",bill,'stroke-width="4"') +
      path("M67 131 Q73 125 82 129 Q78 135 69 136Z",ink,'stroke="none"') +
      line("M50 155 Q65 144 88 144","#ac733c",2.3) +
      line("M152 129 q13 -3 20 -10 m-13 20 q18 -6 23 -16 m-17 28 q16 -5 22 -14 m-9 27 q12 -6 17 -13 m-43 20 l5 -6","#b8a2a0",2.25);
    return {defs,graphic};
  }

  function youngEye(x,y,size,iris) {
    return `<g transform="translate(${x} ${y}) scale(${size})"><g class="field-guide-eye">` +
      path("M-9 1 Q-10 -10 -1 -12 Q8 -12 10 -2 Q12 8 3 10 Q-6 12 -9 1Z","#fff7df",'stroke-width="1.8"') +
      `<ellipse cx="1" cy="-.5" rx="6.6" ry="8.1" fill="${iris}" stroke-width="1.2"/><ellipse cx="0" cy="-.5" rx="3.7" ry="5.2" fill="#292737" stroke="none"/><circle cx="-1.6" cy="-4.3" r="2.7" fill="#fff" stroke="none"/><circle cx="3.3" cy="2.6" r=".95" fill="#fff" stroke="none"/></g></g>`;
  }

  function youngDrake(id,dom) {
    const palette = dom ? ["#fff19e","#f9bb33","#c78036"] : ["#fbffff","#bfd7e7","#788fae"];
    const low = dom ? "#b57932" : "#6d87a0";
    const pale = dom ? "#ffeab0" : "#f0f7f8";
    const defs = grad(id+"youngskin",...palette) + grad(id+"youngwing","#d8b5d8","#a286bd","#74678f") +
                 grad(id+"younghorn","#fff1c3","#e8c79a","#b89277");
    const skin = `url(#${id}youngskin)`, wing = `url(#${id}youngwing)`, horn = `url(#${id}younghorn)`;
    const graphic =
      // Fledgling wings, a stubby tail and big, rounded hind feet.
      path("M156 140 Q155 101 177 77 Q184 89 198 93 Q215 99 225 108 Q209 105 202 115 Q191 112 183 124 Q170 120 161 139Z","#9882ab") +
      path("M195 152 Q214 168 235 151 Q244 143 247 128 Q251 116 261 110 Q259 126 260 136 Q260 159 244 172 Q221 191 197 176Z",skin,'stroke-width="3.8"') +
      path("M112 144 Q113 116 142 113 Q172 110 191 127 Q211 144 213 166 Q214 187 196 197 Q167 213 131 199 Q108 190 107 167Z",skin,'stroke-width="3.6"') +
      path("M109 144 Q127 145 143 165 Q153 179 154 194 Q132 193 120 181 Q110 170 109 153Z",pale,'stroke="none"') +
      path("M164 153 Q169 117 184 93 Q194 112 211 117 Q228 121 235 130 Q220 126 209 138 Q198 134 190 147 Q179 142 168 156Z",wing,'stroke-width="3.2"') +
      line("M166 151 Q176 120 184 97 M185 96 Q187 121 191 145 M185 96 Q196 120 208 136","#6f637f",2.2) +
      path("M171 182 Q179 168 193 173 Q208 180 206 194 Q210 200 206 204 Q198 211 184 207 L165 202 Q160 196 168 191Z",skin,'stroke-width="3"') +
      path("M108 172 Q121 166 132 181 Q138 191 135 197 Q139 204 131 207 Q112 210 101 201 Q96 195 102 187Z",skin,'stroke-width="3"') +
      line("M111 203 q-2 -6 1 -9 m10 12 q-1 -6 2 -10 m65 10 q-1 -5 2 -8 m8 7 q0 -6 3 -8",low,2.1) +
      // Broad head, short snout and little milk horns.
      path("M84 80 Q74 67 78 47 Q91 51 99 71Z",horn,'stroke-width="3.5"') +
      path("M119 66 Q127 46 142 43 Q146 59 132 76Z",horn,'stroke-width="3.5"') +
      path("M72 97 Q75 73 103 67 Q126 60 147 73 Q164 85 165 110 Q173 115 178 115 L169 126 L174 128 Q166 139 155 142 Q144 162 118 163 Q94 165 78 152 Q55 151 49 136 Q43 117 56 107 Q62 101 72 101Z",skin,'stroke-width="3.8"') +
      path("M52 128 Q61 139 79 138 Q101 148 122 133 Q133 145 153 136 Q139 155 120 158 Q95 163 78 148 Q60 147 52 137Z",pale,'stroke="none"') +
      path("M154 95 Q164 86 180 89 L171 98 L182 101 L167 108 L170 112 L158 115Z",wing,'stroke-width="2.6"') +
      youngEye(78,106,1.01,"#68b5a4") + youngEye(116,102,1.57,"#68b5a4") +
      line("M67 94 Q72 89 78 91 M104 81 Q113 76 122 80",low,2) +
      path("M51 119 Q62 111 73 116 Q78 122 74 130 Q65 140 54 132 Q49 129 51 119Z",skin,'stroke="none"') +
      path("M56 121 q4 -4 8 0 q-2 5 -6 4Z",ink,'stroke="none"') +
      line("M56 134 Q69 140 80 135 Q87 141 96 137 M134 111 q3 5 7 0 m1 6 q3 4 7 -1 m-14 6 q3 3 6 -1",low,2.0) +
      path("M83 138 l4 7 l5 -7Z","#fff6d7",'stroke-width="1.4"');
    return {defs,graphic};
  }

  function youngJackalope(id,dom) {
    const defs = grad(id+"kitfur","#f6bf8a","#e19765","#b87455") + grad(id+"kitcream","#fff6df","#f8dfb6","#d9b394") +
                 grad(id+"kitbone","#fff3c8","#e8bb80","#bb8958");
    const fur = `url(#${id}kitfur)`, cream = `url(#${id}kitcream)`, bone = `url(#${id}kitbone)`;
    const leftHorn = dom ?
      "M124 86 Q116 73 107 65 Q92 62 84 49 Q91 55 102 55 Q98 44 102 33 Q105 45 116 53 Q120 46 122 37 Q128 51 121 62 Q126 68 134 78Z" :
      "M124 86 Q112 71 105 58 Q98 44 102 33 Q106 48 116 56 Q128 68 134 78Z";
    const graphic =
      // Uneven floppy ears frame the antlers and are independent of phenotype.
      path("M127 106 Q97 101 74 85 Q51 67 53 55 Q69 52 94 64 Q119 78 133 93Z",fur,'stroke-width="3.4"') +
      path("M121 96 Q94 86 66 62 Q90 69 111 85Z","#e8968d",'stroke="none"') +
      path("M170 98 Q176 75 196 58 Q215 42 234 46 Q235 64 219 80 Q199 103 176 110Z",fur,'stroke-width="3.4"') +
      path("M181 98 Q200 66 225 54 Q217 73 200 85Z","#edaa99",'stroke="none"') +
      path(leftHorn,bone,'stroke-width="3.4"') +
      `<g transform="translate(300 0) scale(-1 1)">` + path(leftHorn,bone,'stroke-width="3.4"') + "</g>" +
      path("M201 151 Q218 139 230 147 Q239 148 241 156 L245 156 Q249 170 237 178 Q229 185 211 178Z",cream,'stroke-width="3"') +
      path("M116 135 Q129 117 160 120 Q187 118 209 141 Q230 167 217 191 Q201 211 168 207 L130 207 Q103 199 102 174 Q103 153 116 135Z",fur,'stroke-width="3.4"') +
      path("M113 143 Q130 139 147 148 Q158 157 163 175 Q166 191 153 201 Q131 203 117 190 Q108 177 113 143Z",cream,'stroke="none"') +
      path("M172 176 Q182 155 201 164 Q220 174 213 191 Q205 206 181 205 Q159 210 151 202 Q150 195 161 191 L175 190",fur,'stroke-width="2.8"') +
      path("M113 178 Q122 175 131 184 Q136 194 131 201 Q121 208 108 204 Q97 201 102 192Z",cream,'stroke-width="2.8"') +
      path("M144 179 Q153 174 161 183 Q169 197 158 204 Q146 209 136 204 Q128 199 134 189Z",cream,'stroke-width="2.8"') +
      line("M110 202 l2 -6 m8 8 l1 -7 m19 7 l2 -6 m8 6 l1 -7 m15 4 l5 -4 m5 4 l4 -4","#b78869",1.8) +
      path("M104 104 Q112 80 138 76 Q151 71 164 76 Q190 79 200 98 Q207 113 205 125 L211 128 L206 133 L211 135 Q207 148 194 152 Q178 166 154 165 Q128 170 110 156 Q97 151 95 145 L101 145 Q92 136 97 123 Q97 111 104 104Z",fur,'stroke-width="3.6"') +
      path("M105 135 Q118 129 132 134 Q140 138 146 147 Q154 139 164 136 Q180 130 194 134 Q197 149 182 155 Q166 167 149 160 Q127 166 112 154 Q104 148 105 135Z",cream,'stroke="none"') +
      youngEye(122,121,1.26,"#865a43") + youngEye(168,118,1.52,"#865a43") +
      path("M137 142 Q143 138 150 141 Q152 145 145 149 Q137 148 137 142Z","#7e5558",'stroke-width="1.6"') +
      line("M145 149 q-1 6 -8 5 m8 -5 q1 5 7 4 M125 143 q-17 -5 -33 -3 m33 8 q-17 0 -29 7 m67 -14 q20 -7 37 -6 m-37 11 q22 -1 39 5","#855d51",1.6) +
      line("M133 92 l4 -3 m4 0 l4 -3 m9 4 l4 2 m27 38 l5 -2 m-5 6 l5 -2 m10 23 l6 2 m-7 2 l4 2","#aa7556",1.65);
    return {defs,graphic};
  }

  function youngGriffin(id,dom) {
    const defs = grad(id+"cub","#f9dca1","#e8af70","#b77b5b") + grad(id+"chick","#fff9e7","#f4e9d0","#c8b6ba") +
                 grad(id+"pinions","#b4ddd0","#72aba8","#607e95") + grad(id+"chickbeak","#ffe391","#edb14f","#c28042") +
                 grad(id+"chickcrest","#f6aa8e","#d27172","#995778");
    const fur = `url(#${id}cub)`, down = `url(#${id}chick)`, wing = `url(#${id}pinions)`, beak = `url(#${id}chickbeak)`;
    const graphic =
      path("M186 159 Q206 172 223 159 Q236 151 236 136 Q236 132 240 129 Q242 128 243 132 Q245 153 231 165 Q212 183 194 176Z",fur,'stroke-width="3"') +
      path("M236 134 Q227 128 230 117 Q236 125 236 115 Q238 107 248 106 Q243 114 247 119 Q250 128 240 135Z","#a68489",'stroke-width="2.4"') +
      path("M142 136 Q143 116 159 101 Q159 108 163 111 Q170 100 181 98 Q183 109 174 119 Q182 113 189 114 Q186 127 169 137Z","#89a6ac",'stroke-width="2.6"') +
      path("M120 127 Q143 116 169 125 Q192 132 204 150 Q217 172 202 191 Q189 206 163 206 Q139 210 116 197 Q96 183 99 159 Q101 139 120 127Z",fur,'stroke-width="3.6"') +
      path("M108 154 Q116 147 130 146 Q141 158 142 171 Q143 187 128 194 Q111 190 106 177Z","#f6dcb3",'stroke="none"') +
      path("M176 180 Q189 170 201 180 Q211 188 206 196 Q214 204 203 207 Q188 212 170 205 Q155 200 166 192Z",fur,'stroke-width="2.8"') +
      path("M146 158 Q151 141 162 131 Q176 121 190 119 Q192 126 185 132 Q196 127 201 129 Q196 141 184 148 Q191 146 195 146 Q191 159 170 164 L174 160 Q159 168 147 163Z",wing,'stroke-width="3"') +
      line("M155 158 Q166 139 181 132 M164 158 Q175 148 185 143","#4f7f86",1.8) +
      path("M108 185 L117 185 L118 194 L129 198 Q135 204 128 205 L114 202 L101 206 Q94 205 99 201 L106 194Z",beak,'stroke-width="2.6"') +
      path("M146 190 L151 189 L153 197 L164 201 Q169 207 163 208 L149 205 L137 209 Q130 207 135 203 L142 199Z",beak,'stroke-width="2.6"') +
      line("M107 194 L114 196 M142 198 L149 200 m34 6 l4 -4 m7 4 l4 -4","#af824d",1.4) +
      // Downy, rounded bird head with a large eye and a tiny hooked beak.
      path("M85 89 Q94 66 120 63 Q143 58 159 71 Q178 83 178 106 Q177 120 185 129 L178 128 Q184 141 193 145 Q185 151 174 146 L179 153 Q170 156 160 151 L163 158 Q155 160 146 153 Q139 159 140 163 Q129 161 125 155 Q118 160 112 157 L113 152 Q100 153 94 144 Q77 140 76 124 Q71 105 85 89Z",down,'stroke-width="3.6"') +
      (dom ? path("M107 69 Q100 55 107 41 Q112 50 120 54 Q123 41 136 31 Q133 48 131 52 Q143 40 161 39 Q151 48 144 59 Q158 52 174 56 Q163 62 156 74 Q143 67 129 66 Q118 67 108 72Z",`url(#${id}chickcrest)`,'stroke-width="3.2"') +
        line("M121 60 l6 -15 m6 15 l15 -13 m-4 17 l15 -6","#ffcab0",2.1) : "") +
      path("M80 119 Q102 109 115 120 Q110 130 101 132 Q113 137 122 131 Q122 141 134 148 Q121 146 114 140 Q91 141 82 130Z","#decdca",'stroke="none"') +
      youngEye(92,105,1.02,"#be8b45") + youngEye(125,100,1.53,"#be8b45") +
      path("M86 116 Q74 110 65 120 Q56 131 65 143 Q65 134 76 132 Q85 132 91 127 Q93 121 86 116Z",beak,'stroke-width="2.8"') +
      path("M72 120 q4 -3 7 0 q-1 3 -6 3Z","#775948",'stroke="none"') +
      line("M146 110 q7 0 10 -5 m-8 13 q7 -1 10 -6 m-4 14 q6 -2 8 -5 m-26 13 l5 -3 m-20 -51 q6 -6 13 -3","#b49c99",1.8);
    return {defs,graphic};
  }

  const forms = {drake, jackalope, griffin};
  const details = {drake: scalePlate, jackalope: antlerPlate, griffin: crownPlate};
  const young = {drake: youngDrake, jackalope: youngJackalope, griffin: youngGriffin};
  const babyFrames = {drake: "30 25 248 186", jackalope: "25 16 264 198", griffin: "33 20 256 192"};
  const detailFrames = {drake: "16 8 288 216", jackalope: "8 9 304 228", griffin: "6 0 296 222"};
  const labels = {
    drake: ["silver-scaled drake","golden-scaled drake"],
    jackalope: ["jackalope with smooth antlers","jackalope with branched antlers"],
    griffin: ["smooth-crowned griffin","crested griffin"]
  };
  window.creatureArt = function creatureArt({species = "drake", variant = "dominant", uid = "", view = "adult"} = {}) {
    if (!Object.prototype.hasOwnProperty.call(forms, species)) species = "drake";
    const dominant = variant !== "recessive";
    const id = "beast-" + String(uid).replace(/[^a-zA-Z0-9_-]/g, "").slice(0,64) + "-" + (++serial) + "-";
    const isBaby = view === "baby";
    const isDetail = view === "trait";
    const illustrators = isBaby ? young : isDetail ? details : forms;
    const frame = isBaby ? babyFrames[species] : isDetail ? detailFrames[species] : "0 0 320 240";
    const description = (isBaby ? "Young " : isDetail ? "Trait close-up of a " : "") + labels[species][Number(dominant)];
    const {defs, graphic} = illustrators[species](id, dominant);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${frame}" preserveAspectRatio="xMidYMid meet" class="creature-art" role="img" aria-label="${description}">
      <defs>${defs}<style>
        @media (prefers-reduced-motion: no-preference) {
          .${id}portrait .field-guide-eye { transform-box: fill-box; transform-origin: center; animation: ${id}blink ${5 + (serial % 5) * .5}s ease-in-out infinite; }
          @keyframes ${id}blink { 0%, 88%, 92%, 100% { transform: scaleY(1); } 90% { transform: scaleY(.12); } }
        }
      </style></defs>
      <g class="${id}portrait" stroke="${ink}" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">${graphic}</g>
    </svg>`;
  };
})();
