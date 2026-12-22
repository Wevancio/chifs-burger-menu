const $ = (id) => document.getElementById(id)
const pedido = [], barra = document.querySelector('.barra')

/* ---------- Inicio: la hamburguesa que se abre al bajar ---------- */
const estrella = BURGERS[0], hero = $('inicio'), escena = hero.querySelector('.escena')
const N = estrella.capas.length, arribaAbajo = [...estrella.capas].reverse()
const torre = new Torre($('torre'), estrella.capas, { base: 300, entrada: true })

const nombrar = (el, deArriba) => { el.innerHTML = deArriba.map((id) => `<p><i></i><span>${ING[id].n}</span></p>`).join('') }
nombrar($('rotulos'), arribaAbajo)
$('ficha').innerHTML = arribaAbajo.map((id) => `<div><h3>${ING[id].n}</h3><p>${ING[id].d}</p></div>`).join('')
$('finalTexto').textContent = `${estrella.n}, ${pesos(estrella.p)}`
$('finalAgregar').onclick = () => sumar({ id: estrella.id, n: estrella.n, p: estrella.p, sin: [], extras: [], cant: 1 })
const fichas = [...$('ficha').children]

// Cada nombre con su línea va pegado a su capa. En pantallas anchas se alternan los lados.
function rotular(el, torre, x, y, medio, ancha) {
  torre.capas.filter((c) => !c.fuera).forEach((c) => {
    const k = torre.ids.length - 1 - c.i, izq = ancha && k % 2, p = el.children[k]
    p.className = izq ? 'izq' : ''
    p.style.opacity = lim(c.a)
    p.style.transform = `translate(${x + (izq ? -medio : medio)}px,${y + c.sy}px)`
  })
}

// Hamburguesita que marca el avance del recorrido: color y alto de cada capa. Tocar una lleva a ese ingrediente.
const MINI = { 'pan-arriba': ['#eaa860', 13], cebolla: ['#cf8bbd', 4], tomate: ['#ff7a5c', 6], lechuga: ['#93c44e', 5], queso: ['#ffc44d', 4], carne: ['#a9674a', 10], 'pan-abajo': ['#eaa860', 9] }
$('mini').innerHTML = arribaAbajo.map((id) => `<button type="button" aria-label="${ING[id].n}" style="--c:${MINI[id][0]};--h:${MINI[id][1]}px"></button>`).join('')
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
  torre.Sc = Math.min(W * .76, H * .4, 470)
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
  else { m.S = mez(Sc, So, suave(lim(o * 1.8))); m.x = ancha ? 0 : -W * .2 * suave(o); m.y = mez(-H * .035, H * .025, o) }
  torre.paso(dt, t)

  // El cartel lo empujan la tapa y la base.
  const e = o ? suave(lim(p / (ABRE * .8))) : 0, sale = paseo || o ? Math.max(e, paseo ? 1 : 0) : 0
  $('cartel1').style.translate = `0 ${-sale * H * .75}px`
  $('cartel2').style.translate = `0 ${sale * H * .75}px`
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
    escena.style.backgroundColor = cual < 0 ? '' : ING[arribaAbajo[cual]].fondo
    paseoAntes = cual
  }

  piezas.forEach((el, i) => {
    const [, , y, z] = PIEZAS[i]
    const py = (y - p * 5.6 * (.75 + z * .45)) * H
    el.style.transform = `translate(-50%,${py + (QUIETO.matches ? 0 : Math.sin(t * .7 + i) * 10)}px) rotate(${i * 50 + p * 260 * (i % 2 ? 1 : -1)}deg)`
  })
}

/* ---------- Menú: cada hamburguesa se arma con sus propias capas ---------- */
$('lista').innerHTML = BURGERS.map((b, i) => `<li>
  <button class="plato" type="button" data-i="${i}" tabindex="-1" aria-hidden="true"><span></span></button>
  <div class="datos"><h3>${b.n}</h3><p>${b.d} ${unicos([...b.capas].reverse()).filter((c) => !ING[c].fijo).map((c, k) => k ? minus(ING[c].n) : ING[c].n).join(', ')}.</p>
  <div class="compra"><b>${pesos(b.p)}</b><button class="liga" type="button" data-i="${i}" aria-label="Ábrela: ${b.n}, ver qué lleva">Ábrela</button><button class="boton chico" type="button" data-suma="${i}" aria-label="Agregar ${b.n}">Agregar</button></div></div></li>`).join('')
$('otros').innerHTML = OTROS.map((o, i) => `<li${o.img ? `><img src="img/${o.img}.webp" alt="" loading="lazy">` : ' class="sinfoto">'}<div><h3>${o.n}</h3><p>${o.d}</p></div><b>${pesos(o.p)}</b><button class="boton chico" type="button" data-otro="${i}" aria-label="Agregar ${o.n}">Agregar</button></li>`).join('')

