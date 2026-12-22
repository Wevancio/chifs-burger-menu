const $ = (id) => document.getElementById(id)
const pedido = [], barra = document.querySelector('.barra')

/* ---------- Inicio: la hamburguesa que se abre al bajar ---------- */
const estrella = BURGERS.find((b) => b.id === 'clasica'), hero = $('inicio'), escena = hero.querySelector('.escena')
const N = estrella.capas.length, arribaAbajo = [...estrella.capas].reverse()
const torre = new Torre($('torre'), estrella.capas, { base: 300, entrada: true })

const nombrar = (el, deArriba) => { el.innerHTML = deArriba.map((id) => `<p><i></i><span>${ING[id].n}</span></p>`).join('') }
nombrar($('rotulos'), arribaAbajo)
$('ficha').innerHTML = arribaAbajo.map((id) => `<div><h3>${ING[id].n}</h3><p>${ING[id].d}</p></div>`).join('')
$('finalTexto').textContent = `${estrella.n}, ${pesos(estrella.p)}`
$('finalAgregar').onclick = () => sumar({ id: estrella.id, n: estrella.n, p: estrella.p, sin: [], extras: [], cant: 1 })
const fichas = [...$('ficha').children]

// El Jefe: la hamburguesa cerrada lleva penacho y lentes. Al abrirse se los quita.
const jefe = $('penacho'), tapa = torre.capas.at(-1).el
jefe.innerHTML = penacho(arribaAbajo.map((id) => HILO[id][1]))
tapa.insertAdjacentHTML('beforeend', '<svg class="lentes" viewBox="0 0 200 74" aria-hidden="true"><path d="M4 8H196V22L188 26C186 54 172 68 146 68C122 68 110 52 107 32C104 27 96 27 93 32C90 52 78 68 54 68C28 68 14 54 12 26L4 22Z" fill="#1c1512" stroke="#f3dfb6" stroke-width="5" stroke-linejoin="round"/><path d="M30 24L50 24L34 50ZM126 24L146 24L130 50Z" fill="#f3dfb6"/></svg>')
let vestido = false
setTimeout(() => { vestido = true }, QUIETO.matches ? 0 : 1350)

// Cada nombre con su línea va pegado a su capa. En pantallas anchas se alternan los lados.
function rotular(el, torre, x, y, medio, ancha) {
  torre.capas.filter((c) => !c.fuera).forEach((c) => {
    const k = torre.ids.length - 1 - c.i, izq = ancha && k % 2, p = el.children[k]
    p.className = izq ? 'izq' : ''
    p.style.opacity = lim(c.a)
    p.style.transform = `translate(${x + (izq ? -medio : medio)}px,${y + c.sy}px)`
  })
}

// Las mismas plumas marcan el avance del recorrido. Tocar una lleva a ese ingrediente.
$('mini').innerHTML = arribaAbajo.map((id, k) => `<button type="button" aria-label="${ING[id].n}" style="--r:${(k - (N - 1) / 2) * 7}deg"><svg viewBox="-830 -160 640 320" aria-hidden="true"><g transform="rotate(-90)">${pluma(HILO[id][1])}</g></svg></button>`).join('')
const minis = [...$('mini').children]
minis.forEach((el, k) => { el.onclick = () => scrollTo({ top: hero.offsetTop + (PASEO + (k + .5) / N * (CIERRA - PASEO)) * (hero.offsetHeight - H) }) })

// Piezas sueltas a distintas profundidades. y: pantalla en la que aparecen; z: qué tan cerca están de la cámara.
const PIEZAS = [['p-tomate', 8, .8, .5], ['p-jalapeno', 90, 1, .7], ['p-pepinillo', 84, .28, .35], ['p-jalapeno', 12, 2, .4], ['p-tomate', 96, 2.7, 1.25], ['p-pepinillo', 3, 3.3, 1], ['p-jalapeno', 88, 4, .5], ['p-tomate', 6, 5, .7], ['p-pepinillo', 95, 5.4, .8]]
$('piezas').innerHTML = PIEZAS.map(([f, x, , z]) => `<img src="img/${f}.webp" alt="" style="left:${x}%;width:${z * 13}vmax;max-width:${z * 190}px;filter:blur(${Math.abs(z - .6) * 9}px)">`).join('')
const piezas = [...$('piezas').children]

