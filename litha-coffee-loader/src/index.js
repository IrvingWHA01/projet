/**
 * chronos-litha-coffee-loader
 * Fenêtre de chargement « machine à café » aux couleurs de Litha Espresso.
 * JavaScript pur, sans dépendance, utilisable avec n’importe quel framework.
 *
 *   const loader = new CoffeeLoader({ drink: 'cappuccino' })
 *   loader.show()             // mode indéterminé
 *   loader.setProgress(40)    // vraie progression (0–1 ou 0–100)
 *   loader.complete()         // le café est prêt, la fenêtre peut être fermée
 *
 * Rien n’est créé dans le DOM avant show() : on peut l’importer côté serveur.
 */
import { fusionnerOptions, normaliserProgression, progressionIndeterminee, couches, DRINKS, TEXTES } from './config.js'
import { svgMachine, VERRE } from './machine.js'
import { injecterStyles } from './styles.js'
import { Son } from './son.js'

export { DRINKS, COULEURS as COLORS, MESSAGES } from './config.js'

const HAUTEUR = VERRE.bas - VERRE.haut
const PALIERS = [25, 50, 75]
let n = 0

export class CoffeeLoader extends EventTarget {
  constructor(options = {}) {
    super()
    this.options = fusionnerOptions(options)
    this.el = null
    this.etat = 'ferme'        // ferme | chargement | finition | pret
    this.mode = 'indetermine'  // indetermine | reel
    this.cible = 0
    this.affiche = 0
    this.son = new Son()
    this.sonActif = this.options.sound
    this._raf = 0
    this._minuteurMessage = 0
    this._minuteurFermeture = 0
    this._paliers = new Set()
  }

  /* ---------- API publique ---------- */

  /** Ouvre la fenêtre. `{ progress }` démarre en vraie progression, sinon mode indéterminé. */
  show({ progress, drink } = {}) {
    if (typeof document === 'undefined') return this
    if (drink && DRINKS[drink]) this.options.drink = drink
    this._construire()
    clearTimeout(this._minuteurFermeture)
    this.etat = 'chargement'
    this.affiche = 0
    this.cible = 0
    this._paliers.clear()
    this._t0 = performance.now()
    this._annonce('')
    if (progress == null) this.setIndeterminate()
    else this.setProgress(progress)
    this.el.removeAttribute('data-etat')
    this._q('.lcl-deguster').hidden = true
    this._q('.lcl-annuler')?.removeAttribute('hidden')
    this._q('.lcl-statut').textContent = TEXTES[this.options.locale].enCours(DRINKS[this.options.drink][this.options.locale])
    this._q('.lcl-titre').textContent = this.options.title
    if (!this.el.open) this.el.showModal()
    this._q(this.options.dismissible ? '.lcl-annuler' : '.lcl-son')?.focus?.()
    this._demarrerMessages()
    this._boucle()
    this._emettre('open')
    return this
  }

  /** Vraie progression : 0–1 ou 0–100. */
  setProgress(valeur) {
    if (this.etat === 'pret') return this
    this.mode = 'reel'
    this.cible = Math.max(this.cible, normaliserProgression(valeur) * 0.999)
    if (this.el) this.el.dataset.mode = 'reel'
    this._aria()
    this._emettre('progress', { progress: this.cible })
    return this
  }

  /** Durée inconnue : le verre se remplit doucement sans jamais déborder. */
  setIndeterminate() {
    if (this.etat === 'pret') return this
    this.mode = 'indetermine'
    this._t0 = performance.now() - this._tempsPour(this.affiche)
    if (this.el) this.el.dataset.mode = 'indetermine'
    this._aria()
    return this
  }

  setMessage(texte) {
    clearInterval(this._minuteurMessage)
    if (this.el) this._q('.lcl-message').textContent = texte
    return this
  }

  setDrink(nom) {
    if (DRINKS[nom]) this.options.drink = nom
    return this
  }

  /** Termine le chargement : le verre finit de se remplir, puis « prêt ». */
  complete() {
    if (this.etat !== 'chargement') return this
    this.etat = 'finition'
    this.mode = 'reel'
    this.cible = 1
    if (this.el) this.el.dataset.mode = 'reel'
    if (this._reduit()) this._pret()
    return this
  }

  /** Ferme la fenêtre (Échap, bouton, ou appel direct). */
  hide() {
    if (!this.el?.open) return this
    this._arreter()
    this.el.close()
    return this
  }

  /** Supprime tout du DOM. */
  destroy() {
    this.hide()
    this.son.fermer()
    this.el?.remove()
    this.el = null
  }