const platos = [...document.querySelectorAll('.plato')].map((el, i) => {
  const s = { el, t: new Torre(el.firstElementChild, BURGERS[i].capas, { base: 200 }), visible: false, encima: false }
  s.t.capas.forEach((c) => { c.a = 1; c.y = acomodo(BURGERS[i].capas, .8).cerrada.y[c.i]; c.ap = ING[c.id].c })
  el.onpointerenter = (e) => { s.encima = e.pointerType === 'mouse' }
  el.onpointerleave = () => { s.encima = false }
  // Con teclado, la hamburguesa se entreabre al llegar a su botón.
  const li = el.parentElement
  li.addEventListener('focusin', (e) => { s.encima = e.target.matches(':focus-visible') })
  li.addEventListener('focusout', () => { s.encima = false })
  return s
})
const mirar = new IntersectionObserver((es) => es.forEach((e) => { platos.find((s) => s.el === e.target).visible = e.isIntersecting }), { rootMargin: '80px' })
platos.forEach((s) => mirar.observe(s.el))
const tactil = matchMedia('(hover: none)')

function pasoPlato(s, dt, t) {
  const { clientWidth: w, clientHeight: h } = s.el.firstElementChild, S = Math.min(w * .74, h * .72)
  let asoma = s.encima
  // En el celular no hay cursor: se entreabre la que va pasando por el centro.
  if (tactil.matches && !QUIETO.matches) { const r = s.el.getBoundingClientRect(); asoma = Math.abs(r.top + r.height / 2 - innerHeight * .45) < r.height * .42 }
  s.t.tamano(Math.round(S)); s.t.abre = asoma ? .34 : 0; s.t.aire = .62
  // El pan de abajo se queda fijo en la repisa; lo demás se levanta.
  const { cerrada, abierta } = acomodo(s.t.ids, .62), g = ING[s.t.ids[0]]
  s.t.meta.S = S
  s.t.meta.y = h / 2 + 4 - (g.w * g.r * g.c * S) / 2 + mez(cerrada.y[0], abierta.y[0], s.t.apertura(0)) * S
  s.t.paso(dt, t)
}

/* ---------- Vista de una hamburguesa: abrirla, quitarle y ponerle ---------- */
const vista = $('vista'), tablero = $('tablero')
let v = null, vt = null

function abrirVista(i) {
  const b = BURGERS[i]
  v = { b, sin: [], extras: [], cant: 1, abre: 0 }
  $('vTorre').innerHTML = ''
  vista.showModal()
  vt = new Torre($('vTorre'), b.capas, { base: 300, entrada: true, boton: elegir })
  $('vNombre').textContent = b.n; $('vDesc').textContent = b.d
  vista.querySelector('.panel').scrollTop = 0
  girar(0)
  nombrar($('vNombres'), [...vt.ids].reverse())
  pintarVista()
  setTimeout(() => { if (v?.b === b && !v.tocada) girar(1) }, QUIETO.matches ? 0 : 1350)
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
  const listo = () => { $('vAgregar').disabled = false; vista.close(); sumar({ id: b.id, n: b.n, p: b.p, sin, extras, cant }) }
  if (v.abre < .5 || QUIETO.matches) return listo()
  // Se cierra de golpe antes de irse al pedido.
  girar(0); setTimeout(listo, 750)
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
  const w = tablero.clientWidth, h = tablero.clientHeight, libre = h - 84
  const { cerrada, abierta } = acomodo(vt.ids, .6)
  const Sc = Math.min(w * .72, libre / cerrada.alto * .8, 430), So = Math.min(w * .66, libre / abierta.alto, 430)
  vt.tamano(Math.round(Math.max(Sc, So)))
  // En el celular se hace a un lado para que quepan los nombres.
  const ancha = w >= 700
  vt.meta.x = ancha ? 0 : -w * .2 * suave(v.abre)
  vt.aire = .6; vt.abre = v.abre; vt.meta.S = mez(Sc, So, v.abre); vt.meta.y = -24
  vt.paso(dt, t)
  $('vNombres').classList.toggle('va', v.abre < .6)
  rotular($('vNombres'), vt, w / 2 + vt.cam.x, h / 2, So * .53, ancha)
}
vista.addEventListener('close', () => { v = vt = null })

/* ---------- Pedido ---------- */
function sumar(x) { agregar(pedido, x); pintarPedido(); $('avisa').textContent = `${x.n} en tu pedido. Total: ${pesos(total(pedido))}`; $('resumen').animate?.([{ scale: 1 }, { scale: 1.05 }, { scale: 1 }], { duration: QUIETO.matches ? 0 : 260, easing: 'ease-out' }) }
function pintarPedido() {
  const n = pedido.reduce((s, x) => s + x.cant, 0)
  $('resumen').hidden = !n
  $('resumenTexto').textContent = `Ver pedido (${n})`
  $('resumenTotal').textContent = $('suma').textContent = pesos(total(pedido))
  $('lineas').innerHTML = pedido.map((x, i) => `<li><div><h3>${x.n}</h3>${detalle(x) ? `<p>${detalle(x)}</p>` : ''}</div><div class="cuenta"><button type="button" data-l="${i}" data-d="-1" aria-label="Quitar una ${x.n}">−</button><span>${x.cant}</span><button type="button" data-l="${i}" data-d="1" aria-label="Agregar otra ${x.n}">+</button></div><b>${pesos(precio(x) * x.cant)}</b></li>`).join('')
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
  if ('cerrar' in d) b.closest('dialog').close()
  if (e.target.matches('dialog.pedido')) e.target.close()
})

/* ---------- Un solo reloj para todo ---------- */
medir()
addEventListener('resize', medir)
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
  barra.classList.toggle('papelito', hero.getBoundingClientRect().bottom < 90)
  requestAnimationFrame(cuadro)
}
requestAnimationFrame(cuadro)