// Partes del recorrido (0 a 1): se abre, se ven los nombres, pasa cada ingrediente, se cierra.
const ABRE = .13, PASEO = .25, CIERRA = .84, FIN = .9
let W, H, paseoAntes = -2

function medir() {
  W = escena.clientWidth; H = escena.clientHeight
  const ancha = W >= 900
  torre.ancha = ancha
  // El Jefe se para sobre el nombre y su penacho llega hasta la barra.
  const letrero = $('cartel').offsetTop, { alto } = acomodo(estrella.capas, .74).cerrada
  torre.Sc = Math.min(W * .74, (letrero - 58) / (.83 + alto * .42), 620)
  torre.Yc = letrero + torre.Sc * alto * .08 - torre.Sc * alto / 2 - H / 2
  torre.So = Math.min(ancha ? W * .3 : W * .52, (H - (ancha ? 130 : 150)) / acomodo(estrella.capas, .74).abierta.alto)
  torre.Sp = ancha ? Math.min(W * .4, H * .72) : Math.min(W * .84, H * .46)
  torre.tamano(Math.round(Math.max(torre.Sc, torre.Sp)))
}

function pasoHero(dt, t) {
  const p = lim(-hero.getBoundingClientRect().top / (hero.offsetHeight - H))
  const { ancha, Sc, So, Sp } = torre
  const paseo = p >= PASEO && p < CIERRA, nombres = p >= ABRE * .85 && p < PASEO, f = lim((p - PASEO) / (CIERRA - PASEO)) * N - .5
  const o = p < PASEO ? lim(p / ABRE) : p < CIERRA ? 1 : 0

  torre.abre = o
  torre.aire = paseo ? 1.12 : .74
  torre.foco = paseo ? N - 1 - lim(f, 0, N - 1) : null
  const m = torre.meta
  if (paseo) { m.S = Sp; m.x = ancha ? W * .18 : 0; m.y = ancha ? 0 : -H * .13 }
  else { m.S = mez(Sc, So, suave(lim(o * 1.8))); m.x = ancha ? 0 : -W * .2 * suave(o); m.y = mez(torre.Yc, H * .025, o) }
  torre.paso(dt, t)

  // El nombre se va hacia abajo cuando la hamburguesa se abre.
  const e = o ? suave(lim(p / (ABRE * .8))) : 0, sale = paseo || o ? Math.max(e, paseo ? 1 : 0) : 0
  $('cartel').style.translate = `0 ${sale * H * .6}px`
  const puesto = vestido && !paseo && p < (p > .5 ? 2 : .02) && o < .1
  jefe.classList.toggle('cerrado', !puesto); tapa.classList.toggle('puestos', puesto)
  const { cam } = torre
  jefe.style.transform = `translate(${W / 2 + cam.x}px,${H / 2 + cam.y}px) scale(${cam.S / 1000})`
  $('pieInicio').classList.toggle('va', p > .025); $('pieInicio').inert = p > .025
  $('pieFinal').classList.toggle('va', p < FIN); $('pieFinal').inert = p < FIN

  $('rotulos').classList.toggle('va', !nombres)
  if (nombres) rotular($('rotulos'), torre, W / 2 + m.x, H / 2, So * .53, ancha)
  barra.classList.toggle('portada', p < ABRE * .6)

  // Texto y color de la escena según el ingrediente.
  const cual = paseo ? lim(Math.round(f), 0, N - 1) : -1
  if (cual !== paseoAntes) {
    fichas.forEach((el, i) => el.classList.toggle('on', i === cual))
    minis.forEach((el, i) => el.setAttribute('aria-current', i === cual))
    $('mini').classList.toggle('va', cual < 0); $('mini').inert = cual < 0
    const fondo = ING[arribaAbajo[Math.max(0, cual)]].fondo
    escena.style.backgroundColor = fondo; escena.style.color = tinta(fondo); barra.style.setProperty('--t', tinta(fondo))
    escena.style.setProperty('--c', fondo)
    // De fondo, la figura de ese ingrediente en grande.
    if (cual >= 0) $('telar').style.backgroundImage = tela(12, figura(HILO[arribaAbajo[cual]][0], tinta(fondo)))
    $('telar').classList.toggle('va', cual < 0)
    paseoAntes = cual
  }

  $('telar').style.transform = `translateX(${-p * 60}%)`

  piezas.forEach((el, i) => {
    const [, , y, z] = PIEZAS[i]
    const py = (y - p * 5.6 * (.75 + z * .45)) * H
    el.style.transform = `translate(-50%,${py + (QUIETO.matches ? 0 : Math.sin(t * .7 + i) * 10)}px) rotate(${i * 50 + p * 260 * (i % 2 ? 1 : -1)}deg)`
  })
}

