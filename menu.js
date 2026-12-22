// Propuesta para Chifs Burger. Platillos, recetas y precios: su menú en Rappi, consultado en dic 2026 (precio sin el descuento de la app).
// Los precios de EXTRAS son de muestra: Rappi no los publica.
// w: ancho contra el pan · r: alto/ancho de la foto · t y b: dónde queda su cara de arriba y de abajo (0 a 1)
// img: foto que usa, si no se llama igual que la capa
// c: cuánto se aplasta al cerrar · fondo: color de la escena en el recorrido del inicio (solo las capas de la Clásica)
const ING = {
  'pan-arriba': { n: 'Pan brioche', d: 'Dorado con mantequilla y suave por dentro.', w: 1, r: .436, t: .3, b: .84, c: 1, fijo: 1, fondo: '#df2018' },
  cebolla: { n: 'Cebolla morada', d: 'En aros delgados, cruda, para que truene.', w: .92, r: .237, t: .42, b: .58, c: .75, fondo: '#ffc72c' },
  tomate: { n: 'Tomate', d: 'Rebanada gruesa, cortada el mismo día.', w: .95, r: .284, t: .4, b: .6, c: .8, fondo: '#bfe6d2' },
  lechuga: { n: 'Lechuga', d: 'Hoja verde rizada, bien fría.', w: 1.1, r: .514, t: .42, b: .52, c: .62, fondo: '#ffb8cf' },
  tocino: { n: 'Tocino', d: 'Dorado en la plancha hasta quedar crujiente.', w: 1.06, r: .462, t: .44, b: .56, c: .6 },
  queso: { n: 'Queso americano', d: 'Se pone sobre la carne caliente y se funde solo.', w: 1.03, r: .484, t: .33, b: .4, c: .85, fondo: '#2b4bd6' },
  'queso-cheddar': { n: 'Queso cheddar', d: 'Se funde sobre la carne caliente.', img: 'queso', w: 1.03, r: .484, t: .33, b: .4, c: .85 },
  'queso-suizo': { n: 'Queso suizo', d: 'Suave, se derrite hasta escurrir por la orilla.', img: 'queso-blanco', w: 1.03, r: .481, t: .33, b: .4, c: .85 },
  'queso-chiltepin': { n: 'Queso con chiltepín', d: 'Derretido y con el picor de la sierra.', img: 'queso-blanco', w: 1.03, r: .481, t: .33, b: .4, c: .85 },
  guacamole: { n: 'Guacamole', d: 'Aguacate machacado con tomate y cilantro.', w: 1, r: .545, t: .44, b: .58, c: .6 },
  'tocino-bbq': { n: 'Tocino con salsa BBQ', d: 'Crujiente, ahumado y dulce.', w: 1.06, r: .462, t: .44, b: .56, c: .6 },
  carne: { n: 'Carne prime', d: 'Dorada por fuera, jugosa por dentro.', w: .98, r: .536, t: .38, b: .68, c: .92, fondo: '#ff8a3d' },
  'carne-smash': { n: 'Carne smash', d: '75 gramos aplastados en la plancha, con la orilla dorada.', img: 'carne', w: .98, r: .536, t: .38, b: .68, c: .7 },
  pollo: { n: 'Pollo crujiente', d: 'Empanizado a mano y frito al momento.', w: 1.04, r: .521, t: .4, b: .66, c: .92 },
  pina: { n: 'Piña asada', d: 'Pasada por la parrilla: dulce y tatemada.', w: .98, r: .445, t: .42, b: .58, c: .6 },
  aros: { n: 'Aros de cebolla', d: 'Capeados y crujientes, con salsa BBQ.', img: 'aros-capa', w: 1, r: .590, t: .42, b: .6, c: .6 },
  champinones: { n: 'Champiñones asados', d: 'Dorados en la plancha.', w: 1, r: .531, t: .42, b: .6, c: .55 },
  mac: { n: 'Mac & cheese', d: 'Cremoso, y sí: dentro de la hamburguesa.', w: 1.04, r: .553, t: .4, b: .62, c: .7 },
  mermelada: { n: 'Mermelada de tocino', d: 'Dulce, salada y pegajosa.', w: .98, r: .510, t: .42, b: .6, c: .55 },
  'cebolla-crispy': { n: 'Cebolla crispy', d: 'En tiritas, frita hasta que truena.', w: .98, r: .580, t: .44, b: .58, c: .5 },
  'cebolla-asada': { n: 'Cebolla asada', d: 'Dorada en la plancha.', w: .92, r: .237, t: .42, b: .58, c: .7 },
  pepinillo: { n: 'Pepinillos', d: 'Ácidos y crujientes.', w: .92, r: .498, t: .44, b: .54, c: .55 },
  jalapeno: { n: 'Jalapeño', d: 'Fresco, en rodajas. Sí pica.', w: .92, r: .423, t: .44, b: .55, c: .6 },
  'pan-abajo': { n: 'Base tostada', d: 'Sellada en la plancha para que aguante hasta la última mordida.', w: .98, r: .544, t: .35, b: .7, c: .95, fijo: 1, fondo: '#df2018' },
}

