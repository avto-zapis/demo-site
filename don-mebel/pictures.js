// Картинки калькуляторов (SVG 800x400) и подпись количества. Вставляется в template.html.
var AMT = {
  kitchen: function (st) { return st.q.len + ' м' },
  room: function (st) { return st.q.area + ' м²' },
  ceiling: function (st) { return st.q.area + ' м²' },
  sign: function (st, n) { return C.lettersMul ? n + ' букв, высота ' + st.q.h + ' см' : (st.q.w + ' × ' + st.q.h + ' м') }
}
function shade(hex, k) {
  var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255
  var f = function (x) { return Math.max(0, Math.min(255, Math.round(k < 0 ? x * (1 + k) : x + (255 - x) * k))) }
  return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1)
}
var PIC = {
  kitchen: function (st) {
    var col = C.swatches ? C.swatches.items[st.sw][1] : '#D8CBB5', dark = shade(col, -.18), top = '#3B3631'
    var L = st.q.len, n = Math.max(2, Math.min(12, Math.round(L / 0.6)))
    var shape = st.shape || 0, x0 = shape ? 150 : 80, x1 = shape === 2 ? 650 : 720, w = (x1 - x0) / n
    var s = '<defs><linearGradient id="kw" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#EEE9E1"/><stop offset="1" stop-color="#DDD6CB"/></linearGradient></defs>'
    s += '<rect width="800" height="400" fill="url(#kw)"/><rect y="330" width="800" height="70" fill="#B9AE9E"/>'
    s += '<rect x="' + x0 + '" y="214" width="' + (x1 - x0) + '" height="58" fill="#E6E0D6"/>'
    for (var i = 0; i < n; i++) {
      var x = x0 + i * w
      s += '<rect x="' + (x + 2) + '" y="234" width="' + (w - 4) + '" height="92" rx="3" fill="' + col + '"/>'
      s += '<rect x="' + (x + w / 2 - 12) + '" y="244" width="24" height="4" rx="2" fill="' + dark + '"/>'
      if (i % 4 !== 1) { s += '<rect x="' + (x + 2) + '" y="70" width="' + (w - 4) + '" height="110" rx="3" fill="' + shade(col, .12) + '"/><rect x="' + (x + w / 2 - 12) + '" y="166" width="24" height="4" rx="2" fill="' + dark + '"/>' }
      else s += '<path d="M' + (x + w / 2 - 34) + ' 150h68l-10 30h-48z" fill="#9C958C"/>'
    }
    s += '<rect x="' + (x0 - 6) + '" y="220" width="' + (x1 - x0 + 12) + '" height="16" rx="3" fill="' + top + '"/>'
    var side = function (a, b) {
      s += '<polygon points="' + a + ',220 ' + b + ',236 ' + b + ',350 ' + a + ',326" fill="' + dark + '"/>'
      s += '<polygon points="' + a + ',214 ' + b + ',226 ' + b + ',240 ' + a + ',236" fill="' + top + '"/>'
    }
    if (shape >= 1) side(x0 - 6, 40)
    if (shape === 2) side(x1 + 6, 760)
    var tag = (C.shapes ? C.shapes.items[shape].name + ', ' : '') + L + ' м' + (C.swatches ? ', ' + C.swatches.items[st.sw][0].toLowerCase() : '')
    return { svg: s, tag: tag }
  },
  room: function (st) {
    var v = C.variants[st.v], i = C.variants.length ? st.v / Math.max(1, C.variants.length - 1) : .5
    var wall = i < .34 ? '#C9C4BC' : i < .67 ? '#DCD3C6' : '#E7DCCB', floor = i < .34 ? '#A8A39B' : '#B88F68'
    var s = '<rect width="800" height="400" fill="' + wall + '"/>'
    s += '<polygon points="0,0 800,0 640,90 160,90" fill="#F3F1EC"/><polygon points="0,0 160,90 160,320 0,400" fill="' + shade(wall, -.08) + '"/><polygon points="800,0 640,90 640,320 800,400" fill="' + shade(wall, -.14) + '"/>'
    s += '<polygon points="160,320 640,320 800,400 0,400" fill="' + floor + '"/>'
    if (i >= .34) for (var k = 0; k < 9; k++) s += '<line x1="' + (160 + k * 60) + '" y1="320" x2="' + (k * 100) + '" y2="400" stroke="' + shade(floor, -.12) + '" stroke-width="2"/>'
    s += '<rect x="430" y="130" width="140" height="120" rx="4" fill="#BFD0E2"/><path d="M500 130v120M430 190h140" stroke="' + wall + '" stroke-width="6"/>'
    if (i < .34) s += '<rect x="210" y="250" width="90" height="70" fill="#9A8F80"/><path d="M200 320l60-110 60 110" fill="none" stroke="#6B6359" stroke-width="6"/><rect x="330" y="290" width="40" height="30" rx="4" fill="#6B8CB0"/>'
    else s += '<rect x="200" y="262" width="190" height="56" rx="10" fill="' + (i < .67 ? '#7E8A99' : '#5E6B5A') + '"/><rect x="212" y="238" width="166" height="36" rx="10" fill="' + (i < .67 ? '#97A3B1' : '#76846F') + '"/>'
    if (i > .67) s += '<rect x="610" y="100" width="4" height="190" fill="#C9A86A"/><ellipse cx="400" cy="96" rx="80" ry="10" fill="#FFF3D1" opacity=".8"/>'
    return { svg: s, tag: (v ? v.name + ', ' : '') + st.q.area + ' м²' }
  },
  ceiling: function (st) {
    var v = C.variants[st.v] || { name: '' }, nm = v.name.toLowerCase()
    var gl = /глян|лак/.test(nm), sat = /сатин/.test(nm), color = /цвет/.test(nm)
    var ceil = color ? '#C9D6F2' : gl ? '#EEF2F8' : '#F7F8FA'
    var spots = 0, chand = 0
    C.addons.forEach(function (a, i) { if (/люстр/i.test(a.name)) chand += st.cnt[i]; else if (/светил|точ|спот/i.test(a.name)) spots += st.cnt[i] })
    if (!C.addons.length) { spots = 4; chand = 1 }
    var s = '<defs><linearGradient id="wl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#DCE1E8"/><stop offset="1" stop-color="#C3CAD4"/></linearGradient><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><radialGradient id="lp"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".3" stop-color="#FFE9A8" stop-opacity=".7"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient></defs>'
    s += '<rect width="800" height="400" fill="url(#wl)"/><polygon points="0,0 800,0 640,120 160,120" fill="' + ceil + '"/>'
    if (gl || sat) s += '<polygon points="0,0 800,0 640,120 160,120" fill="url(#gl)" opacity="' + (gl ? .9 : .4) + '" transform="skewX(-18) translate(120 0)"/>'
    s += '<polygon points="0,0 160,120 160,330 0,400" fill="#CBD1DA"/><polygon points="800,0 640,120 640,330 800,400" fill="#BAC2CD"/><polygon points="160,330 640,330 800,400 0,400" fill="#9FA8B5"/><rect x="160" y="120" width="480" height="210" fill="#D5DAE2"/><rect x="430" y="170" width="140" height="110" rx="4" fill="#B9C9DD"/><path d="M500 170v110M430 225h140" stroke="#D5DAE2" stroke-width="5"/><rect x="210" y="262" width="180" height="56" rx="10" fill="#8C97A6"/><rect x="222" y="240" width="156" height="34" rx="10" fill="#A3ADBB"/>'
    var n = Math.min(spots, 12)
    for (var i = 0; i < n; i++) {
      var row = i % 2, k = Math.floor(i / 2), cols = Math.ceil(n / 2), t = cols === 1 ? .5 : k / (cols - 1)
      var y = row ? 92 : 32, x = row ? 220 + t * 360 : 120 + t * 560
      s += '<ellipse cx="' + x + '" cy="' + (y + 30) + '" rx="46" ry="34" fill="url(#lp)"/><ellipse cx="' + x + '" cy="' + y + '" rx="9" ry="4" fill="#FFFBEA" stroke="#C9CFD8"/>'
    }
    for (var j = 0; j < Math.min(chand, 4); j++) {
      var cx = chand === 1 ? 400 : 260 + j * (280 / (Math.min(chand, 4) - 1))
      s += '<line x1="' + cx + '" y1="62" x2="' + cx + '" y2="112" stroke="#8C97A6" stroke-width="2"/><path d="M' + (cx - 26) + ' 132 Q' + cx + ' 100 ' + (cx + 26) + ' 132 Z" fill="#F4E9C8"/><ellipse cx="' + cx + '" cy="150" rx="60" ry="30" fill="url(#lp)"/>'
    }
    return { svg: s, tag: (v.name ? v.name + ', ' : '') + st.q.area + ' м²' }
  },
  sign: function (st) {
    var v = C.variants[st.v] || { name: '' }, nm = v.name.toLowerCase()
    var box = /короб|лайтбокс|панел/.test(nm), vol = /объ[её]м|букв/.test(nm), lit = /свет|подсвет|неон|лайт|контражур/.test(nm) || box
    var txt = (st.text || C.name).trim() || C.name
    var fs = Math.max(26, Math.min(72, 560 / Math.max(4, txt.length) * 1.7))
    var s = '<rect width="800" height="400" fill="' + (lit ? '#2B2F3A' : '#9AA3AF') + '"/>'
    for (var r = 0; r < 8; r++) s += '<line x1="0" y1="' + (r * 50 + 25) + '" x2="800" y2="' + (r * 50 + 25) + '" stroke="' + (lit ? '#343949' : '#8D96A3') + '" stroke-width="2"/>'
    s += '<rect x="250" y="210" width="300" height="190" fill="' + (lit ? '#3C4252' : '#C9D0D9') + '"/><rect x="270" y="230" width="120" height="170" fill="' + (lit ? '#FFE7A8' : '#E8EDF2') + '" opacity="' + (lit ? .55 : 1) + '"/><rect x="410" y="230" width="120" height="170" fill="' + (lit ? '#FFE7A8' : '#E8EDF2') + '" opacity="' + (lit ? .55 : 1) + '"/>'
    if (box) s += '<rect x="90" y="70" width="620" height="110" rx="10" fill="#fff"/><rect x="90" y="70" width="620" height="110" rx="10" fill="none" style="stroke:var(--acc)" stroke-width="8"/>'
    else s += '<rect x="90" y="70" width="620" height="110" fill="' + (lit ? '#232733' : '#7F8996') + '" opacity=".5"/>'
    var fill = box ? '#1d1d1f' : lit ? '#FFF6D8' : '#fff'
    var glow = lit && !box ? ' style="filter:drop-shadow(0 0 10px #FFD36B)"' : ''
    if (vol) s += '<text x="404" y="' + (125 + fs * .35 + 4) + '" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="800" font-size="' + fs + '" fill="#000" opacity=".35">' + esc2(txt) + '</text>'
    s += '<text x="400" y="' + (125 + fs * .35) + '" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="800" font-size="' + fs + '" fill="' + fill + '"' + glow + '>' + esc2(txt) + '</text>'
    return { svg: s, tag: (v.name ? v.name + ', ' : '') + AMT.sign(st, (txt.match(/[0-9A-Za-zА-Яа-яЁё&]/g) || []).length) }
  }
}
function esc2(s) { return String(s).replace(/[&<>]/g, function (x) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[x] }) }