/* ---------- Menú: cada hamburguesa se arma con sus propias capas ---------- */
const mas = (dato, i, x) => `<button class="mas" type="button" data-${dato}="${i}" data-id="${x.id}" data-nombre="${x.n}" aria-label="Agregar ${x.n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`
const lleva = (b) => unicos([...b.capas].reverse()).filter((c) => !ING[c].fijo).map((c, k) => k ? minus(ING[c].n) : ING[c].n).join(', ')
$('lista').innerHTML = BURGERS.map((b, i) => `<li class="tarjeta${GRANDES.includes(b.id) ? ' grande' : ''}${b.id === GRANDES[1] ? ' derecha' : ''}" style="--c:${b.color};--t:${tinta(b.color)}">
  <div class="plato"><svg class="penacho" aria-hidden="true">${suPenacho(b.capas)}</svg><span></span></div>
  <div class="datos"><h3><button type="button" data-i="${i}">${b.n}</button></h3><p>${b.d}</p><p class="lleva">${lleva(b)}.</p><b>${pesos(b.p)}</b>${mas('suma', i, b)}</div></li>`).join('')
const conFoto = (o, i) => `<li class="tarjeta"><div class="plato"><img src="img/${o.img}.webp" alt="" loading="lazy"></div><div class="datos"><h3>${o.n}</h3><p>${o.d}</p><b>${pesos(o.p)}</b>${mas('otro', i, o)}</div></li>`
const sinFoto = (o, i) => `<li><div><h3>${o.n}</h3><p>${o.d}</p></div><b>${pesos(o.p)}</b>${mas('otro', i, o)}</li>`
$('conFoto').innerHTML = OTROS.map((o, i) => o.img ? conFoto(o, i) : '').join('')
$('sinFoto').innerHTML = OTROS.map((o, i) => o.img ? '' : sinFoto(o, i)).join('')

const platos = [...document.querySelectorAll('#lista .plato')].map((el, i) => {
  const s = { el, t: new Torre(el.querySelector('span'), BURGERS[i].capas, { base: 200 }), plumas: el.querySelector('.penacho'), visible: false, encima: false }, li = el.parentElement
  s.t.asentar(.62)
  li.onpointerenter = (e) => { s.encima = e.pointerType === 'mouse' }
  li.onpointerleave = () => { s.encima = false }
  // Con teclado, la hamburguesa se entreabre al llegar a su botón.
  li.addEventListener('focusin', (e) => { s.encima = e.target.matches(':focus-visible') })
  li.addEventListener('focusout', () => { s.encima = false })
  return s
})
const mirar = new IntersectionObserver((es) => es.forEach((e) => { platos.find((s) => s.el === e.target).visible = e.isIntersecting }), { rootMargin: '80px' })
platos.forEach((s) => mirar.observe(s.el))
const tactil = matchMedia('(hover: none)')