  /**
   * Suit une ou plusieurs promesses : la progression avance à chaque promesse réglée,
   * puis complete(). Renvoie le résultat de Promise.all.
   */
  track(promesses, options) {
    const liste = Array.isArray(promesses) ? promesses : [promesses]
    let faites = 0
    this.show(liste.length > 1 ? { ...options, progress: 0 } : options)
    const suivies = liste.map(p => Promise.resolve(p).finally(() => {
      faites++
      if (liste.length > 1) this.setProgress(faites / liste.length)
    }))
    return Promise.all(suivies).then(
      r => { this.complete(); return r },
      e => { this.hide(); this._emettre('error', { error: e }); throw e }
    )
  }

  get progress() { return this.affiche }
  get isOpen() { return !!this.el?.open }

  /* ---------- Construction ---------- */

  _construire() {
    if (this.el) return
    injecterStyles()
    const o = this.options, t = TEXTES[o.locale], id = `lcl-titre-${++n}`
    const d = document.createElement('dialog')
    d.className = 'lcl-dialog'
    d.setAttribute('aria-labelledby', id)
    d.lang = o.locale
    for (const [cle, val] of Object.entries(o.colors)) d.style.setProperty(`--lcl-${cle}`, val)
    if (o.reducedMotion === 'always') d.classList.add('lcl-reduit')
    if (o.reducedMotion === 'never') d.classList.add('lcl-anime')
    d.innerHTML = `
      <div class="lcl-corps">
        <div class="lcl-tete">
          <h2 class="lcl-titre" id="${id}"></h2>
          ${o.soundToggle ? `<button type="button" class="lcl-son" aria-pressed="false"></button>` : ''}
        </div>
        <div class="lcl-scene">${svgMachine()}</div>
        <div class="lcl-barre" role="progressbar" aria-labelledby="${id}" aria-valuemin="0" aria-valuemax="100"><div class="lcl-barre-remplie"></div></div>
        <div class="lcl-ligne"><p class="lcl-statut"></p><span class="lcl-pourcent" aria-hidden="true"></span></div>
        <p class="lcl-message"></p>
        <p class="lcl-sr" aria-live="polite"></p>
        <div class="lcl-actions">
          ${o.dismissible ? `<button type="button" class="lcl-bouton lcl-secondaire lcl-annuler">${t.annuler}</button>` : ''}
          <button type="button" class="lcl-bouton lcl-deguster" hidden>${o.buttonText}</button>
        </div>
      </div>`
    this.el = d
    ;(o.container ?? document.body).appendChild(d)

    // Échap : bloqué pendant le chargement, sauf si dismissible
    d.addEventListener('cancel', ev => {
      if (this.etat === 'pret') return
      ev.preventDefault()
      if (o.dismissible) this._annuler()
    })
    d.addEventListener('close', () => {
      this._arreter()
      const etait = this.etat
      this.etat = 'ferme'
      if (etait !== 'annule') { this._emettre('close'); o.onClose?.(this) }
    })
    this._q('.lcl-deguster').addEventListener('click', () => this.hide())
    this._q('.lcl-annuler')?.addEventListener('click', () => this._annuler())
    const bSon = this._q('.lcl-son')
    if (bSon) {
      bSon.addEventListener('click', () => {
        this.sonActif = !this.sonActif
        if (!this.sonActif) this.son.arreter()
        this._majSon()
      })
      this._majSon()
    }
  }

  _majSon() {
    const b = this._q('.lcl-son'), t = TEXTES[this.options.locale]
    if (!b) return
    b.setAttribute('aria-pressed', String(this.sonActif))
    b.textContent = `${this.sonActif ? '🔊' : '🔈'} ${t.son}`
    b.setAttribute('aria-label', this.sonActif ? t.sonActif : t.sonInactif)
  }

  _annuler() {
    this.etat = 'annule'
    this._emettre('cancel')
    this.options.onCancel?.(this)
    this.hide()
    this._emettre('close')
    this.options.onClose?.(this)
  }

  /* ---------- Animation ---------- */

