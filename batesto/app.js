(function () {
  var $ = function (id) { return document.getElementById(id) }
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (x) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x] }) }
  var rub = function (n) { return Math.round(n).toLocaleString('ru-RU').replace(/[, ]/g, ' ') + ' ₽' }
  var projects = window.PROJECTS
  var keys = Object.keys(projects)
  var requested = new URLSearchParams(location.search).get('type')
  window.C = Object.hasOwn(projects, requested) ? projects[requested] : projects[keys[0]]
  var T = C.text
  document.title = C.name + ' · ' + (C.category || 'Планировщик')
  $('mark').textContent = C.mark || C.name.charAt(0)
  $('brand').textContent = C.name
  $('subtitle').textContent = C.subtitle
  $('contact').hidden = !C.phone
  if (C.phone) {
    $('contact').href = 'tel:' + C.phone.replace(/[^+\d]/g, '')
    $('contact').textContent = C.phone
  }
  if (keys.length > 1) {
    $('categories').hidden = false
    $('categories').innerHTML = keys.map(function (key) {
      return '<a href="?type=' + encodeURIComponent(key) + '"' +
        (projects[key] === C ? ' aria-current="page"' : '') + '>' + esc(projects[key].category) + '</a>'
    }).join('')
  }
  var storageKey = 'nish-madigo:' + C.id
  var saved = {}
  try { saved = JSON.parse(localStorage.getItem(storageKey)) || {} } catch (error) {}
  function index(value, length) { return Number.isInteger(value) && value >= 0 && value < length ? value : 0 }
  function quantity(q, value) {
    if (!Number.isFinite(value)) return q.def
    return +Math.max(q.min, Math.min(q.max, Math.round(value / q.step) * q.step)).toFixed(2)
  }
  $('h1').textContent = T.h1; $('lead').textContent = T.lead; $('sum-h').textContent = T.sumLabel
  $('fh').textContent = T.formTitle; $('goBtn').textContent = T.button; $('mlbl').textContent = T.sumLabel

  // ---------------- поля
  var st = { v: 0, opt: {}, cnt: {}, q: {}, sw: 0, text: C.signText || '' }
  var selected = new Set(Array.isArray(saved.works) ? saved.works : [])
  var works = C.works.filter(function (work) { return work.type === (C.pic === 'kitchen' ? 'kitchen' : 'storage') })
  $('notes').value = typeof saved.notes === 'string' ? saved.notes.slice(0, 400) : ''
  $('notes').addEventListener('input', draw)
  $('works').innerHTML = '<div class="panel"><div class="works-top"><div><h2 id="works-title">Работы Batesto</h2>' +
    '<p>Отметьте детали, которые хотите обсудить на замере.</p></div><a class="again" href="#project">К эскизу ↓</a></div>' +
    '<div class="works-grid">' + works.map(function (work) {
      return '<article class="work-card"><img width="720" height="540" src="photos/' + esc(work.file) +
        '" alt="' + esc(work.title) + '"><div><h3>' + esc(work.title) + '</h3><p>' + esc(work.detail) +
        '</p><button type="button" class="again work-toggle" data-work="' + esc(work.id) + '" aria-pressed="false">Добавить в подборку</button></div></article>'
    }).join('') + '</div><p id="chosen" role="status"></p></div>'
  $('works').addEventListener('click', function (event) {
    var button = event.target.closest('[data-work]')
    if (!button) return
    var id = button.dataset.work
    if (selected.has(id)) selected.delete(id)
    else selected.add(id)
    draw()
  })
  function chosenWorks() { return works.filter(function (work) { return selected.has(work.id) }) }
  var box = $('inputs'), h = ''
  C.qty.forEach(function (q) { st.q[q.k] = quantity(q, (saved.q || {})[q.k]) })
  if (C.signText !== undefined) h += '<fieldset><legend>Текст вывески <span class="hint">буквы считаются сами</span></legend><input class="txt" id="sText" maxlength="40" value="' + esc(C.signText) + '" aria-label="Текст вывески"></fieldset>'
  if (C.qty.length) {
    h += '<fieldset><legend>' + esc(T.qtyTitle) + (T.qtyHint ? ' <span class="hint">' + esc(T.qtyHint) + '</span>' : '') + '</legend>'
    C.qty.forEach(function (q) {
      h += '<div class="qty">' + (C.qty.length > 1 ? '<span class="ql">' + esc(q.label) + '</span>' : '') +
        '<input type="range" data-q="' + q.k + '" min="' + q.min + '" max="' + q.rmax + '" step="' + q.step + '" value="' + st.q[q.k] + '" aria-label="' + esc(q.label) + '">' +
        '<label class="num"><input type="number" data-qn="' + q.k + '" min="' + q.min + '" max="' + q.max + '" step="' + q.step + '" value="' + st.q[q.k] + '" inputmode="decimal" aria-label="' + esc(q.label) + '"><span>' + q.unit + '</span></label></div>'
    })
    h += '</fieldset>'
  }
  st.shape = index(saved.shape, C.shapes ? C.shapes.items.length : 0)
  st.v = index(saved.v, C.variants.length)
  st.sw = index(saved.sw, C.swatches ? C.swatches.items.length : 0)
  if (C.shapes) {
    h += '<fieldset><legend>' + esc(C.shapes.title) + '</legend><div class="seg sm" role="radiogroup">'
    C.shapes.items.forEach(function (s, i) { h += '<label><input type="radio" name="shape" value="' + i + '"' + (i !== st.shape ? '' : ' checked') + '><span>' + esc(s.name) + (s.sub ? '<small>' + esc(s.sub) + '</small>' : '') + '</span></label>' })
    h += '</div></fieldset>'
  }
  if (C.variants.length) {
    h += '<fieldset><legend>' + esc(T.variantTitle) + (T.variantHint ? ' <span class="hint">' + esc(T.variantHint) + '</span>' : '') + '</legend><div class="seg" role="radiogroup">'
    C.variants.forEach(function (v, i) { h += '<label><input type="radio" name="var" value="' + i + '"' + (i !== st.v ? '' : ' checked') + '><span>' + esc(v.name) + (v.price ? '<small>' + (v.from ? 'от ' : '') + rub(v.price) + ' ' + esc(v.per) + '</small>' : (v.sub ? '<small>' + esc(v.sub) + '</small>' : '')) + '</span></label>' })
    h += '</div></fieldset>'
  }
  if (C.swatches) {
    h += '<fieldset><legend>' + esc(C.swatches.title) + ' <span class="hint">для картинки, на цену не влияет</span></legend><div class="sw" role="radiogroup">'
    C.swatches.items.forEach(function (s, i) { h += '<label title="' + esc(s[0]) + '"><input type="radio" name="sw" value="' + i + '"' + (i !== st.sw ? '' : ' checked') + ' aria-label="' + esc(s[0]) + '"><span style="background:' + s[1] + '"></span></label>' })
    h += '</div></fieldset>'
  }
  if (C.addons.length) {
    h += '<fieldset><legend>' + esc(T.addonTitle) + '</legend>'
    C.addons.forEach(function (a, i) {
      st.cnt[i] = index((saved.cnt || {})[i], 51) || a.def || 0
      h += '<div class="cnt"><div><b>' + esc(a.name) + '</b><small>' + (a.price ? (a.from ? 'от ' : '') + rub(a.price) + ' ' + esc(a.per || 'за шт.') : 'цену уточняйте') + '</small></div><div class="step" data-a="' + i + '"><button type="button" aria-label="Меньше">−</button><output>' + st.cnt[i] + '</output><button type="button" aria-label="Больше">+</button></div></div>'
    })
    h += '</fieldset>'
  }
  box.insertAdjacentHTML('beforeend', h)

  // ---------------- расчёт
  function amount() { var a = 1; C.qty.forEach(function (q) { a *= st.q[q.k] }); if (C.lettersMul) a *= letters(); return a }
  function letters() { return (st.text.match(/[0-9A-Za-zА-Яа-яЁё&]/g) || []).length }
  function calc() {
    var r = [], t = 0, known = true, v = C.variants[st.v]
    if (v && v.price) {
      var a = amount(), s = a * v.price
      r.push([v.name + ', ' + AMT[C.pic](st, letters()), s]); t += s
    } else { known = false; r.push([(v ? v.name + ', ' : '') + AMT[C.pic](st, letters()), null]) }
    C.addons.forEach(function (ad, i) {
      if (!st.cnt[i]) return
      if (ad.price) { r.push([ad.name + ', ' + st.cnt[i] + ' шт.', st.cnt[i] * ad.price]); t += st.cnt[i] * ad.price }
      else r.push([ad.name + ', ' + st.cnt[i] + ' шт.', null])
    })
    if (r.some(function (row) { return row[1] == null })) known = false
    var from = (v && v.from) || C.addons.some(function (ad, i) { return st.cnt[i] && ad.from })
    if (known && C.minimum && t < C.minimum) { r.push(['До минимального заказа', C.minimum - t]); t = C.minimum }
    return { rows: r, total: t, known: known, from: from }
  }
  function draw() {
    st.works = chosenWorks().map(function (work) { return work.id })
    st.notes = $('notes').value
    try { localStorage.setItem(storageKey, JSON.stringify(st)) } catch (error) {}
    document.querySelectorAll('.work-toggle').forEach(function (button) {
      var active = selected.has(button.dataset.work)
      button.setAttribute('aria-pressed', String(active))
      button.textContent = active ? 'Убрать из подборки' : 'Добавить в подборку'
    })
    $('chosen').textContent = st.works.length ? 'В подборке: ' + st.works.length : 'Все выбранные работы появятся в сводке.'
    var c = calc(), big = $('total')
    var txt = c.known ? (c.from ? 'от ' : '') + rub(c.total) : 'Цену уточняйте'
    big.textContent = txt; big.classList.toggle('ask', !c.known); $('total2').textContent = txt
    $('rows').innerHTML = c.rows.map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + (x[1] == null ? 'уточняйте' : rub(x[1])) + '</dd></div>' }).join('')
    $('cond').textContent = c.known ? T.cond : T.condAsk
    document.querySelectorAll('.step').forEach(function (s) { var count = st.cnt[s.dataset.a], buttons = s.querySelectorAll('button')
      s.querySelector('output').textContent = count
      buttons[0].disabled = count === 0
      buttons[1].disabled = count === 50 })
    var p = PIC[C.pic](st, c); $('svg').innerHTML = p.svg; $('tag').textContent = p.tag
  }
  function setQ(k, v, from) {
    var q = C.qty.filter(function (x) { return x.k === k })[0]
    v = quantity(q, v === '' ? st.q[k] : Number(v)); st.q[k] = v
    if (from !== 'r') document.querySelector('[data-q="' + k + '"]').value = Math.min(q.rmax, v)
    if (from !== 'n') document.querySelector('[data-qn="' + k + '"]').value = v
    draw()
  }
  document.querySelectorAll('[data-q]').forEach(function (i) { i.addEventListener('input', function () { setQ(i.dataset.q, i.value, 'r') }) })
  document.querySelectorAll('[data-qn]').forEach(function (i) {
    i.addEventListener('change', function () { setQ(i.dataset.qn, i.value) })
    i.addEventListener('input', function () { var q = C.qty.filter(function (x) { return x.k === i.dataset.qn })[0]; if (+i.value >= q.min) setQ(i.dataset.qn, i.value, 'n') })
  })
  document.querySelectorAll('input[name=var]').forEach(function (i) { i.addEventListener('change', function () { st.v = +i.value; draw() }) })
  document.querySelectorAll('input[name=shape]').forEach(function (i) { i.addEventListener('change', function () { st.shape = +i.value; draw() }) })
  document.querySelectorAll('input[name=sw]').forEach(function (i) { i.addEventListener('change', function () { st.sw = +i.value; draw() }) })
  if ($('sText')) $('sText').addEventListener('input', function () { st.text = this.value; draw() })
  document.querySelectorAll('.step').forEach(function (s) {
    var k = s.dataset.a, b = s.querySelectorAll('button')
    b[0].onclick = function () { st.cnt[k] = Math.max(0, st.cnt[k] - 1); draw() }
    b[1].onclick = function () { st.cnt[k] = Math.min(50, st.cnt[k] + 1); draw() }
  })

  // ---------------- нижние блоки: фото, прайс, контакты
  var m = ''
  if (C.catalog && C.catalog.length) {
    m += '<div class="panel"><h2>Каталог на заказ</h2><div class="catalog">' +
      C.catalog.map(function (item) {
        return '<article><h3>' + esc(item.title) + '</h3><p>' + esc(item.description) +
          '</p><a href="?type=' + encodeURIComponent(item.type) + '">Настроить проект</a></article>'
      }).join('') + '</div></div>'
  }
  if (C.featured) {
    m += '<div class="panel"><h2>Работа из фотогалереи</h2><div class="photo-pair">' +
      '<img src="' + esc(C.featured.src) + '" alt="' + esc(C.featured.alt) + '" width="720" height="1280" loading="lazy">' +
      '<div><p>' + esc(C.featured.caption) + '</p><a href="' + esc(C.featured.gallery) + '">Открыть галерею в 2ГИС ↗</a></div></div></div>'
  }
  if (C.photos && C.photos.length) m += '<div class="panel"><h2>' + esc(T.photosTitle) + '</h2><div class="ph">' + C.photos.map(function (p) { return '<img src="' + p + '" alt="' + esc(T.photosTitle) + ', «' + esc(C.name) + '»" loading="lazy" width="900" height="675">' }).join('') + '</div></div>'
  if (C.priceList && C.priceList.length) m += '<div class="panel"><h2>Цены</h2><dl class="plist">' + C.priceList.map(function (p) { return '<div><dt>' + esc(p.name) + '</dt><dd>' + (p.price ? (p.from ? 'от ' : '') + rub(p.price) : 'уточняйте') + '</dd></div>' }).join('') + '</dl><p class="src">' + esc(C.priceNote) + '</p></div>'
  m += '<div class="panel"><h2>Контакты</h2><div class="contacts"><span>Телефон: <b>' + esc(C.phone) + '</b></span>' + (C.address ? '<span>Адрес: <b>' + esc(C.address) + '</b></span>' : '') + '</div></div>'
  $('more').innerHTML = m

  // ---------------- заявка
  $('form').addEventListener('submit', function (e) {
    e.preventDefault()
    var name = $('name').value.trim(), d = $('phone').value.replace(/\D/g, '')
    $('fName').classList.toggle('bad', !name)
    var okP = /^(?:[78])?[1-9]\d{9}$/.test(d)
    $('name').setAttribute('aria-invalid', String(!name))
    $('phone').setAttribute('aria-invalid', String(!okP))
    $('fPhone').classList.toggle('bad', !okP)
    if (!name) return $('name').focus()
    if (!okP) return $('phone').focus()
    if (d.length === 10) d = '7' + d
    if (d[0] === '8') d = '7' + d.slice(1)
    var ph = '+' + d[0] + ' ' + d.slice(1, 4) + ' ' + d.slice(4, 7) + '-' + d.slice(7, 9) + '-' + d.slice(9, 11)
    var c = calc(), mm = document.querySelector('input[name=m]:checked').value
    $('owner').innerHTML = '<b>Демонстрационная заявка</b>\n' + esc(name) + ', ' + ph + '\nОтветить: ' + mm + '\n\n' +
      [C.category, C.shapes && C.shapes.items[st.shape].name, C.swatches && C.swatches.items[st.sw][0]]
        .filter(Boolean).concat(c.rows.map(function (x) { return x[0] }),
          chosenWorks().map(function (work) { return 'Из подборки: ' + work.title }),
          st.notes.trim() ? ['Учесть на замере: ' + st.notes.trim()] : []).map(esc).join('\n') + '\n<b>' + (c.known ? 'Итого: ' + (c.from ? 'от ' : '') + rub(c.total) : 'Цену уточнить') + '</b>'
    $('form').hidden = true
    $('done').classList.add('show')
    var h2 = $('done').querySelector('h2'); h2.setAttribute('tabindex', '-1'); h2.focus()
  })
  $('download').onclick = function () {
    var url = URL.createObjectURL(new Blob([$('owner').innerText], {type:'text/plain;charset=utf-8'}))
    var link = document.createElement('a')
    link.href = url; link.download = 'mebel-proekt.txt'; link.click()
    setTimeout(function () { URL.revokeObjectURL(url) }, 1000)
  }
  $('again').onclick = function () { $('done').classList.remove('show'); $('form').hidden = false; $('name').focus() }

  draw()
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { $('mbar').classList.toggle('off', e[0].isIntersecting) }, { threshold: .15 }).observe($('sum'))
})()