function pasoPlato(s, dt, t) {
  const { clientWidth: w, clientHeight: h } = s.el, S = Math.min(w * .7, (h - 20) / 1.45)
  let asoma = s.encima
  // En el celular no hay cursor: se entreabre la que va pasando por el centro.
  if (tactil.matches && !QUIETO.matches) { const r = s.el.getBoundingClientRect(); asoma = Math.abs(r.top + r.height / 2 - innerHeight * .45) < r.height * .42 }
  s.t.tamano(Math.round(S)); s.t.abre = asoma ? .34 : 0; s.t.aire = .62
  // El pan de abajo se queda fijo; lo demás se levanta.
  const { cerrada, abierta } = acomodo(s.t.ids, .62), g = ING[s.t.ids[0]]
  s.t.meta.S = S
  s.t.meta.y = h * .5 - 14 - (g.w * g.r * g.c * S) / 2 + mez(cerrada.y[0], abierta.y[0], s.t.apertura(0)) * S
  s.t.paso(dt, t)
  // El penacho va pegado a la tapa y se enciende cuando la hamburguesa se entreabre.
  s.plumas.classList.toggle('viva', asoma)
  s.plumas.style.transform = `translate(${w / 2}px,${h / 2 + (s.t.capas.at(-1).sy || 0) + cerrada.y.at(-1) * S}px) scale(${S / 1000})`
}

/* ---------- Vista de una hamburguesa: abrirla, quitarle y ponerle ---------- */
const vista = $('vista'), tablero = $('tablero')
let v = null, vt = null

// La ficha del menú y la vista comparten nombre: el navegador convierte una en la otra.
const CRECE = !!document.startViewTransition && !QUIETO.matches
document.documentElement.classList.toggle('crece', CRECE)
function animar(cambio, luego = () => {}) {
  if (!CRECE) { cambio(); return luego() }
  const t = document.startViewTransition(cambio)
  t.ready.catch(() => {})
  t.finished.then(luego)
}
let origen = null
function abrirVista(i) {
  origen = $('lista').children[i]
  origen.style.viewTransitionName = 'ficha'
  animar(() => { origen.style.viewTransitionName = ''; tablero.style.viewTransitionName = 'ficha'; montarVista(BURGERS[i]) })
}
function cerrarVista(y) {
  if (!vista.open) return
  animar(() => {
    tablero.style.viewTransitionName = ''; origen.style.viewTransitionName = 'ficha'
    vista.close(); y?.()
  }, () => { origen.style.viewTransitionName = '' })
}

function montarVista(b) {
  vista.style.setProperty('--c', b.color); vista.style.setProperty('--t', tinta(b.color))
  v = { b, sin: [], extras: [], cant: 1, abre: 0 }
  $('vTorre').innerHTML = ''
  vista.showModal()
  vt = new Torre($('vTorre'), b.capas, { base: 300, boton: elegir })
  vt.asentar(.6)
  $('vNombre').textContent = b.n; $('vDesc').textContent = b.d
  vista.querySelector('.panel').scrollTop = 0
  girar(0)
  nombrar($('vNombres'), [...vt.ids].reverse())
  pintarVista()
  setTimeout(() => { if (v?.b === b && !v.tocada) girar(1) }, QUIETO.matches ? 0 : 600)
}
const girar = (o) => { v.abre = o; $('abrir').textContent = o > .5 ? 'Ciérrala' : 'Ábrela'; if (o < .5) elegir(null) }

function elegir(id) {
  if (id && v.abre < .5) girar(1)
  vt.elegida = vt.elegida === id ? null : id
  const g = vt.elegida && ING[vt.elegida]
  $('etiqueta').hidden = !g; $('abrir').hidden = !!g
  if (g) { $('etiquetaN').textContent = g.n; $('etiquetaQ').hidden = !!g.fijo }
}

