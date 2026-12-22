// Torre: apila capas de ING y las mueve con resortes. La usan el inicio, las tarjetas y la vista de cada hamburguesa.
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)')
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const mez = (a, b, t) => a + (b - a) * t
const suave = (t) => t * t * (3 - 2 * t)
const raton = { x: 0, y: 0 }
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { raton.x = e.clientX / innerWidth - .5; raton.y = e.clientY / innerHeight - .5 } }, { passive: true })

// Un paso de resorte. o[k] es la posición y o['v' + k] la velocidad.
function resorte(o, k, meta, dt, fuerza, freno) {
  if (QUIETO.matches) { o[k] = meta; o['v' + k] = 0; return }
  o['v' + k] += ((meta - o[k]) * fuerza - o['v' + k] * freno) * dt
  o[k] += o['v' + k] * dt
}

class Torre {
  // base: ancho en px al que se pintan las fotos; conviene el más grande que se vaya a ver.
  constructor(el, ids, { base, boton, entrada } = {}) {
    Object.assign(this, { el, base, boton, capas: [], abre: 0, aire: .8, foco: null, camara: null, sq: 0, vsq: 0, abierta: false, pisa: 0 })
    this.meta = { S: base, x: 0, y: 0 }
    el.classList.add('torre')
    this.poner(ids, entrada)
  }

  // Cambia las capas: las que ya estaban se quedan, las que sobran salen volando y las nuevas caen.
  poner(ids, entrada) {
    const vivas = this.capas.filter((c) => !c.fuera), usadas = new Set()
    const nuevas = ids.map((id, i) => {
      const c = vivas.find((c) => c.id === id && !usadas.has(c)) || this.crear(id, entrada ? 2.6 + i * .25 : 1.6, entrada ? .25 + i * .085 : 0)
      usadas.add(c)
      return c
    })
    vivas.filter((c) => !usadas.has(c)).forEach((c, i) => { c.fuera = i % 2 ? -1 : 1; c.el.inert = true })
    this.ids = ids
    this.capas = [...nuevas, ...this.capas.filter((c) => c.fuera)]
    nuevas.forEach((c, i) => { c.i = i; c.el.style.zIndex = i + 1 })
  }

  crear(id, y, espera) {
    const g = ING[id], el = document.createElement(this.boton ? 'button' : 'div'), img = new Image()
    img.src = `img/${g.img || id}.webp`; img.alt = ''; img.draggable = false
    img.width = 1000; img.height = 1000 * g.r
    if (this.boton) { el.type = 'button'; el.setAttribute('aria-label', g.n); el.onclick = () => this.boton(id) }
    el.className = 'capa'; el.append(img); this.el.append(el)
    const c = { id, el, y, vy: 0, x: 0, vx: 0, rot: 0, vrot: 0, a: 0, va: 0, k: 1, vk: 1, ap: 1, vap: 0, espera: QUIETO.matches ? 0 : espera, fase: Math.random() * 6 }
    this.medir(c)
    return c
  }

  // Coloca las capas ya cerradas, sin caída.
  asentar(aire) {
    const { y } = acomodo(this.ids, aire).cerrada
    this.capas.forEach((c) => { c.a = 1; c.y = y[c.i]; c.ap = ING[c.id].c })
  }

  medir(c) { c.el.style.width = this.base * ING[c.id].w + 'px' }
  tamano(base) { if (base !== this.base) { this.base = base; this.capas.forEach((c) => this.medir(c)) } }

  // Se abre de arriba hacia abajo, con la tapa por delante.
  apertura(i) { const n = this.ids.length; return suave(lim(this.abre * 1.45 - .45 * (n - 1 - i) / (n - 1))) }

  paso(dt, t) {
    const n = this.ids.length, { cerrada, abierta } = acomodo(this.ids, this.aire)
    this.alto = mez(cerrada.alto, abierta.alto, this.abre)
    const m = this.meta, cam = this.camara ||= { ...m, vS: 0, vx: 0, vy: 0 }
    // La cámara sigue a la capa en foco; entre dos capas se queda un momento en cada una.
    let my = m.y
    if (this.foco !== null) {
      const f = lim(this.foco, 0, n - 1), i = Math.floor(f), s = suave(lim((f - i - .25) / .5))
      my += mez(abierta.y[i], abierta.y[Math.min(i + 1, n - 1)], s) * m.S
    }
    resorte(cam, 'S', m.S, dt, 90, 17); resorte(cam, 'x', m.x, dt, 90, 17); resorte(cam, 'y', my, dt, 90, 17)

    let error = 0
    for (const c of [...this.capas]) {
      if ((c.espera -= dt) > 0) { c.el.style.opacity = 0; error = 1; continue }
      if (c.fuera) {
        resorte(c, 'x', c.fuera * 2.2, dt, 26, 7); resorte(c, 'rot', c.fuera * 40, dt, 26, 7); resorte(c, 'a', 0, dt, 60, 14)
        if (c.a < .03) { c.el.remove(); this.capas.splice(this.capas.indexOf(c), 1); continue }
      } else {
        const o = this.apertura(c.i), meta = mez(cerrada.y[c.i], abierta.y[c.i], o)
        resorte(c, 'y', meta, dt, 150 + (c.i % 3) * 25, 19)
        resorte(c, 'ap', mez(ING[c.id].c, 1, o), dt, 170, 16)
        resorte(c, 'x', o * (c.i % 2 ? 1 : -1) * .012, dt, 90, 14)
        resorte(c, 'rot', o * (c.i % 2 ? 1.6 : -1.6), dt, 80, 12)
        const cerca = this.foco === null ? 1 : lim(1.35 - Math.abs(this.foco - c.i))
        const sel = this.elegida ? (this.elegida === c.id ? 1 : .32) : 1
        resorte(c, 'a', Math.min(sel, mez(this.foco === null || Math.abs(this.foco - c.i) < 1.5 ? .12 : .03, 1, cerca)), dt, 120, 22)
        resorte(c, 'k', this.elegida === c.id ? 1.07 : 1, dt, 200, 18)
        c.o = o; error = Math.max(error, Math.abs(c.y - cerrada.y[c.i]))
      }
      const vivo = QUIETO.matches ? 0 : c.o || 0, h = c.fuera ? 0 : c.i - (n - 1) / 2
      const y = c.y + Math.sin(t * 1.15 + c.fase) * .014 * vivo + raton.y * h * -.02 * vivo
      const x = c.x + raton.x * h * .035 * vivo
      const e = (cam.S / this.base) * c.k
      c.el.style.transform = `translate(-50%,-50%) translate3d(${x * cam.S + cam.x}px,${-y * cam.S + cam.y}px,0) rotate(${c.rot + Math.sin(t * .8 + c.fase) * .7 * vivo}deg) scale(${e},${e * c.ap})`
      c.el.style.opacity = lim(c.a)
      c.sy = -y * cam.S + cam.y
    }
    // Golpe al cerrar: la hamburguesa se aplasta y rebota.
    if (error > .25) this.abierta = true
    else if (this.abierta && error < .05) { this.abierta = false; if (!QUIETO.matches) this.vsq = -1.5; this.alCerrar?.() }
    resorte(this, 'sq', 0, dt, 260, 13)
    this.el.style.transform = `scale(${1 - this.sq * .6},${1 + this.sq})`
    this.el.style.transformOrigin = `50% calc(50% + ${cam.y + (this.alto * cam.S) / 2}px)`
    this.cam = cam
  }
}