  _reduit() {
    const r = this.options.reducedMotion
    if (r === 'always') return true
    if (r === 'never') return false
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  _tempsPour(p) {
    // inverse de progressionIndeterminee : reprendre sans saut
    const k = Math.min(0.999, p / 0.9)
    return -4 * Math.log(1 - k) * 1000
  }

  _boucle() {
    cancelAnimationFrame(this._raf)
    let avant = performance.now()
    const pas = maintenant => {
      const dt = Math.min(0.1, (maintenant - avant) / 1000)
      avant = maintenant
      if (this.mode === 'indetermine' && this.etat === 'chargement')
        this.cible = progressionIndeterminee((maintenant - this._t0) / 1000)
      this.affiche = this._reduit()
        ? this.cible
        : this.affiche + (this.cible - this.affiche) * Math.min(1, dt * 3.2)
      if (this.cible - this.affiche < 0.002) this.affiche = this.cible
      this._dessiner()
      if (this.etat === 'finition' && this.affiche >= 1) this._pret()
      if (this.etat === 'chargement' || this.etat === 'finition') this._raf = requestAnimationFrame(pas)
    }
    this._raf = requestAnimationFrame(pas)
  }

  _dessiner() {
    const d = DRINKS[this.options.drink], c = couches(this.options.drink, this.affiche)
    let bas = VERRE.bas
    const poser = (sel, part) => {
      const h = part * HAUTEUR
      const r = this._q(sel)
      r.setAttribute('y', (bas - h).toFixed(2))
      r.setAttribute('height', h.toFixed(2))
      bas -= h
    }
    const creme = c.lait ? 0 : Math.min(c.cafe, d.creme ?? 0)
    poser('.lcl-cafe', c.cafe - creme)
    poser('.lcl-creme', creme)
    poser('.lcl-lait', c.lait)
    poser('.lcl-mousse', c.mousse)

    const coule = this.etat !== 'pret' && c.flux && this.affiche < this.cible + 0.02 && this.cible > 0
    if (coule) this.el.dataset.flux = c.flux
    else delete this.el.dataset.flux
    if (this.sonActif) (coule ? this.son.demarrer() : this.son.arreter())

    const pc = Math.round(this.affiche * 100)
    this._q('.lcl-barre-remplie').style.width = `${pc}%`
    this._q('.lcl-pourcent').textContent = this.mode === 'reel' ? `${pc} %` : ''
    this._q('.lcl-ecran-valeur').textContent = this.mode === 'reel' ? `${pc}%` : '• • •'
    if (this.mode === 'reel') {
      this._q('.lcl-barre').setAttribute('aria-valuenow', String(pc))
      for (const p of PALIERS) if (pc >= p && !this._paliers.has(p)) {
        this._paliers.add(p)
        this._annonce(TEXTES[this.options.locale].progression(p))
      }
    }
  }

  _aria() {
    if (!this.el) return
    const b = this._q('.lcl-barre'), t = TEXTES[this.options.locale]
    if (this.mode === 'reel') b.removeAttribute('aria-valuetext')
    else { b.removeAttribute('aria-valuenow'); b.setAttribute('aria-valuetext', t.indetermine) }
  }

  _pret() {
    if (this.etat === 'pret') return
    this.etat = 'pret'
    this.cible = this.affiche = 1
    cancelAnimationFrame(this._raf)
    this._dessiner()
    clearInterval(this._minuteurMessage)
    const o = this.options
    this.el.dataset.etat = 'pret'
    this._q('.lcl-barre').setAttribute('aria-valuenow', '100')
    this._q('.lcl-barre').removeAttribute('aria-valuetext')
    this._q('.lcl-titre').textContent = o.readyText
    this._q('.lcl-statut').textContent = TEXTES[o.locale].servi(DRINKS[o.drink][o.locale])
    this._q('.lcl-ecran-valeur').textContent = o.locale === 'en' ? 'READY' : 'PRÊT'
    this._q('.lcl-message').textContent = ''
    this._annonce(o.readyText)
    const b = this._q('.lcl-deguster')
    b.hidden = false
    this._q('.lcl-annuler')?.setAttribute('hidden', '')
    b.focus()
    this.son.arreter()
    if (this.sonActif) this.son.ding()
    this._emettre('complete')
    o.onComplete?.(this)
    if (o.autoClose > 0) this._minuteurFermeture = setTimeout(() => this.hide(), o.autoClose)
  }

  _demarrerMessages() {
    const m = this.options.messages, el = this._q('.lcl-message')
    let i = Math.floor(Math.random() * m.length)
    el.textContent = m[i]
    clearInterval(this._minuteurMessage)
    if (m.length > 1) this._minuteurMessage = setInterval(() => { i = (i + 1) % m.length; el.textContent = m[i] }, this.options.messageInterval)
  }

  _arreter() {
    cancelAnimationFrame(this._raf)
    clearInterval(this._minuteurMessage)
    clearTimeout(this._minuteurFermeture)
    this.son.arreter()
  }

  _annonce(texte) { const z = this._q('.lcl-sr'); if (z) z.textContent = texte }
  _q(sel) { return this.el?.querySelector(sel) }
  _emettre(type, detail = {}) { this.dispatchEvent(new CustomEvent(type, { detail: { loader: this, ...detail } })) }
}

/** Raccourci : affiche la fenêtre pendant une promesse. */
export function brew(promesse, options) {
  const l = new CoffeeLoader(options)
  return l.track(promesse)
}

export default CoffeeLoader
