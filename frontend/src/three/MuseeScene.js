/**
 * CHRONOS — Salle du musée en 3D à la première personne (three.js)
 * ----------------------------------------------------------------
 * Galerie lumineuse de 12 × 14 m (hauteur 4,6 m) :
 *   - fenêtres hautes (fond et mur droit) : le soleil dessine des taches sur le sol
 *   - sol en béton ciré avec reflets
 *   - socle central : verre, anneau lumineux et objet en « hologramme »
 *   - panneaux bleu nuit sur les murs gauche et droit
 *   - portes : salle suivante au fond, salle précédente derrière soi
 *
 * Commandes : glisser pour regarder, ZQSD / WASD / flèches pour marcher,
 * clic sur une œuvre pour l’examiner, clic sur le sol pour s’y rendre.
 */
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

const L = 12, P = 14, H = 4.6
const X = L / 2, Z = P / 2
const OEIL = 1.65
const NUIT = 0x0f1f45
const PORTE_X = 3.4
const PORTE_L = 1.9, PORTE_H = 2.9
const SOCLE = { x: 0, z: -1, l: 1.4, h: 0.95, verre: 0.12 }
const PANNEAU = { l: 3.6, h: 2.2, y: 1.75, z: -1 }
const FENETRE = { bas: 3.25, haut: 4.45 }

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Manrope Variable", system-ui, sans-serif'

/* ------------------------------------------------------------------ */
/* Textures dessinées                                                  */
/* ------------------------------------------------------------------ */
function toile(w, h, dessiner, { repeat, srgb = true } = {}) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  dessiner(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat) }
  return t
}

const hasard = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647 })()

const beton = () => toile(1024, 1024, (g, w, h) => {
  g.fillStyle = '#c9bcae'; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 260; i++) {
    const x = hasard() * w, y = hasard() * h, r = 40 + hasard() * 160
    const d = g.createRadialGradient(x, y, 0, x, y, r)
    const c = hasard() < 0.5 ? '170,156,142' : '222,212,200'
    d.addColorStop(0, `rgba(${c},0.22)`); d.addColorStop(1, `rgba(${c},0)`)
    g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = hasard() < 0.5 ? 'rgba(120,104,92,0.35)' : 'rgba(245,238,228,0.5)'
    g.fillRect(hasard() * w, hasard() * h, 1 + hasard() * 1.5, 1 + hasard() * 1.5)
  }
}, { repeat: [3, 3.5] })

const arbres = () => toile(2048, 384, (g, w, h) => {
  const d = g.createLinearGradient(0, 0, 0, h)
  d.addColorStop(0, '#fff3d6'); d.addColorStop(0.5, '#d9ecf5'); d.addColorStop(1, '#eaf4f2')
  g.fillStyle = d; g.fillRect(0, 0, w, h)
  g.filter = 'blur(3px)'
  const verts = ['#6e8f3a', '#8fae4a', '#a8c15c', '#56762e', '#c9cf6a', '#7d9a40']
  for (let i = 0; i < 900; i++) {
    const x = hasard() * w, y = h * (0.15 + hasard() * 0.95), r = 6 + hasard() * 26
    g.fillStyle = verts[i % verts.length]
    g.globalAlpha = 0.55 + hasard() * 0.45
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill()
  }
  g.filter = 'none'; g.globalAlpha = 1
  for (let i = 0; i < 18; i++) {
    g.strokeStyle = 'rgba(80,60,40,0.55)'; g.lineWidth = 3 + hasard() * 5
    const x = hasard() * w
    g.beginPath(); g.moveTo(x, h); g.lineTo(x + (hasard() - 0.5) * 60, h * 0.35); g.stroke()
  }
  const soleil = g.createRadialGradient(w * 0.75, 0, 0, w * 0.75, 0, w * 0.5)
  soleil.addColorStop(0, 'rgba(255,240,200,0.65)'); soleil.addColorStop(1, 'rgba(255,240,200,0)')
  g.fillStyle = soleil; g.fillRect(0, 0, w, h)
})

/** Masque de feuillage pour le soleil (taches de lumière tamisée). */
const feuillage = () => toile(512, 512, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h)
  g.filter = 'blur(6px)'
  for (let i = 0; i < 130; i++) {
    g.fillStyle = `rgba(40,40,40,${0.25 + hasard() * 0.45})`
    g.beginPath(); g.arc(hasard() * w, hasard() * h, 8 + hasard() * 30, 0, Math.PI * 2); g.fill()
  }
}, { srgb: false })

const halo = (couleur, fin = 'rgba(0,0,0,0)') => toile(256, 256, (g, w) => {
  const d = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
  d.addColorStop(0, couleur); d.addColorStop(1, fin)
  g.fillStyle = d; g.fillRect(0, 0, w, w)
})

function lignes(g, texte, largeur) {
  const mots = texte.split(' '), res = []
  let l = ''
  for (const m of mots) {
    const essai = l ? `${l} ${m}` : m
    if (g.measureText(essai).width > largeur && l) { res.push(l); l = m } else l = essai
  }
  if (l) res.push(l)
  return res
}

function plusCercle(g, cx, cy, r, couleur, epaisseur) {
  g.strokeStyle = couleur; g.lineWidth = epaisseur
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke()
  g.beginPath(); g.moveTo(cx - r * 0.45, cy); g.lineTo(cx + r * 0.45, cy)
  g.moveTo(cx, cy - r * 0.45); g.lineTo(cx, cy + r * 0.45); g.stroke()
}