AMT.storage = function (st) {
  return [st.q.width, st.q.height, st.q.depth].join(' × ') + ' мм'
}

PIC.storage = function (st) {
  var color = C.swatches.items[st.sw][1]
  var dark = shade(color, -.23), light = shade(color, .18)
  var scale = Math.min(625 / st.q.width, 265 / st.q.height)
  var width = st.q.width * scale, height = st.q.height * scale
  var x = (800 - width) / 2, y = 332 - height
  var depth = Math.min(25, st.q.depth / 36)
  function rect(left, top, w, h, fill) {
    return '<rect x="' + left + '" y="' + top + '" width="' + w + '" height="' + h + '" rx="3" fill="' + fill + '"/>'
  }
  var parts = C.variants[st.v].parts
  var s = '<rect width="800" height="400" fill="#e9e3da"/><rect y="332" width="800" height="68" fill="#b9ae9e"/>'
  s += '<path d="M' + (x + width) + ' ' + y + 'l' + depth + ' -14v' + height + 'l-' + depth + ' 14z" fill="' + dark + '"/>'
  parts.forEach(function (part, i) {
    var w = width / parts.length - 4, left = x + i * width / parts.length + 2
    var back = part === 'shelves' || part === 'bench' || part === 'rail'
    s += rect(left, y, w, height, back ? light : color)
    if (part === 'shelves') {
      for (var k = 1; k < 5; k++) s += rect(left + 4, y + height * k / 5, w - 8, 5, dark)
    }
    if (part === 'rail') {
      s += rect(left + 5, y + height * .24, w - 10, 5, dark)
      s += rect(left + w * .42, y + height * .25, w * .16, height * .33, color)
    }
    if (part === 'door') s += rect(left + w * .74, y + height * .51, 4, 22, dark)
    if (part === 'bench') {
      s += rect(left, y + height * .74, w, height * .26, color)
      s += rect(left + 3, y + height * .71, w - 6, 9, '#626c58')
      for (var hook = 1; hook < 4; hook++) s += rect(left + w * hook / 4, y + height * .37, 5, 11, dark)
    }
  })
  return {svg:s, tag:C.variants[st.v].name + ', ' + AMT.storage(st)}
}
AMT.partition = function(st) {
  return st.q.width + ' × ' + st.q.height + ' мм'
}

