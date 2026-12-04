import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normaliserProgression, progressionIndeterminee, couches, fusionnerOptions, DRINKS, COULEURS } from '../src/config.js'
import { svgMachine } from '../src/machine.js'
import { CoffeeLoader } from '../src/index.js'

test('progression : accepte 0–1 et 0–100, bornée', () => {
  assert.equal(normaliserProgression(0.5), 0.5)
  assert.equal(normaliserProgression(50), 0.5)
  assert.equal(normaliserProgression(250), 1)
  assert.equal(normaliserProgression(-3), 0)
  assert.equal(normaliserProgression('abc'), 0)
})

test('mode indéterminé : croît et ne dépasse jamais 90 %', () => {
  let avant = -1
  for (const s of [0, 1, 3, 10, 60, 3600]) {
    const p = progressionIndeterminee(s)
    assert.ok(p >= avant && p <= 0.9)
    avant = p
  }
})

test('espresso : le verre se remplit jusqu’à son niveau', () => {
  assert.deepEqual(couches('espresso', 0), { cafe: 0, lait: 0, mousse: 0, flux: 'cafe' })
  const fin = couches('espresso', 1)
  assert.equal(fin.cafe, DRINKS.espresso.niveau)
  assert.equal(fin.flux, null)
})

test('cappuccino : café puis lait, total = niveau', () => {
  assert.equal(couches('cappuccino', 0.3).flux, 'cafe')
  assert.equal(couches('cappuccino', 0.3).lait, 0)
  const m = couches('cappuccino', 0.8)
  assert.equal(m.flux, 'lait')
  assert.ok(m.lait > 0 && m.mousse > 0)
  const f = couches('cappuccino', 1)
  assert.ok(Math.abs(f.cafe + f.lait + f.mousse - DRINKS.cappuccino.niveau) < 1e-9)
})

test('options : valeurs par défaut, son coupé, couleurs fusionnées', () => {
  const o = fusionnerOptions({ colors: { primary: '#000' }, drink: 'inconnu' })
  assert.equal(o.sound, false)
  assert.equal(o.drink, 'espresso')
  assert.equal(o.colors.primary, '#000')
  assert.equal(o.colors.mint, COULEURS.mint)
  assert.equal(fusionnerOptions({ locale: 'en' }).buttonText, 'Enjoy')
})

test('dessin : identifiants uniques pour plusieurs instances', () => {
  const a = svgMachine(), b = svgMachine()
  const id = s => s.match(/id="(lcl\d+)-verre"/)[1]
  assert.notEqual(id(a), id(b))
})

test('sans DOM (rendu serveur) : création et show() sans erreur', () => {
  const l = new CoffeeLoader()
  assert.equal(l.isOpen, false)
  assert.equal(l.show(), l)
  assert.equal(l.el, null)
  l.destroy()
})