/** Face d’un panneau mural : dégradé bleu nuit, texte à droite. */
const facePanneau = expo => toile(2048, 1252, (g, w, h) => {
  const d = g.createRadialGradient(w * 0.3, h * 0.48, 0, w * 0.3, h * 0.48, w * 0.75)
  if (expo.concept) { d.addColorStop(0, '#1d5f7c'); d.addColorStop(0.55, '#0c2a45'); d.addColorStop(1, '#06121f') }
  else { d.addColorStop(0, '#2c55ad'); d.addColorStop(0.55, '#13296a'); d.addColorStop(1, '#0a1638') }
  g.fillStyle = d; g.fillRect(0, 0, w, h)
  g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 6
  g.strokeRect(28, 28, w - 56, h - 56)

  const x = w * 0.6, larg = w * 0.34
  g.fillStyle = expo.concept ? '#7fe9ff' : 'rgba(255,255,255,0.62)'
  g.font = `600 44px ${SANS}`
  g.letterSpacing = '8px'
  g.fillText(expo.concept ? `${expo.annee} · CONCEPT` : String(expo.annee), x, h * 0.3)
  g.letterSpacing = '0px'
  g.fillStyle = '#ffffff'
  let taille = 118
  let ls
  do { g.font = `600 ${taille}px ${SERIF}`; ls = lignes(g, expo.titre, larg); taille -= 6 } while (ls.length > 3 && taille > 60)
  ls.forEach((l, i) => g.fillText(l, x, h * 0.3 + 40 + (i + 1) * taille * 1.02))
  const yFin = h * 0.3 + 40 + ls.length * taille * 1.02
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x, yFin + 50, 120, 3)
  g.fillStyle = 'rgba(255,255,255,0.7)'
  g.font = `500 40px ${SANS}`
  g.fillText(expo.categorie, x, yFin + 120)
  plusCercle(g, x + 44, h * 0.82, 40, '#ffffff', 5)
})

/** Titre peint sur le mur gauche : « 2009–2011 | Fabriquer et voler autrement ». */
const titreMural = (annees, titre) => toile(2048, 360, (g, w, h) => {
  g.fillStyle = '#152a5c'
  g.font = `300 190px ${SANS}`
  g.textBaseline = 'middle'
  g.fillText(annees, 20, h / 2)
  const aw = g.measureText(annees).width
  g.fillRect(aw + 70, h * 0.2, 4, h * 0.6)
  g.font = `600 92px ${SERIF}`
  const ls = lignes(g, titre, w - aw - 160)
  ls.slice(0, 2).forEach((l, i) => g.fillText(l, aw + 120, h / 2 + (i - (Math.min(ls.length, 2) - 1) / 2) * 96))
})

/** Plaque en métal brossé sur le socle. */
const plaqueMetal = expo => toile(1024, 260, (g, w, h) => {
  const d = g.createLinearGradient(0, 0, w, h)
  d.addColorStop(0, '#d9dde2'); d.addColorStop(0.5, '#f4f5f7'); d.addColorStop(1, '#b9bfc7')
  g.fillStyle = d; g.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(0,0,0,${hasard() * 0.05})`; g.fillRect(0, y, w, 1) }
  g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4)
  g.fillStyle = '#1b2235'
  let t = 60
  do { g.font = `600 ${t}px ${SERIF}`; t -= 2 } while (g.measureText(expo.titre).width > w - 80 && t > 26)
  g.textAlign = 'center'
  g.fillText(expo.titre, w / 2, h * 0.5)
  g.fillStyle = '#5a6276'
  g.font = `600 30px ${SANS}`
  g.letterSpacing = '6px'
  g.fillText(expo.concept ? `${expo.annee} · CONCEPT` : String(expo.annee), w / 2, h * 0.78)
})

/** Panneau lumineux au fond d’un couloir de porte. */
const panneauPorte = (texte, annees, sens) => toile(1024, 620, (g, w, h) => {
  g.fillStyle = 'rgba(12,22,48,0.86)'
  g.beginPath(); g.roundRect(0, 0, w, h, 40); g.fill()
  const cx = w / 2, cy = h * 0.33, r = 92
  g.fillStyle = '#2f5be0'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill()
  g.strokeStyle = '#fff'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'
  const s = sens
  g.beginPath(); g.moveTo(cx - 42 * s, cy); g.lineTo(cx + 42 * s, cy)
  g.moveTo(cx + 10 * s, cy - 32); g.lineTo(cx + 42 * s, cy); g.lineTo(cx + 10 * s, cy + 32); g.stroke()
  g.textAlign = 'center'; g.fillStyle = '#ffffff'
  g.font = `600 74px ${SANS}`
  g.fillText(texte, cx, h * 0.7)
  g.fillStyle = 'rgba(255,255,255,0.72)'
  g.font = `500 64px ${SERIF}`
  g.fillText(annees, cx, h * 0.86)
})

/* ------------------------------------------------------------------ */
/* Matériau hologramme (concepts)                                      */
/* ------------------------------------------------------------------ */
function materiauHologramme() {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: null }, temps: { value: 0 }, opacite: { value: 0 } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform sampler2D map; uniform float temps; uniform float opacite; varying vec2 vUv;
      void main() {
        vec4 c = texture2D(map, vUv);
        if (c.a < 0.04) discard;
        float ligne = 0.8 + 0.2 * step(0.5, fract(vUv.y * 110.0 - temps * 1.5));
        float scintille = 0.95 + 0.05 * sin(temps * 23.0);
        vec3 teinte = mix(c.rgb, vec3(0.45, 0.9, 1.0), 0.35) * ligne * scintille + vec3(0.02, 0.1, 0.14);
        gl_FragColor = vec4(teinte, c.a * 0.92 * opacite);
        #include <colorspace_fragment>
      }`
  })
}

