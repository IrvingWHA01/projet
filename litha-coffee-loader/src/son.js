/**
 * Ambiance sonore facultative (désactivée par défaut) : écoulement doux généré
 * avec Web Audio (aucun fichier à télécharger), et un petit « ding » quand c’est prêt.
 */
export class Son {
  constructor() { this.ctx = null; this.source = null; this.gain = null }

  demarrer() {
    if (typeof window === 'undefined') return
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    this.ctx ??= new AC()
    if (this.source) return
    const c = this.ctx
    // Bruit brun filtré : ressemble à un filet de liquide
    const duree = 2, buf = c.createBuffer(1, c.sampleRate * duree, c.sampleRate), d = buf.getChannelData(0)
    let dernier = 0
    for (let i = 0; i < d.length; i++) { const b = Math.random() * 2 - 1; dernier = (dernier + 0.02 * b) / 1.02; d[i] = dernier * 3.5 }
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true
    const filtre = c.createBiquadFilter(); filtre.type = 'bandpass'; filtre.frequency.value = 900; filtre.Q.value = 0.7
    const g = c.createGain(); g.gain.value = 0
    g.gain.linearRampToValueAtTime(0.08, c.currentTime + 0.4)
    src.connect(filtre).connect(g).connect(c.destination)
    src.start()
    this.source = src; this.gain = g
  }

  arreter() {
    if (!this.source || !this.ctx) return
    const { source, gain, ctx } = this
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3)
    setTimeout(() => { try { source.stop() } catch { /* déjà arrêté */ } }, 350)
    this.source = null
  }

  ding() {
    if (!this.ctx) return
    const c = this.ctx, o = c.createOscillator(), g = c.createGain()
    o.frequency.value = 880; o.type = 'sine'
    g.gain.setValueAtTime(0.0001, c.currentTime)
    g.gain.exponentialRampToValueAtTime(0.12, c.currentTime + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.9)
    o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 1)
  }

  fermer() { this.arreter(); this.ctx?.close?.(); this.ctx = null }
}