function clearSpan(st) {
  var count = C.variants[st.v].panels
  var ratio = count === 3 ? 1 / 3 : 1 / 2
  return Math.round(st.q.width * ratio * st.opening / 100)
}
PIC.partition = function(st) {
  var count = C.variants[st.v].panels
  var scale = Math.min(600 / st.q.width, 290 / st.q.height)
  var width = st.q.width * scale
  var height = st.q.height * scale
  var x = (800 - width) / 2
  var y = 330 - height
  var w = width / count
  var shift = clearSpan(st) * scale
  var color = C.swatches.items[st.sw][1]
  var track = '#354747'
  function rect(left,top,w,h,fill) {
    return '<rect x="'+left+'" y="'+top+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>'
  }
  var svg = rect(0,0,800,400,'#e1e9e7') + rect(0,330,800,70,'#bac8c5')
  svg += rect(x,y,width,height,'#f2f6f0') + rect(x-5,y-5,width+10,5,track) + rect(x-5,330,width+10,5,track)
  for(var i=0;i<count;i++){
    var start=x+i*w-Math.min(i*w,shift)
    svg += rect(start,y,w-2,height,track)
    svg += rect(start+4,y+4,w-10,height-8,color)
    svg += rect(start+w-13,y+height*.48,4,24,track)
  }
  return {svg:svg,tag:st.opening ? 'Проход около '+clearSpan(st)+' мм' : 'Перегородка закрыта'}
}
