// node menu.test.js
const a = require('node:assert')
const { HILO, FIGURAS, suPenacho, contraste, tinta, ING, BURGERS, acomodo, conExtras, total, agregar, mensaje } = require('./menu.js')

for (const b of BURGERS) {
  a(b.capas.every((c) => ING[c]), b.n)
  const { cerrada, abierta } = acomodo(b.capas, .8)
  a(abierta.alto > cerrada.alto * 1.5, 'abierta ocupa más que cerrada')
  for (const { y } of [cerrada, abierta]) a(y.every((v, i) => !i || v > y[i - 1]), `${b.n}: las capas van en orden`)
}
const capas = BURGERS.find((b) => b.id === 'clasica').capas
for (const f of [...BURGERS.map((b) => b.color), ...capas.map((c) => ING[c].fondo)]) a(contraste(tinta(f), f) >= 4.5, `${f}: el texto se lee`)
a.deepEqual(conExtras(capas, ['cebolla'], ['jalapeno']), ['pan-abajo', 'carne', 'queso', 'jalapeno', 'lechuga', 'tomate', 'pan-arriba'])
a.equal(conExtras(capas, ['carne', 'queso'], ['tocino'])[1], 'tocino')
a.equal(conExtras(BURGERS.find((b) => b.id === 'cheese').capas, [], ['jalapeno'])[3], 'jalapeno')

for (const id in ING) a(FIGURAS[HILO[id]?.[0]], `${id} tiene figura y color`)
a.equal(suPenacho(capas).split('class="pluma"').length - 1, capas.length, 'una pluma por capa')

const p = []
agregar(p, { id: 'x', n: 'X', p: 100, sin: ['tomate'], extras: ['queso'], cant: 1 })
agregar(p, { id: 'x', n: 'X', p: 100, sin: ['tomate'], extras: ['queso'], cant: 2 })
agregar(p, { id: 'x', n: 'X', p: 100, sin: [], extras: [], cant: 1 })
a.equal(p.length, 2)
a.equal(total(p), 445)
a(mensaje(p).includes('3 × X (sin tomate, extra queso americano): $345'))
console.log('ok')