function pintarVista() {
  const { b, sin, extras } = v, ficha = (id, on, extra) => `<button type="button" aria-pressed="${on}" data-ing="${id}">${ING[id].n}${extra ? ` <b>+${pesos(EXTRAS[id])}</b>` : ''}</button>`
  const foco = document.activeElement?.dataset?.ing, donde = document.activeElement?.parentElement?.id
  $('vLleva').innerHTML = unicos([...b.capas].reverse()).filter((c) => !ING[c].fijo).map((c) => ficha(c, !sin.includes(c))).join('')
  $('vExtras').innerHTML = Object.keys(EXTRAS).map((c) => ficha(c, extras.includes(c), 1)).join('')
  if (foco && donde) $(donde).querySelector(`[data-ing="${foco}"]`)?.focus()
  $('vPenacho').innerHTML = suPenacho(conExtras(b.capas, sin, extras))
  $('cant').textContent = v.cant
  $('vAgregar').textContent = `Agregar ${pesos((b.p + extras.reduce((s, e) => s + EXTRAS[e], 0)) * v.cant)}`
}
function cambiar(lista, id) {
  const k = v[lista].indexOf(id)
  k < 0 ? v[lista].push(id) : v[lista].splice(k, 1)
  if (vt.elegida) elegir(null)
  vt.poner(conExtras(v.b.capas, v.sin, v.extras))
  nombrar($('vNombres'), [...vt.ids].reverse())
  if (v.abre < .5) girar(1)
  v.tocada = true
  pintarVista()
}
$('vLleva').onclick = (e) => { const id = e.target.closest('button')?.dataset.ing; if (id) cambiar('sin', id) }
$('vExtras').onclick = (e) => { const id = e.target.closest('button')?.dataset.ing; if (id) cambiar('extras', id) }
$('etiquetaQ').onclick = () => { const id = vt.elegida; v.extras.includes(id) ? cambiar('extras', id) : cambiar('sin', id) }
$('abrir').onclick = () => { v.tocada = true; girar(v.abre > .5 ? 0 : 1) }
$('menos').onclick = () => { v.cant = Math.max(1, v.cant - 1); pintarVista() }
$('mas').onclick = () => { v.cant = Math.min(20, v.cant + 1); pintarVista() }
$('vAgregar').onclick = () => {
  const { b, sin, extras, cant } = v
  $('vAgregar').disabled = true
  const listo = () => { $('vAgregar').disabled = false; cerrarVista(() => sumar({ id: b.id, n: b.n, p: b.p, sin, extras, cant })) }
  if (v.abre < .5 || QUIETO.matches) return listo()
  // Se cierra de golpe antes de irse al pedido.
  girar(0); setTimeout(listo, 600)
}

// Arrastrar hacia arriba la abre y hacia abajo la cierra.
let jala = null, solto = 0
tablero.addEventListener('click', (e) => { if (performance.now() - solto < 60) e.stopPropagation() }, true)
tablero.onpointerdown = (e) => { jala = { y: e.clientY, o: v.abre, movio: false } }
addEventListener('pointermove', (e) => {
  if (!jala || !v) return
  const dy = jala.y - e.clientY
  if (Math.abs(dy) > 8) { jala.movio = v.tocada = true; v.abre = lim(jala.o + dy / (tablero.clientHeight * .5)) }
})
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => {
  if (jala?.movio && v) { girar(v.abre > .45 ? 1 : 0); solto = performance.now() }
  jala = null
})

function pasoVista(dt, t) {
  const w = tablero.clientWidth, h = tablero.clientHeight, libre = h - 84, ancha = w >= 700
  const { cerrada, abierta } = acomodo(vt.ids, .6)
  const Sc = Math.min(w * .72, libre / cerrada.alto * .8, 430), So = Math.min(w * (ancha ? .36 : .46), libre / abierta.alto, 430)
  vt.tamano(Math.round(Math.max(Sc, So)))
  // En el celular se hace a un lado para que quepan los nombres.
  vt.meta.x = ancha ? 0 : -w * .24 * suave(v.abre)
  vt.aire = .6; vt.abre = v.abre; vt.meta.S = mez(Sc, So, v.abre); vt.meta.y = -24
  vt.paso(dt, t)
  $('vNombres').classList.toggle('va', v.abre < .6)
  rotular($('vNombres'), vt, w / 2 + vt.cam.x, h / 2, So * .53, ancha)
}
vista.addEventListener('cancel', (e) => { e.preventDefault(); cerrarVista() })
vista.addEventListener('close', () => { v = vt = null })