/* ------------------------------------------------------------------ */
export class MuseeScene {
  /** Charge les polices avant de dessiner les textes, puis crée la scène. */
  static async creer(canvas, options) {
    await Promise.all([
      document.fonts.load(`600 80px ${SERIF}`),
      document.fonts.load(`300 80px ${SANS}`),
      document.fonts.load(`600 80px ${SANS}`)
    ]).catch(() => {})
    return new MuseeScene(canvas, options)
  }

  constructor(canvas, { titreSalle, anneesSalle, expos, precedente, suivante, libellePrecedente, libelleSuivante, reduit, qualite, callbacks }) {
    this.canvas = canvas
    this.cb = callbacks
    this.reduit = reduit
    this.haute = qualite === 'haute'
    this.cibles = []
    this.animes = []
    this.cles = new Set()
    this.pause = false
    this.sortie = false
    this.yaw = 0
    this.pitch = -0.03
    this.vitesse = new THREE.Vector3()
    this.cible = null
    this.survole = null
    this.vol = null
    this.apparition = -1
    this.portes = { precedente, suivante }
    this.points = {}
    this.horloge = new THREE.Clock()

    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }))
    r.setPixelRatio(Math.min(window.devicePixelRatio, this.haute ? 2 : 1.5))
    r.outputColorSpace = THREE.SRGBColorSpace
    r.toneMapping = THREE.NeutralToneMapping
    r.toneMappingExposure = 1.0
    r.shadowMap.enabled = true
    r.shadowMap.type = THREE.PCFSoftShadowMap

    const s = (this.scene = new THREE.Scene())
    s.background = new THREE.Color(0xe8dfd2)
    s.fog = new THREE.Fog(0xe8dfd2, 16, 34)
    const pmrem = new THREE.PMREMGenerator(r)
    s.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    s.environmentIntensity = 0.3
    pmrem.dispose()

    this.camera = new THREE.PerspectiveCamera(66, 1, 0.05, 80)
    this.camera.rotation.order = 'YXZ'

    this.chargeur = new THREE.LoadingManager(() => {
      this.cb.charge?.()
      this.apparition = 0
    })
    this.loader = new THREE.TextureLoader(this.chargeur)

    this.construireSalle(titreSalle, anneesSalle, libellePrecedente, libelleSuivante)
    for (const { place, expo } of expos) {
      if (place === 'socle') this.ajouterSocle(expo)
      else this.ajouterPanneau(expo, place === 'murGauche' ? -1 : 1)
    }
    if (!expos.length) { this.cb.charge?.(); this.apparition = 0 }

    this.entree = { t: 0, duree: reduit ? 0 : 2.2, de: Z + 0.7, a: Z - 2.6 }
    this.camera.position.set(0, OEIL, this.entree.duree ? this.entree.de : this.entree.a)

    if (this.haute) {
      this.composer = new EffectComposer(r)
      this.composer.addPass(new RenderPass(s, this.camera))
      this.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.32, 0.55, 0.9)
      this.composer.addPass(this.bloom)
      this.composer.addPass(new OutputPass())
    }

    this.raycaster = new THREE.Raycaster()
    this.pointeur = new THREE.Vector2()
    this.brancherEvenements()
    this.redimensionner()
    this.ro = new ResizeObserver(() => this.redimensionner())
    this.ro.observe(canvas.parentElement)
    r.setAnimationLoop(() => this.image())
  }

  /* ----------------------------- Construction ----------------------------- */
  construireSalle(titreSalle, anneesSalle, libPrec, libSuiv) {
    const s = this.scene
    const mur = new THREE.MeshStandardMaterial({ color: 0xf1ebe1, roughness: 0.95 })
    const blanc = new THREE.MeshStandardMaterial({ color: 0xf6f2ea, roughness: 0.9 })
    const nuit = new THREE.MeshStandardMaterial({ color: NUIT, roughness: 0.4, metalness: 0.1 })
    const noir = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.5, metalness: 0.4 })
    this.matNuit = nuit

    // Sol : reflet (miroir) sous une couche de béton ciré semi-transparente
    if (this.haute) {
      const miroir = new Reflector(new THREE.PlaneGeometry(L, P + 6), {
        textureWidth: 1024, textureHeight: 1024, color: 0x9a9088, clipBias: 0.003
      })
      miroir.rotation.x = -Math.PI / 2
      s.add(miroir)
    }
    const sol = new THREE.Mesh(
      new THREE.PlaneGeometry(L, P),
      new THREE.MeshStandardMaterial({ map: beton(), roughness: 0.55, transparent: this.haute, opacity: this.haute ? 0.8 : 1 })
    )
    sol.rotation.x = -Math.PI / 2
    sol.position.y = 0.002
    sol.receiveShadow = true
    sol.userData = { type: 'sol' }
    s.add(sol); this.cibles.push(sol)

    // Plafond et poutres
    const plafond = new THREE.Mesh(new THREE.PlaneGeometry(L, P), blanc)
    plafond.rotation.x = Math.PI / 2; plafond.position.y = H
    plafond.castShadow = true
    s.add(plafond)
    for (let z = -Z + 1; z < Z; z += 1.6) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(L, 0.34, 0.26), blanc)
      p.position.set(0, H - 0.17, z); p.castShadow = true
      s.add(p)
    }

    // Murs : fond (porte + fenêtres) et droit (fenêtres) laissent passer le soleil
    const rect = (x, y, w, h) => new THREE.Path([new THREE.Vector2(x, y), new THREE.Vector2(x, y + h), new THREE.Vector2(x + w, y + h), new THREE.Vector2(x + w, y)])
    const plein = (w) => new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(w / 2, H), new THREE.Vector2(-w / 2, H)])

    const fond = plein(L)
    fond.holes.push(rect(PORTE_X - PORTE_L / 2, 0, PORTE_L, PORTE_H))
    fond.holes.push(rect(-X + 0.5, FENETRE.bas, L - 1, FENETRE.haut - FENETRE.bas))
    this.ajouterMur(fond, mur, new THREE.Vector3(0, 0, -Z), 0)

    const droit = plein(P)
    droit.holes.push(rect(-Z + 0.5, FENETRE.bas, P - 1, FENETRE.haut - FENETRE.bas))
    this.ajouterMur(droit, mur, new THREE.Vector3(X, 0, 0), -Math.PI / 2)

    this.ajouterMur(plein(P), mur, new THREE.Vector3(-X, 0, 0), Math.PI / 2)

    const entree = plein(L)
    entree.holes.push(rect(-PORTE_L / 2, 0, PORTE_L, PORTE_H))
    this.ajouterMur(entree, mur, new THREE.Vector3(0, 0, Z), Math.PI)

    // Paysage derrière les fenêtres + montants
    const vitreFond = new THREE.Mesh(new THREE.PlaneGeometry(L, 1.6), new THREE.MeshBasicMaterial({ map: arbres(), toneMapped: false, fog: false }))
    vitreFond.position.set(0, 3.85, -Z - 0.15)
    s.add(vitreFond)
    const vitreDroite = new THREE.Mesh(new THREE.PlaneGeometry(P, 1.6), new THREE.MeshBasicMaterial({ map: arbres(), toneMapped: false, fog: false }))
    vitreDroite.position.set(X + 0.15, 3.85, 0); vitreDroite.rotation.y = -Math.PI / 2
    s.add(vitreDroite)
    const montant = (x, z, rot) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, FENETRE.haut - FENETRE.bas, 0.18), blanc)
      m.position.set(x, (FENETRE.bas + FENETRE.haut) / 2, z); m.rotation.y = rot; m.castShadow = true
      s.add(m)
    }
    for (let x = -X + 0.5; x <= X - 0.49; x += (L - 1) / 7) montant(x, -Z, 0)
    for (let z = -Z + 0.5; z <= Z - 0.49; z += (P - 1) / 8) montant(X, z, Math.PI / 2)

    // Plinthes
    for (const sens of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.1, P), blanc)
      p.position.set(sens * (X - 0.015), 0.05, 0)
      s.add(p)
    }

    // Titre de la salle peint sur le mur gauche
    const titre = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 0.81),
      new THREE.MeshBasicMaterial({ map: titreMural(anneesSalle, titreSalle), transparent: true, depthWrite: false })
    )
    titre.position.set(-X + 0.01, 3.4, PANNEAU.z + 0.4)
    titre.rotation.y = Math.PI / 2
    s.add(titre)

    // Portes
    this.ajouterPorte({ x: PORTE_X, z: -Z, retourne: false, cible: this.portes.suivante, texte: this.portes.suivante ? 'Salle suivante' : 'Retour au hall', annees: libSuiv, sens: 1 }, nuit)
    this.ajouterPorte({ x: 0, z: Z, retourne: true, cible: this.portes.precedente, texte: this.portes.precedente ? 'Salle précédente' : 'Retour au hall', annees: libPrec, sens: -1 }, nuit)

    // Rails de spots au plafond
    for (const sens of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, P - 2), noir)
      rail.position.set(sens * 3.2, H - 0.38, 0)
      s.add(rail)
      for (const z of [-3, -1, 1]) {
        const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.22, 20), noir)
        spot.position.set(sens * 3.2, H - 0.52, z)
        spot.rotation.z = sens * 0.9
        s.add(spot)
      }
    }

    // Lumières
    s.add(new THREE.HemisphereLight(0xfff4e4, 0xa8917c, 1.25))
    // Soleil : spot lointain avec un masque de feuillage, ombres par les fenêtres
    const soleil = new THREE.SpotLight(0xffdca8, 5.5, 0, 0.42, 0.35, 0)
    soleil.position.set(17, 13, -15)
    soleil.target.position.set(-1.5, 0, 1.5)
    soleil.map = feuillage()
    soleil.castShadow = true
    soleil.shadow.mapSize.set(this.haute ? 2048 : 1024, this.haute ? 2048 : 1024)
    soleil.shadow.camera.near = 10; soleil.shadow.camera.far = 50
    soleil.shadow.bias = -0.0003
    soleil.shadow.radius = 6
    s.add(soleil, soleil.target)
    // Spots des panneaux et du socle
    const spot = (de, vers, intensite) => {
      const l = new THREE.SpotLight(0xfff0dc, intensite, 9, 0.5, 0.7, 1.4)
      l.position.copy(de); l.target.position.copy(vers)
      s.add(l, l.target)
    }
    spot(new THREE.Vector3(-3.2, H - 0.6, PANNEAU.z), new THREE.Vector3(-X, PANNEAU.y, PANNEAU.z), 18)
    spot(new THREE.Vector3(3.2, H - 0.6, PANNEAU.z), new THREE.Vector3(X, PANNEAU.y, PANNEAU.z), 18)
    spot(new THREE.Vector3(0, H - 0.3, SOCLE.z + 2), new THREE.Vector3(SOCLE.x, 1.2, SOCLE.z), 14)

    // Repère de destination (clic sur le sol)
    this.repere = new THREE.Mesh(
      new THREE.RingGeometry(0.16, 0.21, 48),
      new THREE.MeshBasicMaterial({ color: 0x2f5be0, transparent: true, opacity: 0, depthWrite: false })
    )
    this.repere.rotation.x = -Math.PI / 2; this.repere.position.y = 0.012
    s.add(this.repere)
  }

  ajouterMur(forme, materiau, position, rotation) {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(forme), materiau)
    m.position.copy(position); m.rotation.y = rotation
    m.castShadow = m.receiveShadow = true
    this.scene.add(m)
  }

  ajouterPorte({ x, z, retourne, cible, texte, annees, sens }, nuit) {
    const groupe = new THREE.Group()
    groupe.position.set(x, 0, z)
    if (retourne) groupe.rotation.y = Math.PI
    const e = 0.22
    for (const cote of [-1, 1]) {
      const montant = new THREE.Mesh(new THREE.BoxGeometry(e, PORTE_H + e, 0.42), nuit)
      montant.position.set(cote * (PORTE_L / 2 + e / 2), (PORTE_H + e) / 2, 0)
      groupe.add(montant)
    }
    const linteau = new THREE.Mesh(new THREE.BoxGeometry(PORTE_L + 2 * e, e, 0.42), nuit)
    linteau.position.set(0, PORTE_H + e / 2, 0)
    groupe.add(linteau)
    // Couloir chaud et lumineux
    const couloir = new THREE.Mesh(
      new THREE.BoxGeometry(PORTE_L, PORTE_H, 2.8),
      new THREE.MeshStandardMaterial({ color: 0xf6ead6, emissive: 0xffe6c2, emissiveIntensity: 0.55, side: THREE.BackSide, roughness: 1 })
    )
    couloir.position.set(0, PORTE_H / 2, -1.4)
    couloir.userData = { type: 'porte', cible }
    groupe.add(couloir); this.cibles.push(couloir)
    const panneau = new THREE.Mesh(
      new THREE.PlaneGeometry(1.3, 0.79),
      new THREE.MeshBasicMaterial({ map: panneauPorte(texte, annees, sens), transparent: true, toneMapped: false })
    )
    panneau.position.set(0, 1.75, -2.78)
    panneau.userData = { type: 'porte', cible }
    groupe.add(panneau); this.cibles.push(panneau)
    const lumiere = new THREE.PointLight(0xffe2b8, 3, 4, 1.5)
    lumiere.position.set(0, 2.4, -1.2)
    groupe.add(lumiere)
    this.scene.add(groupe)
  }

  chargerImage(url, mesh, hauteurMax, largeurMax) {
    this.loader.load(url, t => {
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 8
      if (mesh.material.uniforms) mesh.material.uniforms.map.value = t
      else { mesh.material.map = t; mesh.material.needsUpdate = true }
      const ratio = t.image.width / t.image.height
      let h = hauteurMax, w = h * ratio
      if (w > largeurMax) { w = largeurMax; h = w / ratio }
      mesh.scale.set(w, h, 1)
      mesh.userData.hauteur = h
      mesh.visible = true
    })
  }

  ajouterSocle(expo) {
    const s = this.scene
    const haut = SOCLE.h + SOCLE.verre
    const socle = new THREE.Mesh(new THREE.BoxGeometry(SOCLE.l, SOCLE.h, SOCLE.l), this.matNuit)
    socle.position.set(SOCLE.x, SOCLE.h / 2, SOCLE.z)
    socle.castShadow = socle.receiveShadow = true
    socle.userData = { type: 'expo', expo }
    s.add(socle); this.cibles.push(socle)

    // Dalle de verre + anneau lumineux
    const verre = new THREE.Mesh(
      new THREE.BoxGeometry(SOCLE.l + 0.1, SOCLE.verre, SOCLE.l + 0.1),
      new THREE.MeshPhysicalMaterial({ color: 0xe8f3ff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.42, clearcoat: 1, clearcoatRoughness: 0.05 })
    )
    verre.position.set(SOCLE.x, SOCLE.h + SOCLE.verre / 2, SOCLE.z)
    s.add(verre)
    const couleurAnneau = expo.concept ? 0x5feaff : 0x4c8dff
    const anneau = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.014, 12, 96),
      new THREE.MeshBasicMaterial({ color: couleurAnneau, toneMapped: false })
    )
    anneau.rotation.x = Math.PI / 2
    anneau.position.set(SOCLE.x, haut + 0.005, SOCLE.z)
    s.add(anneau)
    const lueurSol = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 1.4),
      new THREE.MeshBasicMaterial({ map: halo(expo.concept ? 'rgba(95,234,255,0.7)' : 'rgba(76,141,255,0.6)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
    )
    lueurSol.rotation.x = -Math.PI / 2
    lueurSol.position.set(SOCLE.x, haut + 0.006, SOCLE.z)
    s.add(lueurSol)

    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.98, 0.25),
      new THREE.MeshStandardMaterial({ map: plaqueMetal(expo), roughness: 0.35, metalness: 0.6 })
    )
    plaque.position.set(SOCLE.x, SOCLE.h * 0.55, SOCLE.z + SOCLE.l / 2 + 0.004)
    plaque.userData = { type: 'expo', expo }
    s.add(plaque); this.cibles.push(plaque)

    // Objet flottant, toujours tourné vers le visiteur
    const holo = new THREE.Group()
    holo.position.set(SOCLE.x, 0, SOCLE.z)
    const image = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      expo.concept ? materiauHologramme() : new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, alphaTest: 0.04, toneMapped: false, side: THREE.DoubleSide })
    )
    image.visible = false
    image.userData = { type: 'expo', expo }
    holo.add(image); this.cibles.push(image)
    this.chargerImage(expo.image, image, 1.55, 2.4)
    s.add(holo)

    // Spirale d’apparition (« matérialisation »)
    const helice = new THREE.CatmullRomCurve3(
      Array.from({ length: 80 }, (_, i) => {
        const a = i / 79 * Math.PI * 6, y = i / 79 * 1.9
        return new THREE.Vector3(Math.cos(a) * 0.62, y, Math.sin(a) * 0.62)
      })
    )
    const spirale = new THREE.Mesh(
      new THREE.TubeGeometry(helice, 400, 0.012, 8, false),
      new THREE.MeshBasicMaterial({ color: couleurAnneau, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
    )
    spirale.position.set(SOCLE.x, haut, SOCLE.z)
    s.add(spirale)
    const anneaux = [0, 1].map(() => {
      const a = new THREE.Mesh(
        new THREE.TorusGeometry(0.66, 0.01, 8, 96),
        new THREE.MeshBasicMaterial({ color: couleurAnneau, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
      )
      a.rotation.x = Math.PI / 2
      a.position.set(SOCLE.x, haut, SOCLE.z)
      s.add(a)
      return a
    })

    let lueur
    if (expo.concept) {
      lueur = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo('rgba(70,225,255,0.45)'), blending: THREE.AdditiveBlending, depthWrite: false }))
      lueur.scale.set(2.4, 2.4, 1)
      holo.add(lueur)
    }

    this.points.socle = { pos: new THREE.Vector3(SOCLE.x, OEIL, SOCLE.z + 3.1), yaw: 0, pitch: 0.06 }

    this.animes.push((t) => {
      const h = image.userData.hauteur || 1.5
      // Apparition : la spirale monte, l’objet se dessine
      const a = this.apparition < 0 ? 0 : Math.min(this.apparition / 2.4, 1)
      const visible = THREE.MathUtils.smoothstep(a, 0.35, 0.85)
      if (image.material.uniforms) { image.material.uniforms.opacite.value = visible; image.material.uniforms.temps.value = t }
      else image.material.opacity = visible
      spirale.material.opacity = Math.sin(Math.min(a, 1) * Math.PI) * 0.9
      spirale.rotation.y = t * 1.6
      spirale.scale.y = 0.2 + a * 0.8
      anneaux.forEach((r, i) => {
        const k = (a * 1.6 + i * 0.35) % 1
        r.position.y = haut + k * 1.9
        r.material.opacity = a < 1 ? Math.sin(k * Math.PI) * 0.8 : 0
        r.scale.setScalar(1 - k * 0.25)
      })
      image.position.y = haut + 0.3 + h / 2 + Math.sin(t * 1.2) * 0.06 - (1 - visible) * 0.15
      const c = this.camera.position
      holo.rotation.y = Math.atan2(c.x - holo.position.x, c.z - holo.position.z)
      const e = this.survole?.expo === expo ? 1.05 : 1
      holo.scale.setScalar(THREE.MathUtils.lerp(holo.scale.x, e, 0.12))
      if (lueur) { lueur.position.copy(image.position); lueur.material.opacity = visible }
      anneau.material.color.setHex(couleurAnneau).multiplyScalar(0.85 + Math.sin(t * 2) * 0.15)
      lueurSol.material.opacity = 0.75 + Math.sin(t * 2) * 0.2
    })
  }

  ajouterPanneau(expo, sens) {
    const s = this.scene
    const groupe = new THREE.Group()
    groupe.position.set(sens * (X - 0.01), PANNEAU.y, PANNEAU.z)
    groupe.rotation.y = -sens * Math.PI / 2

    const tranche = new THREE.MeshStandardMaterial({ color: 0x0b1638, roughness: 0.5 })
    const carte = facePanneau(expo)
    const face = new THREE.MeshStandardMaterial({ map: carte, roughness: 0.55, emissive: 0xffffff, emissiveMap: carte, emissiveIntensity: 0.25 })
    const fond = new THREE.Mesh(new THREE.BoxGeometry(PANNEAU.l, PANNEAU.h, 0.07), [tranche, tranche, tranche, tranche, face, tranche])
    fond.position.z = 0.035
    fond.castShadow = true
    fond.userData = { type: 'expo', expo }
    groupe.add(fond); this.cibles.push(fond)

    const image = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.04, toneMapped: false })
    )
    image.visible = false
    image.position.set(-0.78, 0, 0.075)
    image.userData = { type: 'expo', expo }
    groupe.add(image); this.cibles.push(image)
    this.chargerImage(expo.image, image, 1.75, 1.75)

    if (expo.concept) {
      const lueur = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 2.2),
        new THREE.MeshBasicMaterial({ map: halo('rgba(70,225,255,0.35)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
      )
      lueur.position.set(-0.78, 0, 0.072)
      groupe.add(lueur)
    }

    this.points[sens < 0 ? 'murGauche' : 'murDroit'] = {
      pos: new THREE.Vector3(sens * (X - 3.4), OEIL, PANNEAU.z),
      yaw: sens < 0 ? Math.PI / 2 : -Math.PI / 2,
      pitch: 0.03
    }

    this.animes.push(() => {
      const z = this.survole?.expo === expo ? 0.1 : 0
      groupe.position.x = THREE.MathUtils.lerp(groupe.position.x, sens * (X - 0.01 - z), 0.15)
    })
    s.add(groupe)
  }

  /* ----------------------------- Commandes ----------------------------- */
  brancherEvenements() {
    const c = this.canvas
    this.ev = {
      down: e => {
        if (this.pause) return
        c.setPointerCapture(e.pointerId)
        this.glisse = { x: e.clientX, y: e.clientY, depl: 0 }
      },
      move: e => {
        if (this.glisse) {
          const dx = e.clientX - this.glisse.x, dy = e.clientY - this.glisse.y
          this.glisse.depl += Math.abs(dx) + Math.abs(dy)
          this.glisse.x = e.clientX; this.glisse.y = e.clientY
          if (this.vol) return
          const k = e.pointerType === 'touch' ? 0.006 : 0.0036
          this.yaw += dx * k
          this.pitch = THREE.MathUtils.clamp(this.pitch + dy * k, -1.1, 1.1)
        } else if (e.pointerType === 'mouse') {
          this.majSurvol(e)
        }
      },
      up: e => {
        const g = this.glisse
        this.glisse = null
        if (!g || this.pause || g.depl > 8) return
        this.clic(e)
      },
      cancel: () => { this.glisse = null },
      key: e => {
        if (this.pause || e.target.closest?.('input, textarea, dialog')) return
        if (['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'].includes(e.code)) {
          if (e.type === 'keydown') { this.cles.add(e.code); this.cible = null; this.vol = null; e.preventDefault() } else this.cles.delete(e.code)
        }
      },
      blur: () => this.cles.clear()
    }
    c.addEventListener('pointerdown', this.ev.down)
    c.addEventListener('pointermove', this.ev.move)
    c.addEventListener('pointerup', this.ev.up)
    c.addEventListener('pointercancel', this.ev.cancel)
    window.addEventListener('keydown', this.ev.key)
    window.addEventListener('keyup', this.ev.key)
    window.addEventListener('blur', this.ev.blur)
  }

  viser(e) {
    const r = this.canvas.getBoundingClientRect()
    this.pointeur.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    this.raycaster.setFromCamera(this.pointeur, this.camera)
    return this.raycaster.intersectObjects(this.cibles, false).find(i => i.object.visible !== false)
  }

  majSurvol(e) {
    const i = this.viser(e)
    const d = i?.object.userData
    const actif = d && (d.type === 'expo' || d.type === 'porte') ? d : null
    this.survole = actif
    this.canvas.style.cursor = actif ? 'pointer' : d?.type === 'sol' ? 'crosshair' : 'grab'
    this.cb.survol?.(actif ? {
      x: e.clientX, y: e.clientY,
      titre: actif.type === 'expo' ? actif.expo.titre : 'Franchir la porte',
      detail: actif.type === 'expo' ? `${actif.expo.annee} · Cliquer pour examiner` : null
    } : null)
  }

  clic(e) {
    const i = this.viser(e)
    if (!i) return
    const d = i.object.userData
    if (d.type === 'expo') this.cb.ouvrir?.(d.expo)
    else if (d.type === 'porte') this.partir(d.cible)
    else if (d.type === 'sol') {
      this.vol = null
      this.cible = new THREE.Vector3(i.point.x, OEIL, i.point.z)
      this.repere.position.set(i.point.x, 0.012, i.point.z)
      this.repere.material.opacity = 1
    }
  }

  /** Vole jusqu’à une œuvre (carrousel), puis appelle `ensuite`. */
  allerVers(place, ensuite) {
    const p = this.points[place]
    if (!p) return ensuite?.()
    let dYaw = p.yaw - this.yaw
    dYaw = Math.atan2(Math.sin(dYaw), Math.cos(dYaw))
    this.cible = null
    this.vol = {
      t: 0, duree: this.reduit ? 0.01 : 1.3,
      dePos: this.camera.position.clone(), aPos: p.pos,
      deYaw: this.yaw, aYaw: this.yaw + dYaw,
      dePitch: this.pitch, aPitch: p.pitch, ensuite
    }
  }

  partir(cible) {
    if (this.sortie) return
    this.sortie = true
    this.cles.clear()
    this.cb.aller?.(cible)
  }

  /* ----------------------------- Boucle ----------------------------- */
  image() {
    const dt = Math.min(this.horloge.getDelta(), 0.05)
    const t = this.horloge.elapsedTime
    const cam = this.camera

    if (this.apparition >= 0) this.apparition += dt

    if (this.entree.t < this.entree.duree) {
      this.entree.t += dt
      const k = 1 - Math.pow(1 - Math.min(this.entree.t / this.entree.duree, 1), 3)
      cam.position.z = THREE.MathUtils.lerp(this.entree.de, this.entree.a, k)
    } else if (this.vol) {
      const v = this.vol
      v.t += dt
      const k = THREE.MathUtils.smootherstep(Math.min(v.t / v.duree, 1), 0, 1)
      cam.position.lerpVectors(v.dePos, v.aPos, k)
      this.yaw = THREE.MathUtils.lerp(v.deYaw, v.aYaw, k)
      this.pitch = THREE.MathUtils.lerp(v.dePitch, v.aPitch, k)
      if (v.t >= v.duree) { this.vol = null; v.ensuite?.() }
    } else if (!this.sortie) {
      this.deplacer(dt)
    }

    if (!this.pause) {
      if (this.cles.has('ArrowLeft')) this.yaw += dt * 1.8
      if (this.cles.has('ArrowRight')) this.yaw -= dt * 1.8
    }
    const v = this.vitesse.length()
    cam.position.y = OEIL + Math.sin(t * 8.5) * 0.022 * Math.min(v / 2.5, 1)
    cam.rotation.set(this.pitch, this.yaw, 0)

    this.repere.material.opacity = Math.max(0, this.repere.material.opacity - dt * (this.cible ? 0.2 : 2))
    this.repere.scale.setScalar(1 + Math.sin(t * 5) * 0.08)
    for (const f of this.animes) f(t)
    if (this.composer) this.composer.render()
    else this.renderer.render(this.scene, cam)
    this.cb.position?.(cam.position.x, cam.position.z, this.yaw)
  }

  deplacer(dt) {
    if (this.pause) { this.vitesse.set(0, 0, 0); return }
    const avant = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw))
    const droite = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw))
    const voulu = new THREE.Vector3()
    const k = this.cles
    if (k.has('KeyW') || k.has('ArrowUp')) voulu.add(avant)
    if (k.has('KeyS') || k.has('ArrowDown')) voulu.sub(avant)
    if (k.has('KeyD')) voulu.add(droite)
    if (k.has('KeyA')) voulu.sub(droite)
    let vmax = k.has('ShiftLeft') || k.has('ShiftRight') ? 5 : 2.6

    if (voulu.lengthSq() === 0 && this.cible) {
      const d = new THREE.Vector3().subVectors(this.cible, this.camera.position).setY(0)
      if (d.length() < 0.15) this.cible = null
      else { voulu.copy(d.normalize()); vmax = Math.min(2.4, d.length() * 3 + 0.6) }
    }
    if (voulu.lengthSq() > 0) voulu.normalize().multiplyScalar(vmax)
    this.vitesse.lerp(voulu, Math.min(1, dt * 8))

    const p = this.camera.position
    p.x += this.vitesse.x * dt
    p.z += this.vitesse.z * dt
    this.collisions(p)
  }

  collisions(p) {
    const m = 0.45
    const dansPorteSuiv = Math.abs(p.x - PORTE_X) < PORTE_L / 2 - 0.25
    const dansPortePrec = Math.abs(p.x) < PORTE_L / 2 - 0.25
    p.z = THREE.MathUtils.clamp(p.z, dansPorteSuiv ? -Z - 1.0 : -Z + m, dansPortePrec ? Z + 1.0 : Z - m)
    if (p.z < -Z + m) p.x = THREE.MathUtils.clamp(p.x, PORTE_X - PORTE_L / 2 + 0.25, PORTE_X + PORTE_L / 2 - 0.25)
    else if (p.z > Z - m) p.x = THREE.MathUtils.clamp(p.x, -PORTE_L / 2 + 0.25, PORTE_L / 2 - 0.25)
    else p.x = THREE.MathUtils.clamp(p.x, -X + m, X - m)
    const dx = p.x - SOCLE.x, dz = p.z - SOCLE.z, r = SOCLE.l / 2 + 0.5
    const d = Math.hypot(dx, dz)
    if (d < r) { p.x = SOCLE.x + (dx / (d || 1)) * r; p.z = SOCLE.z + (dz / (d || 1)) * r; this.cible = null }
    if (p.z < -Z - 0.35) this.partir(this.portes.suivante)
    if (p.z > Z + 0.35) this.partir(this.portes.precedente)
  }

  /* ----------------------------- Divers ----------------------------- */
  redimensionner() {
    const el = this.canvas.parentElement
    const w = el.clientWidth, h = el.clientHeight
    this.renderer.setSize(w, h, false)
    this.composer?.setPixelRatio(this.renderer.getPixelRatio())
    this.composer?.setSize(w, h)
    this.camera.aspect = w / h
    this.camera.fov = w / h < 0.8 ? 80 : 66
    this.camera.updateProjectionMatrix()
  }

  detruire() {
    this.renderer.setAnimationLoop(null)
    this.ro?.disconnect()
    const c = this.canvas
    c.removeEventListener('pointerdown', this.ev.down)
    c.removeEventListener('pointermove', this.ev.move)
    c.removeEventListener('pointerup', this.ev.up)
    c.removeEventListener('pointercancel', this.ev.cancel)
    window.removeEventListener('keydown', this.ev.key)
    window.removeEventListener('keyup', this.ev.key)
    window.removeEventListener('blur', this.ev.blur)
    this.scene.traverse(o => {
      o.geometry?.dispose()
      const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
      for (const m of ms) { m.map?.dispose(); m.uniforms?.map?.value?.dispose(); m.dispose() }
    })
    this.scene.environment?.dispose()
    this.composer?.dispose()
    this.renderer.dispose()
  }
}