// capas: de abajo hacia arriba · color: el de su ficha y su vista · Las de GRANDES ocupan cuatro lugares en el mosaico.
const GRANDES = ['chief', 'smash']
const BURGERS = [
  { id: 'chief', n: 'Chief Burger', p: 247, d: 'La que lleva mac & cheese adentro.', color: '#ffc72c', capas: ['pan-abajo', 'carne', 'mac', 'mermelada', 'pan-arriba'] },
  { id: 'clasica', n: 'Clásica', p: 182, d: 'Con aderezo de la casa.', color: '#df2018', capas: ['pan-abajo', 'carne', 'queso', 'lechuga', 'tomate', 'cebolla', 'pan-arriba'] },
  { id: 'sonora', n: 'Sonora Prime', p: 241, d: 'Con aderezo de jalapeño.', color: '#1f6b3a', capas: ['pan-abajo', 'lechuga', 'carne', 'queso-chiltepin', 'guacamole', 'pan-arriba'] },
  { id: 'country', n: 'Country', p: 221, d: 'Dulce y ahumada.', color: '#ff8a3d', capas: ['pan-abajo', 'carne', 'queso-cheddar', 'tocino-bbq', 'cebolla-crispy', 'pan-arriba'] },
  { id: 'hawaiana', n: 'Hawaiana', p: 228, d: 'Con salsa BBQ.', color: '#ffb8cf', capas: ['pan-abajo', 'lechuga', 'carne', 'queso-suizo', 'pina', 'aros', 'pan-arriba'] },
  { id: 'smash', n: 'La Smash', p: 208, d: 'Doble carne, con aderezo de la casa.', color: '#2a1512', capas: ['pan-abajo', 'carne-smash', 'queso', 'carne-smash', 'queso', 'cebolla-asada', 'tocino', 'pan-arriba'] },
  { id: 'jalapeno-smash', n: 'Jalapeño Smash', p: 221, d: 'Doble carne, con aderezo de la casa y de jalapeño.', color: '#a6d63f', capas: ['pan-abajo', 'carne-smash', 'queso', 'carne-smash', 'queso', 'cebolla', 'jalapeno', 'tocino', 'pan-arriba'] },
  { id: 'champ', n: 'La Champ', p: 228, d: 'Con alioli de ajo.', color: '#d9cfc4', capas: ['pan-abajo', 'carne', 'queso-suizo', 'champinones', 'tocino', 'pan-arriba'] },
  { id: 'crispy', n: 'Don Crispy', p: 228, d: 'De pollo, con aderezo de la casa.', color: '#8fcdf0', capas: ['pan-abajo', 'lechuga', 'pollo', 'queso-suizo', 'tocino', 'pan-arriba'] },
  { id: 'cheese', n: 'Cheese Burger', p: 156, d: 'Con kétchup.', color: '#ffe07a', capas: ['pan-abajo', 'carne', 'queso', 'pepinillo', 'pan-arriba'] },
]

const EXTRAS = { carne: 45, queso: 15, tocino: 25, guacamole: 20, jalapeno: 10 }