/* ---------- Pedido ---------- */
function sumar(x) { agregar(pedido, x); pintarPedido(); $('avisa').textContent = `Listo, jefe: ${x.n} en tu pedido. Total: ${pesos(total(pedido))}`; $('resumen').animate?.([{ scale: 1 }, { scale: 1.05 }, { scale: 1 }], { duration: QUIETO.matches ? 0 : 260, easing: 'ease-out' }) }
const susPlumas = (x) => { const b = BURGERS.find((b) => b.id === x.id); return b ? suPenacho(conExtras(b.capas, x.sin, x.extras)) : penacho(['#e9a04a']) }
// El penacho del pedido crece una pluma por platillo, hasta nueve.
$('corona').innerHTML = penacho(Array(9).fill('#b8171e'), 0)
const plumas = [...$('corona').children]
function pintarPedido() {
  const n = pedido.reduce((s, x) => s + x.cant, 0), k = Math.min(n, 9)
  plumas.forEach((el, i) => { el.classList.toggle('on', i < k); el.style.setProperty('--r', `${(i - (k - 1) / 2) * Math.min(20, 150 / k)}deg`) })
  $('resumen').hidden = !n
  medir()
  $('resumenTexto').textContent = `Ver pedido (${n})`
  $('resumenTotal').textContent = $('suma').textContent = pesos(total(pedido))
  $('lineas').innerHTML = pedido.map((x, i) => `<li><svg class="penacho fijo" viewBox="-800 -850 1600 820" aria-hidden="true">${susPlumas(x)}</svg><div><h3>${x.n}</h3>${detalle(x) ? `<p>${detalle(x)}</p>` : ''}</div><div class="cuenta"><button type="button" data-l="${i}" data-d="-1" aria-label="Quitar una ${x.n}">−</button><span>${x.cant}</span><button type="button" data-l="${i}" data-d="1" aria-label="Agregar otra ${x.n}">+</button></div><b>${pesos(precio(x) * x.cant)}</b></li>`).join('')
  document.querySelectorAll('.mas').forEach((el) => {
    const k = pedido.reduce((s, x) => s + (x.id === el.dataset.id ? x.cant : 0), 0)
    if (k) el.dataset.n = k; else delete el.dataset.n
    el.setAttribute('aria-label', `Agregar ${el.dataset.nombre}${k ? `, llevas ${k}` : ''}`)
  })
  $('enviar').href = 'https://wa.me/?text=' + encodeURIComponent(mensaje(pedido))
  if (!n && $('pedido').open) $('pedido').close()
}
$('lineas').onclick = (e) => {
  const { l, d } = e.target.dataset
  if (!l) return
  pedido[l].cant += +d
  if (!pedido[l].cant) pedido.splice(l, 1)
  pintarPedido()
  document.querySelector(`#lineas [data-l="${l}"][data-d="${d}"]`)?.focus()
}
$('resumen').onclick = () => $('pedido').showModal()

document.addEventListener('click', (e) => {
  const b = e.target.closest('button'), d = b?.dataset ?? {}
  if (d.i) abrirVista(+d.i)
  if (d.suma) { const x = BURGERS[d.suma]; sumar({ id: x.id, n: x.n, p: x.p, sin: [], extras: [], cant: 1 }) }
  if (d.otro) { const x = OTROS[d.otro]; sumar({ id: x.id, n: x.n, p: x.p, cant: 1 }) }
  if ('cerrar' in d) b.closest('dialog') === vista ? cerrarVista() : $('pedido').close()
  if (e.target.matches('dialog.pedido')) e.target.close()
})

/* ---------- Un solo reloj para todo ---------- */
medir()
addEventListener('resize', medir)
document.fonts.ready.then(medir)
let antes = performance.now()
function cuadro(ahora) {
  // Pasos cortos: con cuadros lentos el resorte no se dispara.
  const dt = Math.min(.05, (ahora - antes) / 1000), t = ahora / 1000
  antes = ahora
  for (let r = dt; r > 0; r -= 1 / 60) {
    const h = Math.min(r, 1 / 60)
    if (vt) pasoVista(h, t)
    else {
      if (scrollY < hero.offsetTop + hero.offsetHeight) pasoHero(h, t)
      platos.forEach((s) => s.visible && pasoPlato(s, h, t))
    }
  }
  barra.classList.toggle('solida', hero.getBoundingClientRect().bottom < 66)
  if (barra.classList.contains('solida')) barra.classList.remove('portada')
  requestAnimationFrame(cuadro)
}
requestAnimationFrame(cuadro)