// img: foto; sin foto se muestra solo el texto
const OTROS = [
  { id: 'papas', n: 'Orden de papas', p: 111, d: '350 gramos.', img: 'papas' },
  { id: 'papas-chiefs', n: 'Papas Chiefs Style', p: 195, d: 'Con queso amarillo, tocino, ranch y aderezo de la casa.', img: 'papas-tocino' },
  { id: 'aros', n: 'Aros de cebolla', p: 59, d: 'Seis piezas.', img: 'aros' },
  { id: 'papas-trufa', n: 'Papas de trufa', p: 156, d: 'Para salir de lo de siempre.', img: 'papas' },
  { id: 'baby-sampler', n: 'Baby Sampler', p: 351, d: 'Tres mini burgers, tres aros de cebolla, dos dedos de queso y papas.' },
  { id: 'vaso-baby', n: 'Vaso Baby Chief', p: 195, d: 'Tres mini burgers con papas y aderezo de la casa.' },
  { id: 'dedos', n: 'Dedos de queso', p: 130, d: 'Seis piezas.' },
  { id: 'cesar', n: 'Ensalada César', p: 182, d: 'Pechuga de pollo, lechuga, penne, crutones y parmesano.' },
]

// Texto blanco u oscuro, el que más contraste sobre el color.
const luz = (hex) => hex.match(/\w\w/g).map((h) => parseInt(h, 16) / 255).map((v) => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0)
const contraste = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + .05) / (y + .05) }
const tinta = (fondo) => contraste('#ffffff', fondo) > contraste('#1a0f0d', fondo) ? '#ffffff' : '#1a0f0d'

const pesos = (n) => '$' + n.toLocaleString('es-MX')
const minus = (s) => s[0].toLowerCase() + s.slice(1)
const unicos = (a) => [...new Set(a)]

// Dónde va cada capa, en anchos de pan y con el centro en 0 (hacia arriba es positivo).
function acomodo(ids, aire) {
  const lado = (f) => {
    let min = Infinity, max = -Infinity
    const y = ids.map((id) => {
      const { arriba, alto } = f(ING[id])
      min = Math.min(min, arriba - alto); max = Math.max(max, arriba)
      return arriba - alto / 2
    })
    return { y: y.map((v) => v - (min + max) / 2), alto: max - min }
  }
  let piso = 0, cursor = 0
  const cerrada = lado((g) => {
    const alto = g.w * g.r * g.c, arriba = piso + g.b * alto
    piso += (g.b - g.t) * alto
    return { arriba, alto }
  })
  const abierta = lado((g) => {
    const alto = g.w * g.r, centro = cursor + (alto * aire) / 2
    cursor += alto * aire + .05
    return { arriba: centro + alto / 2, alto }
  })
  return { cerrada, abierta }
}

// Los extras caen sobre la última carne o queso, no encima de la lechuga.
function conExtras(capas, sin, extras) {
  const r = capas.filter((c) => !sin.includes(c))
  let i = r.length - 2
  while (i > 0 && !/^(carne|pollo|queso)/.test(r[i])) i--
  r.splice(i + 1, 0, ...extras)
  return r
}

const precio = (x) => x.p + (x.extras || []).reduce((s, e) => s + EXTRAS[e], 0)
const total = (pedido) => pedido.reduce((s, x) => s + precio(x) * x.cant, 0)
const detalle = (x) => [...(x.sin || []).map((s) => 'sin ' + minus(ING[s].n)), ...(x.extras || []).map((e) => 'extra ' + minus(ING[e].n))].join(', ')

function agregar(pedido, x) {
  const igual = pedido.find((y) => y.id === x.id && detalle(y) === detalle(x))
  if (igual) igual.cant += x.cant
  else pedido.push({ ...x })
}

const mensaje = (pedido) =>
  ['Pedido de prueba (propuesta de menú):', ...pedido.map((x) => `${x.cant} × ${x.n}${detalle(x) ? ` (${detalle(x)})` : ''}: ${pesos(precio(x) * x.cant)}`), `Total: ${pesos(total(pedido))}`].join('\n')

if (typeof module !== 'undefined') module.exports = { contraste, tinta, ING, BURGERS, EXTRAS, acomodo, conExtras, precio, total, detalle, agregar, mensaje }
