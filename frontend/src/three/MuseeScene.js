/**
 * CHRONOS — Salle du musée en 3D à la première personne (three.js)
 * ----------------------------------------------------------------
 * Salle de 8,4 × 9 m, hauteur 3,8 m. Surfaces mates, lumière latérale douce
 * venant de grandes baies dépolies sur le mur gauche.
 *
 *   - socle central : l’objet « hologramme » = découpe 2D en couleurs réelles,
 *     qui flotte légèrement au-dessus du socle
 *   - mur du fond : les deux autres objets, accrochés de part et d’autre
 *   - boutique (option `boutique`) : pas de socle, trois produits en vitrines
 *     lumineuses au mur du fond (gauche, centre, droite)
 *   - mur droit : passage vers la salle suivante (visible dès l’entrée)
 *   - mur d’entrée : retour vers la salle précédente
 *
 * Les cartels (année, titre, « Découvrir ») sont en HTML dans RoomView :
 * la scène fournit seulement leur position à l’écran (callback `ancres`).
 *
 * Commandes : glisser pour regarder, ZQSD / WASD / flèches pour marcher,
 * clic sur une œuvre pour l’examiner, clic sur le sol pour s’y rendre.
 */
import * as THREE from 'three'
import * as Sentry from '@sentry/vue'

const L = 8.4, P = 9, H = 3.8
const X = L / 2, Z = P / 2
const OEIL = 1.6
const SOCLE = { x: 0, z: -0.6, l: 0.72, h: 0.92 }
const OBJET = { hMax: 1.15, lMax: 1.45, ecart: 0.24 }          // objet flottant
const MURAL = { x: 2.6, y: 1.68 }                               // objets du mur du fond
const CADRE = { l: 1.32, h: 1.48, baguette: 0.06, profondeur: 0.08, marge: 0.17 }
const VITRINE_CENTRE = 2.1                                       // boutique : vitrine centrale plus large (vélo)
const PORTE = { l: 1.3, h: 2.55, z: -2.7 }                      // porte suivante (mur droit)
const BAIES = [-2.7, -0.5, 1.7]                                  // baies du mur gauche (z)
const BAIE = { l: 1.05, bas: 0.55, haut: 3.25 }
const CHAISE = { x: X - 0.48, z: Z - 0.5, r: 0.36 }              // chaise du gardien : coin droit, près de l’entrée
const CAFE = { x: -X + 0.8, z: -1.6, l: 0.56, h: 1.02 }          // boutique : socle « Pause café », entre deux baies, vers le fond
const MUR_DROIT_Z = 0.7                                          // boutique : cadre sur le mur droit

const COULEURS = { mur: 0xf2efe9, plafond: 0xf7f5f1, sol: 0xd6d1c8, socle: 0xfbfaf7, joint: 0xc4beb4 }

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

const hasard = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647 })()

/** Béton mat très légèrement nuancé. */
const beton = () => toile(1024, 1024, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 180; i++) {
    const x = hasard() * w, y = hasard() * h, r = 60 + hasard() * 220
    const d = g.createRadialGradient(x, y, 0, x, y, r)
    const c = hasard() < 0.5 ? '0,0,0' : '255,255,255'
    d.addColorStop(0, `rgba(${c},0.035)`); d.addColorStop(1, `rgba(${c},0)`)
    g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  for (let i = 0; i < 7000; i++) {
    g.fillStyle = hasard() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.12)'
    g.fillRect(hasard() * w, hasard() * h, 1 + hasard(), 1 + hasard())
  }
}, { repeat: [2.5, 2.7] })

/** Ombre de contact : ellipse floue. */
const ombreDouce = () => toile(256, 256, (g, w) => {
  const d = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
  d.addColorStop(0, 'rgba(0,0,0,0.55)'); d.addColorStop(0.6, 'rgba(0,0,0,0.18)'); d.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = d; g.fillRect(0, 0, w, w)
})

/** Recadre une image sur ses pixels non transparents (les PNG ont des marges vides). */
function recadrer(img, blanc = false) {
  const c = document.createElement('canvas')
  c.width = img.width; c.height = img.height
  const g = c.getContext('2d', { willReadFrequently: true })
  g.drawImage(img, 0, 0)
  let d
  try { d = g.getImageData(0, 0, c.width, c.height).data } catch { return null }
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      const i = (y * c.width + x) * 4
      // photo produit sur fond blanc : on recadre sur ce qui n’est pas blanc
      if (d[i + 3] > 24 && !(blanc && d[i] > 243 && d[i + 1] > 243 && d[i + 2] > 243)) {
        if (x < x0) x0 = x; if (x > x1) x1 = x
        if (y < y0) y0 = y; if (y > y1) y1 = y
      }
    }
  }
  if (x1 < 0) return null
  const m = 3
  x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m)
  x1 = Math.min(c.width - 1, x1 + m); y1 = Math.min(c.height - 1, y1 + m)
  const r = document.createElement('canvas')
  r.width = x1 - x0 + 1; r.height = y1 - y0 + 1
  r.getContext('2d').drawImage(c, x0, y0, r.width, r.height, 0, 0, r.width, r.height)
  return new THREE.CanvasTexture(r)
}

/* ------------------------------------------------------------------ */
export class MuseeScene {
  // Surveillance uniquement : ne change ni les images ni la scène.
  signalerErreurChargement(url, erreur, composant) {
    console.error(`[CHRONOS 3D] Échec du chargement (${composant}) :`, url, erreur)
    if (!import.meta.env.VITE_SENTRY_DSN) return

    Sentry.withScope(scope => {
      scope.setTag('composant', 'MuseeScene')
      scope.setTag('type_ressource', composant)
      scope.setContext('chargement_ressource', {
        url,
        page: window.location.pathname,
        cause: erreur?.message || 'Échec de téléchargement ou décodage de la ressource'
      })
      Sentry.captureException(
        new Error(`[CHRONOS 3D] ${composant} introuvable : ${url}`)
      )
    })
  }

  static async creer(canvas, options) {
    return new MuseeScene(canvas, options)
  }

  constructor(canvas, { expos, precedente, suivante, boutique = false, reduit, qualite, panorama, callbacks }) {
    this.boutique = boutique
    this.panorama = panorama
    this.canvas = canvas
    this.cb = callbacks
    this.reduit = reduit
    this.haute = qualite === 'haute'
    this.cibles = []         // objets cliquables
    this.obstacles = []      // objets qui masquent les cartels
    this.cercles = []        // obstacles ronds au sol (chaise, socles secondaires)
    this.ancres = []         // points d’accroche des cartels HTML
    this.animes = []
    this.cles = new Set()
    this.pause = false
    this.sortie = false
    this.yaw = 0
    this.pitch = -0.02
    this.vitesse = new THREE.Vector3()
    this.cible = null
    this.survole = null
    this.apparition = -1
    this.portes = { precedente, suivante }
    this.battants = {}       // vantaux des portes, par clé
    this.horloge = new THREE.Clock()

    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }))
    r.setPixelRatio(Math.min(window.devicePixelRatio, this.haute ? 2 : 1.5))
    r.outputColorSpace = THREE.SRGBColorSpace
    r.toneMapping = THREE.NeutralToneMapping
    r.toneMappingExposure = 1
    r.shadowMap.enabled = true
    r.shadowMap.type = THREE.PCFSoftShadowMap

    const s = (this.scene = new THREE.Scene())
    s.background = new THREE.Color(0xf4f2ee)

    this.camera = new THREE.PerspectiveCamera(52, 1, 0.05, 60)
    this.camera.rotation.order = 'YXZ'

    this.chargeur = new THREE.LoadingManager(() => { this.pret = true; this.cb.charge?.(); this.apparition = 0 })
    this.loader = new THREE.TextureLoader(this.chargeur)

    this.construireSalle()
    for (const { place, expo } of expos) {
      if (place === 'socle') this.ajouterSocle(expo)
      else if (place === 'socleCafe') this.ajouterSocle(expo, { ...CAFE, face: new THREE.Vector3(1, 0, 1).normalize(), objet: { hMax: 0.42, lMax: 0.5, ecart: 0.12 } })
      else if (place === 'murCentre') this.ajouterMural(expo, 0, VITRINE_CENTRE)
      else if (place === 'murLateral') this.ajouterMural(expo, MUR_DROIT_Z, CADRE.l, 'droit')
      else this.ajouterMural(expo, place === 'murGauche' ? -MURAL.x : MURAL.x)
    }
    // Petits panneaux d’affichage devant l’exposition centrale (socle ; vitrine du vélo dans la boutique)
    if (this.aSocle) this.ajouterPanneaux(SOCLE.x, SOCLE.z + 0.95, 0.88)
    else if (this.boutique) this.ajouterPanneaux(0, -Z + 1.25, 1.45)
    if (!expos.length) { this.pret = true; this.cb.charge?.(); this.apparition = 0 }

    this.raycaster = new THREE.Raycaster()
    this.pointeur = new THREE.Vector2()
    this.redimensionner()
    // Entrée : on attend devant la porte fermée, elle s’ouvre, puis on avance dans la salle
    this.entree = { t: 0, duree: reduit ? 0 : 3.2, de: Z + 1.7, a: this.depart }
    this.camera.position.set(0, OEIL, this.entree.duree ? this.entree.de : this.entree.a)

    this.brancherEvenements()
    this.ro = new ResizeObserver(() => this.redimensionner())
    this.ro.observe(canvas.parentElement)
    r.setAnimationLoop(() => this.image())
  }

  /* ----------------------------- Construction ----------------------------- */
  construireSalle() {
    const s = this.scene
    const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0, ...extra })
    const mur = mat(COULEURS.mur)
    const blanc = mat(COULEURS.plafond)
    this.matSocle = mat(COULEURS.socle)

    // Sol en béton mat
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(L, P), mat(COULEURS.sol, { map: beton() }))
    sol.rotation.x = -Math.PI / 2
    sol.receiveShadow = true
    sol.userData = { type: 'sol' }
    s.add(sol); this.cibles.push(sol)

    // Plafond avec deux fentes lumineuses
    const plafond = new THREE.Mesh(new THREE.PlaneGeometry(L, P), blanc)
    plafond.rotation.x = Math.PI / 2; plafond.position.y = H
    plafond.castShadow = true
    s.add(plafond)
    const fente = new THREE.MeshBasicMaterial({ color: 0xfffdf8, toneMapped: false })
    for (const x of [-1.6, 1.6]) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.1, P - 1.6), fente)
      f.rotation.x = Math.PI / 2; f.position.set(x, H - 0.002, 0)
      s.add(f)
    }

    // Murs (formes percées : baies, portes)
    const rect = (x, y, w, h) => new THREE.Path([new THREE.Vector2(x, y), new THREE.Vector2(x, y + h), new THREE.Vector2(x + w, y + h), new THREE.Vector2(x + w, y)])
    const plein = w => new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(w / 2, H), new THREE.Vector2(-w / 2, H)])

    this.ajouterMur(plein(L), mur, new THREE.Vector3(0, 0, -Z), 0)                         // fond

    const droit = plein(P)                                                                   // droit : porte suivante
    droit.holes.push(rect(PORTE.z - PORTE.l / 2, 0, PORTE.l, PORTE.h))
    this.ajouterMur(droit, mur, new THREE.Vector3(X, 0, 0), -Math.PI / 2)

    const gauche = plein(P)                                                                  // gauche : baies
    for (const z of BAIES) gauche.holes.push(rect(-z - BAIE.l / 2, BAIE.bas, BAIE.l, BAIE.haut - BAIE.bas))
    this.ajouterMur(gauche, mur, new THREE.Vector3(-X, 0, 0), Math.PI / 2)

    const entree = plein(L)                                                                  // entrée : porte précédente
    entree.holes.push(rect(-PORTE.l / 2, 0, PORTE.l, PORTE.h))
    this.ajouterMur(entree, mur, new THREE.Vector3(0, 0, Z), Math.PI)

    // Joint creux en pied de mur
    const joint = new THREE.MeshBasicMaterial({ color: COULEURS.joint })
    const plinthe = (l, x, z, rot) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, 0.03), joint)
      m.position.set(x, 0.015, z); m.rotation.y = rot
      s.add(m)
    }
    plinthe(L, 0, -Z + 0.002, 0)
    plinthe(P, -X + 0.002, 0, Math.PI / 2)

    // Baies : embrasures, puis soit la vue sur la rue (panorama de l’étage), soit un vitrage dépoli
    const embrasure = mat(COULEURS.plafond, { side: THREE.BackSide })
    const ouvert = new THREE.MeshBasicMaterial({ visible: false })
    for (const z of BAIES) {
      const faces = this.panorama ? [ouvert, ouvert, embrasure, embrasure, embrasure, embrasure] : embrasure
      const emb = new THREE.Mesh(new THREE.BoxGeometry(0.3, BAIE.haut - BAIE.bas, BAIE.l), faces)
      emb.position.set(-X - 0.15, (BAIE.bas + BAIE.haut) / 2, z)
      emb.receiveShadow = true
      s.add(emb)
      if (!this.panorama) {
        const verre = new THREE.Mesh(new THREE.PlaneGeometry(BAIE.l, BAIE.haut - BAIE.bas), new THREE.MeshBasicMaterial({ color: 0xfbfaf6, toneMapped: false }))
        verre.position.set(-X - 0.29, (BAIE.bas + BAIE.haut) / 2, z); verre.rotation.y = Math.PI / 2
        s.add(verre)
      }
    }
    if (this.panorama) this.ajouterPanorama(this.panorama)

    // Portes
    this.ajouterPorte({ x: X, z: PORTE.z, rot: -Math.PI / 2, cible: this.portes.suivante, cle: 'suivante' })
    this.ajouterPorte({ x: 0, z: Z, rot: Math.PI, cible: this.portes.precedente, cle: 'precedente' })

    this.ajouterChaise()

    // Lumière : ambiance douce + soleil voilé latéral passant par les baies
    s.add(new THREE.HemisphereLight(0xfffcf7, 0xe2dccf, 2.3))
    const lateral = new THREE.DirectionalLight(0xfff4e6, 2.6)
    lateral.position.set(-9, 6.5, 1.5)
    lateral.target.position.set(1.5, 0, -0.5)
    lateral.castShadow = true
    lateral.shadow.mapSize.set(this.haute ? 2048 : 1024, this.haute ? 2048 : 1024)
    Object.assign(lateral.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 26 })
    lateral.shadow.bias = -0.0004
    lateral.shadow.normalBias = 0.02
    s.add(lateral, lateral.target)

    // Repère de destination (clic sur le sol)
    this.repere = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.17, 48),
      new THREE.MeshBasicMaterial({ color: 0x1d48c8, transparent: true, opacity: 0, depthWrite: false })
    )
    this.repere.rotation.x = -Math.PI / 2; this.repere.position.y = 0.01
    s.add(this.repere)
  }

  /**
   * Vue sur la rue derrière les baies : une grande image à quelques mètres du mur,
   * adoucie (moins de contraste, plus claire) pour que le regard aille d’abord aux objets.
   */
  ajouterPanorama(url) {
    const l = 15, h = l / 3.05
    const vue = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ toneMapped: false, color: 0xffffff }))
    vue.position.set(-X - 2.4, 1.75, -0.4)
    vue.rotation.y = Math.PI / 2
    vue.visible = false
    this.scene.add(vue)
    this.loader.load(url, brut => {
      const img = brut.image
      const c = document.createElement('canvas')
      c.width = img.width; c.height = img.height
      const g = c.getContext('2d')
      g.filter = 'contrast(0.78) saturate(0.82) brightness(1.06)'
      g.drawImage(img, 0, 0)
      g.filter = 'none'
      g.fillStyle = 'rgba(246, 243, 238, 0.26)'
      g.fillRect(0, 0, c.width, c.height)
      const t = new THREE.CanvasTexture(c)
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 8
      brut.dispose()
      vue.material.map = t; vue.material.needsUpdate = true
      vue.visible = true
    }, undefined, erreur => this.signalerErreurChargement(url, erreur, 'panorama'))
  }

  /**
   * Photo fixe de la salle (pour l’expérience des lunettes) : vue sur le socle,
   * avec la position à l’écran de l’objet exposé, en pourcentage de l’image.
   */
  photographier() {
    if (!this.pret) return null          // images pas encore chargées
    const cam = this.camera
    const avant = { pos: cam.position.clone(), yaw: this.yaw, pitch: this.pitch }
    // Image carrée, indépendante de la taille de la fenêtre
    this.renderer.setSize(1000, 1000, false)
    cam.aspect = 1; cam.fov = 58; cam.updateProjectionMatrix()
    cam.position.set(SOCLE.x - 0.55, OEIL, SOCLE.z + 3.3)
    cam.rotation.set(-0.05, Math.atan2(-(SOCLE.x - cam.position.x), -(SOCLE.z - cam.position.z)), 0)
    cam.updateMatrixWorld()
    for (const f of this.animes) f(this.horloge.elapsedTime)
    this.renderer.render(this.scene, cam)
    const url = this.renderer.domElement.toDataURL('image/jpeg', 0.9)
    let objet = null
    if (this.objetSocle) {
      const o = this.objetSocle
      const h = o.userData.hauteur || 1
      const p = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld)
      const c = p.clone().project(cam)
      const haut = p.clone().setY(p.y + h / 2).project(cam)
      const droite = p.clone().add(new THREE.Vector3(o.scale.x / 2, 0, 0)).project(cam)
      objet = { x: (c.x + 1) * 50, y: (1 - c.y) * 50, haut: (1 - haut.y) * 50, droite: (droite.x + 1) * 50 }
    }
    cam.position.copy(avant.pos); this.yaw = avant.yaw; this.pitch = avant.pitch
    cam.rotation.set(this.pitch, this.yaw, 0)
    this.redimensionner()
    return { url, ratio: 1, objet }
  }

  ajouterMur(forme, materiau, position, rotation) {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(forme), materiau)
    m.position.copy(position); m.rotation.y = rotation
    m.castShadow = m.receiveShadow = true
    this.scene.add(m); this.obstacles.push(m)
  }

  /** Passage vers une autre salle : embrasure claire et couloir éclairé. */
  ajouterPorte({ x, z, rot, cible, cle }) {
    const g = new THREE.Group()
    g.position.set(x, 0, z); g.rotation.y = rot
    // Couloir : boîte vue de l’intérieur, sans la face côté salle (sinon elle boucherait l’ouverture)
    const paroi = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, emissive: 0xfffaf0, emissiveIntensity: 0.32, roughness: 1, side: THREE.BackSide })
    const couloir = new THREE.Mesh(
      new THREE.BoxGeometry(PORTE.l, PORTE.h, 2.4),
      [paroi, paroi, paroi, paroi, new THREE.MeshBasicMaterial({ visible: false }), paroi]
    )
    couloir.position.set(0, PORTE.h / 2, -1.2)
    couloir.userData = { type: 'porte', cible, cle }
    g.add(couloir); this.cibles.push(couloir)
    // Deux vantaux pivotant vers l’intérieur de la salle
    // Portes de la boutique (et vers elle) : chêne clair, pour la distinguer des passages entre salles
    const bois = this.boutique || cible?.boutique
    const vantail = new THREE.MeshStandardMaterial({ color: bois ? 0xb98a5e : 0x3b3e43, roughness: 0.8 })
    const poignee = new THREE.MeshStandardMaterial({ color: 0xb9b5ad, roughness: 0.35, metalness: 0.6 })
    const larg = PORTE.l / 2
    const pivots = [-1, 1].map(cote => {
      const pivot = new THREE.Group()
      pivot.position.set(cote * larg, 0, 0)
      const v = new THREE.Mesh(new THREE.BoxGeometry(larg - 0.01, PORTE.h - 0.01, 0.045), vantail)
      v.position.set(-cote * larg / 2, PORTE.h / 2, 0)
      v.castShadow = true
      v.userData = { type: 'porte', cible, cle }
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.42, 0.07), poignee)
      p.position.set(-cote * (larg - 0.09), 1.05, 0)
      pivot.add(v, p); g.add(pivot); this.cibles.push(v)
      return pivot
    })
    // Chambranle (encadrement) des deux côtés du mur
    const c = 0.085
    for (const zc of [0.016, -0.016]) {
      for (const cote of [-1, 1]) {
        const j = new THREE.Mesh(new THREE.BoxGeometry(c, PORTE.h + c, 0.03), vantail)
        j.position.set(cote * (larg + c / 2), (PORTE.h + c) / 2, zc)
        g.add(j)
      }
      const t = new THREE.Mesh(new THREE.BoxGeometry(PORTE.l + 2 * c, c, 0.03), vantail)
      t.position.set(0, PORTE.h + c / 2, zc)
      g.add(t)
    }
    // cote −1 (gauche) s’ouvre avec un angle négatif, cote +1 avec un angle positif
    const depart = cle === 'precedente' && this.reduit ? 1 : 0
    this.battants[cle] = { pivots, ouverture: depart, cible: depart, centre: new THREE.Vector3(x, 0, z) }
    const lumiere = new THREE.PointLight(0xfff4e2, 2.2, 4, 1.6)
    lumiere.position.set(0, 2.1, -1)
    g.add(lumiere)
    this.scene.add(g)
    g.updateMatrixWorld()
    // Cartel au-dessus de l’ouverture
    const p = new THREE.Vector3(0, PORTE.h + 0.62, 0.01).applyMatrix4(g.matrixWorld)
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(g.quaternion)
    this.ancres.push({ cle, point: p, normale: n, porte: true })
  }

  /** Charge un PNG, le recadre sur ses pixels visibles, puis l’applique aux maillages. */
  chargerImage(url, meshes, hauteurMax, largeurMax, apres, blanc = false) {
    this.loader.load(url, brut => {
      const t = recadrer(brut.image, blanc) || brut
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 8
      const ratio = t.image.width / t.image.height
      let h = hauteurMax, w = h * ratio
      if (w > largeurMax) { w = largeurMax; h = w / ratio }
      for (const m of meshes) { m.material.map = t; m.material.needsUpdate = true; m.scale.set(w, h, 1); m.visible = true }
      apres?.(w, h)
    }, undefined, erreur => this.signalerErreurChargement(url, erreur, 'image_exposition'))
  }

  /** Matériau de l’objet : couleurs d’origine, non affectées par l’éclairage. */
  matObjet() {
    return new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, alphaTest: 0.08, toneMapped: false, side: THREE.DoubleSide })
  }

  /**
   * Socle avec un objet flottant. Par défaut le socle central ; `pos` permet d’en poser un autre
   * (position, taille, face du cartel, taille de l’objet).
   */
  ajouterSocle(expo, pos = null) {
    const SOCLE_ = pos ? { ...SOCLE, ...pos } : SOCLE
    const OBJET_ = { ...OBJET, ...(pos?.objet ?? {}) }
    const face = pos?.face ?? new THREE.Vector3(0, 0, 1)
    return this._socle(expo, SOCLE_, OBJET_, face, !pos)
  }

  _socle(expo, SOCLE, OBJET, face, principal) {
    const s = this.scene
    const socle = new THREE.Mesh(new THREE.BoxGeometry(SOCLE.l, SOCLE.h, SOCLE.l), this.matSocle)
    socle.position.set(SOCLE.x, SOCLE.h / 2, SOCLE.z)
    socle.castShadow = socle.receiveShadow = true
    socle.userData = { type: 'expo', expo }
    if (principal) this.aSocle = true
    else this.cercles.push({ x: SOCLE.x, z: SOCLE.z, r: SOCLE.l / 2 + 0.38 })
    s.add(socle); this.cibles.push(socle); this.obstacles.push(socle)

    // Ombre de contact sous l’objet
    const ombre = new THREE.Mesh(new THREE.PlaneGeometry(SOCLE.l * 0.9, SOCLE.l * 0.55), new THREE.MeshBasicMaterial({ map: ombreDouce(), transparent: true, depthWrite: false, opacity: 0 }))
    ombre.rotation.x = -Math.PI / 2
    ombre.position.set(SOCLE.x, SOCLE.h + 0.002, SOCLE.z)
    s.add(ombre)

    // Objet : découpe 2D tournée vers le visiteur
    const holo = new THREE.Group()
    holo.position.set(SOCLE.x, 0, SOCLE.z)
    const image = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.matObjet())
    image.visible = false
    image.userData = { type: 'expo', expo }
    holo.add(image); this.cibles.push(image)
    if (principal) this.objetSocle = image
    this.chargerImage(expo.image, [image], OBJET.hMax, OBJET.lMax, (w, h) => { image.userData.hauteur = h; ombre.scale.x = Math.min(1.4, w / SOCLE.l) })
    s.add(holo)

    // Lumière d’accent douce sur le socle
    const spot = new THREE.SpotLight(0xfff8ee, 9, 8, 0.42, 1, 1.5)
    spot.position.set(SOCLE.x + face.x * 2.2 + 0.8 * face.z, H - 0.05, SOCLE.z + face.z * 2.2 + 0.8 * face.x); spot.target.position.set(SOCLE.x, 1, SOCLE.z)
    s.add(spot, spot.target)

    // Cartel : sur la face du socle tournée vers le visiteur
    const point = new THREE.Vector3(SOCLE.x, SOCLE.h - 0.08, SOCLE.z).addScaledVector(face, SOCLE.l / 2 + 0.01)
    this.ancres.push({ cle: expo.id, expo, point, normale: face.clone() })

    this.animes.push(t => {
      const h = image.userData.hauteur || 1
      const a = this.apparition < 0 ? 0 : THREE.MathUtils.smoothstep(this.apparition, 0.1, 1.1)
      image.material.opacity = a
      ombre.material.opacity = a * (0.55 - Math.sin(t * 1.1) * 0.05)
      // flottement très léger
      image.position.y = SOCLE.h + OBJET.ecart + h / 2 + Math.sin(t * 1.1) * 0.018 + (1 - a) * 0.05
      const c = this.camera.position
      holo.rotation.y = Math.atan2(c.x - holo.position.x, c.z - holo.position.z)
    })
  }

  /**
   * Deux petits panneaux sur pied, de part et d’autre de l’axe central :
   * « Silence, on regarde » et le pictogramme « touchez ». Découpes orientées vers le visiteur.
   */
  ajouterPanneaux(cx, z, ecart) {
    const defs = [
      { url: '/images/panneaux/panneau-silence.webp', x: cx - ecart, haut: 0.64, ratio: 209 / 316 },
      { url: '/images/panneaux/panneau-tactile.webp', x: cx + ecart, haut: 0.52, ratio: 190 / 281 }
    ]
    for (const d of defs) {
      const l = d.haut * d.ratio
      const mat = this.matObjet()
      const plan = new THREE.Mesh(new THREE.PlaneGeometry(l, d.haut), mat)
      plan.position.y = d.haut / 2
      plan.visible = false
      const ombre = new THREE.Mesh(new THREE.PlaneGeometry(l * 1.5, l * 0.9), new THREE.MeshBasicMaterial({ map: ombreDouce(), transparent: true, depthWrite: false, opacity: 0 }))
      ombre.rotation.x = -Math.PI / 2; ombre.position.set(d.x, 0.003, z)
      const g = new THREE.Group()
      g.position.set(d.x, 0, z)
      g.add(plan)
      this.scene.add(g, ombre)
      this.loader.load(d.url, t => {
        t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
        mat.map = t; mat.needsUpdate = true; plan.visible = true
      }, undefined, erreur => this.signalerErreurChargement(d.url, erreur, 'panneau'))
      this.cercles.push({ x: d.x, z, r: 0.34 })
      this.animes.push(() => {
        const a = this.apparition < 0 ? 0 : THREE.MathUtils.smoothstep(this.apparition, 0.2, 1.2)
        mat.opacity = a; ombre.material.opacity = a * 0.5
        const c = this.camera.position
        g.rotation.y = Math.atan2(c.x - g.position.x, c.z - g.position.z)
      })
    }
  }

  /** Chaise en bois toute simple, vide, dans le coin droit près de l’entrée (comme celle d’un gardien). */
  ajouterChaise() {
    const bois = new THREE.MeshStandardMaterial({ color: 0xb48a60, roughness: 0.7 })
    const g = new THREE.Group()
    const piece = (l, h, p, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), bois)
      m.position.set(x, y, z); m.castShadow = m.receiveShadow = true
      g.add(m)
    }
    const l = 0.44, p = 0.42, assise = 0.46, e = 0.036
    piece(l, 0.035, p, 0, assise, 0)                                            // assise
    for (const sx of [-1, 1]) {
      piece(e, assise, e, sx * (l / 2 - e / 2), assise / 2, p / 2 - e / 2)      // pieds avant
      piece(e, 0.92, e, sx * (l / 2 - e / 2), 0.46, -p / 2 + e / 2)            // pieds arrière, montants du dossier
      piece(0.02, 0.025, p - 2 * e, sx * (l / 2 - e / 2), 0.16, 0)             // barreaux latéraux
    }
    piece(l - 2 * e, 0.13, 0.022, 0, 0.8, -p / 2 + e / 2)                      // dossier
    piece(l - 2 * e, 0.04, 0.02, 0, 0.62, -p / 2 + e / 2)                      // traverse
    g.position.set(CHAISE.x, 0, CHAISE.z)
    g.rotation.y = -3 * Math.PI / 4 + 0.12                                     // tournée vers la salle
    this.scene.add(g)
    this.cercles.push(CHAISE)
  }

  /**
   * Objet accroché au mur du fond, centré en x, présenté dans un cadre-vitrine :
   * baguette en noyer, filet clair, passe-partout.
   * Boutique : vitrine lumineuse (fond blanc éclairé, baguette en chêne clair),
   * pour que la photo produit sur fond blanc se fonde dans la vitrine.
   */
  ajouterMural(expo, x, largeur = CADRE.l, mur = 'fond') {
    const s = this.scene
    const C = { ...CADRE, l: largeur }
    const vitrine = this.boutique
    const g = new THREE.Group()
    // mur du fond : x = position le long du mur ; mur droit : x = position en z
    if (mur === 'droit') { g.position.set(X, MURAL.y, x); g.rotation.y = -Math.PI / 2 }
    else g.position.set(x, MURAL.y, -Z)
    const cliquable = m => { m.userData = { type: 'expo', expo }; this.cibles.push(m); return m }

    // Passe-partout (fond du cadre), légèrement en retrait
    const fond = cliquable(new THREE.Mesh(new THREE.PlaneGeometry(C.l, C.h), vitrine
      ? new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })
      : new THREE.MeshStandardMaterial({ color: 0xf9f7f2, roughness: 1 })))
    fond.position.z = 0.012
    fond.receiveShadow = true
    g.add(fond)

    // Baguette : quatre montants biseautés en noyer + filet clair à l’intérieur
    const noyer = new THREE.MeshStandardMaterial({ color: vitrine ? 0xb98a5e : 0x4a3426, roughness: 0.55 })
    const filet = new THREE.MeshStandardMaterial({ color: 0xd9cdb8, roughness: 0.5 })
    const b = C.baguette, p = C.profondeur
    const montant = (l, e, x, y, mat, z, prof) => {
      const m = cliquable(new THREE.Mesh(new THREE.BoxGeometry(l, e, prof), mat))
      m.position.set(x, y, z); m.castShadow = true
      g.add(m)
    }
    const Lx = C.l + 2 * b, Hy = C.h + 2 * b
    montant(Lx, b, 0, (C.h + b) / 2, noyer, p / 2, p)
    montant(Lx, b, 0, -(C.h + b) / 2, noyer, p / 2, p)
    montant(b, C.h, -(C.l + b) / 2, 0, noyer, p / 2, p)
    montant(b, C.h, (C.l + b) / 2, 0, noyer, p / 2, p)
    const f = 0.012
    montant(C.l, f, 0, (C.h - f) / 2, filet, p - 0.012, 0.024)
    montant(C.l, f, 0, -(C.h - f) / 2, filet, p - 0.012, 0.024)
    montant(f, C.h - 2 * f, -(C.l - f) / 2, 0, filet, p - 0.012, 0.024)
    montant(f, C.h - 2 * f, (C.l - f) / 2, 0, filet, p - 0.012, 0.024)

    // Objet sur le passe-partout, avec son ombre portée
    const ombre = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false, alphaTest: 0.02 }))
    ombre.position.set(0.025, -0.035, 0.016)
    ombre.visible = false
    const image = cliquable(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.matObjet()))
    image.position.z = 0.04
    image.visible = false
    g.add(image)
    if (!vitrine) g.add(ombre)      // photo opaque sur fond blanc : pas d’ombre portée
    this.chargerImage(expo.image, vitrine ? [image] : [image, ombre], C.h - 2 * C.marge, C.l - 2 * C.marge, null, vitrine)

    // Verre très discret
    const verre = new THREE.Mesh(new THREE.PlaneGeometry(C.l, C.h), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.08, transparent: true, opacity: 0.05, depthWrite: false }))
    verre.position.z = p - 0.02
    g.add(verre)
    s.add(g)

    g.updateMatrixWorld()
    const monde = (lx, ly, lz) => g.localToWorld(new THREE.Vector3(lx, ly, lz))
    const normale = monde(0, 0, 1).sub(g.position)
    this.ancres.push({ cle: expo.id, expo, point: monde(0, -Hy / 2 - 0.08, 0.01), normale })

    const spot = new THREE.SpotLight(0xfff8ee, 7, 7, 0.36, 1, 1.5)
    spot.position.copy(monde(0, H - 0.05 - MURAL.y, 2.2)); spot.target.position.copy(g.position)
    s.add(spot, spot.target)

    this.animes.push(() => {
      const a = this.apparition < 0 ? 0 : THREE.MathUtils.smoothstep(this.apparition, 0.3, 1.3)
      image.material.opacity = a
      ombre.material.opacity = a * 0.16
    })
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
          const k = e.pointerType === 'touch' ? 0.005 : 0.003
          this.yaw += dx * k
          this.pitch = THREE.MathUtils.clamp(this.pitch + dy * k, -0.9, 0.9)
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
      quitte: () => { if (this.survole) { this.survole = null; this.cb.survol?.(null) } },
      key: e => {
        if (this.pause || e.target.closest?.('input, textarea, dialog')) return
        if (['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'].includes(e.code)) {
          if (e.type === 'keydown') { this.cles.add(e.code); this.cible = null; e.preventDefault() } else this.cles.delete(e.code)
        }
      },
      blur: () => this.cles.clear()
    }
    c.addEventListener('pointerdown', this.ev.down)
    c.addEventListener('pointermove', this.ev.move)
    c.addEventListener('pointerup', this.ev.up)
    c.addEventListener('pointercancel', this.ev.cancel)
    c.addEventListener('pointerleave', this.ev.quitte)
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
    const d = this.viser(e)?.object.userData
    const cle = d?.type === 'expo' ? d.expo.id : d?.type === 'porte' ? d.cle : null
    this.canvas.style.cursor = cle ? 'pointer' : d?.type === 'sol' ? 'crosshair' : 'grab'
    if (cle !== this.survole) { this.survole = cle; this.cb.survol?.(cle) }
  }

  clic(e) {
    const i = this.viser(e)
    if (!i) return
    const d = i.object.userData
    if (d.type === 'expo') this.cb.ouvrir?.(d.expo)
    else if (d.type === 'porte') this.partir(d.cible)
    else if (d.type === 'sol') {
      this.cible = new THREE.Vector3(i.point.x, OEIL, i.point.z)
      this.repere.position.set(i.point.x, 0.01, i.point.z)
      this.repere.material.opacity = 1
    }
  }

  partir(cible) {
    if (this.sortie) return
    this.sortie = cible === this.portes.suivante ? 'suivante' : true
    this.cles.clear()
    this.cb.aller?.(cible)
  }

  /* ----------------------------- Boucle ----------------------------- */
  image() {
    const dt = Math.min(this.horloge.getDelta(), 0.05)
    const t = this.horloge.elapsedTime
    const cam = this.camera

    if (this.apparition >= 0) this.apparition += dt

    const e = this.entree
    if (e.t < e.duree) {
      if (this.apparition >= 0) e.t += dt                                  // on attend le chargement
      const k = THREE.MathUtils.smootherstep(e.t, 1.0, e.duree)            // marche après l’ouverture
      cam.position.z = THREE.MathUtils.lerp(e.de, e.a, k)
      cam.position.x = 0
      if (this.battants.precedente) this.battants.precedente.cible = e.t > 0.25 ? 1 : 0
    } else if (!this.sortie) {
      this.deplacer(dt)
    }

    if (!this.pause) {
      if (this.cles.has('ArrowLeft')) this.yaw += dt * 1.6
      if (this.cles.has('ArrowRight')) this.yaw -= dt * 1.6
    }
    const v = this.vitesse.length()
    cam.position.y = OEIL + Math.sin(t * 8) * 0.012 * Math.min(v / 2, 1)
    cam.rotation.set(this.pitch, this.yaw, 0)
    cam.updateMatrixWorld()

    this.repere.material.opacity = Math.max(0, this.repere.material.opacity - dt * (this.cible ? 0.25 : 2))
    this.animerPortes(dt)
    for (const f of this.animes) f(t)
    this.renderer.render(this.scene, cam)
    this.projeterAncres()
  }

  /** Ouvre les portes : l’entrée pendant l’arrivée, la suivante quand on s’approche. */
  animerPortes(dt) {
    if (this.entree.t >= this.entree.duree) {
      for (const cle of ['suivante']) {
        const b = this.battants[cle]
        const d = Math.hypot(this.camera.position.x - b.centre.x, this.camera.position.z - b.centre.z)
        b.cible = d < 2.2 || this.sortie === cle || this.survole === cle ? 1 : 0
      }
    }
    for (const b of Object.values(this.battants)) {
      if (this.reduit) b.ouverture = b.cible
      else b.ouverture += (b.cible - b.ouverture) * Math.min(1, dt * 2.6)
      const a = b.ouverture * Math.PI * 0.55
      b.pivots[0].rotation.y = -a
      b.pivots[1].rotation.y = a
    }
  }

  /** Position à l’écran de chaque cartel, masqué s’il est caché ou de dos. */
  projeterAncres() {
    if (!this.cb.ancres) return
    const cam = this.camera.position
    const r = this.canvas.getBoundingClientRect()
    const v = new THREE.Vector3(), dir = new THREE.Vector3()
    const res = this.ancres.map(a => {
      const versCam = v.copy(cam).sub(a.point)
      const d = versCam.length()
      let visible = versCam.dot(a.normale) > 0
      v.copy(a.point).project(this.camera)
      if (v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1) visible = false
      const x = (v.x + 1) / 2 * r.width, y = (1 - v.y) / 2 * r.height
      if (visible) {
        dir.copy(a.point).sub(cam).normalize()
        this.raycaster.set(cam, dir)
        this.raycaster.far = d - 0.06
        if (this.raycaster.intersectObjects(this.obstacles, false).length) visible = false
        this.raycaster.far = Infinity
      }
      return { cle: a.cle, x, y, visible: visible && this.apparition > 0.6 && cam.z < Z - 0.3, echelle: THREE.MathUtils.clamp(4 / d, 0.78, 1.15) }
    })
    this.cb.ancres(res)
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
    let vmax = k.has('ShiftLeft') || k.has('ShiftRight') ? 3.6 : 1.9

    if (voulu.lengthSq() === 0 && this.cible) {
      const d = new THREE.Vector3().subVectors(this.cible, this.camera.position).setY(0)
      if (d.length() < 0.12) this.cible = null
      else { voulu.copy(d.normalize()); vmax = Math.min(1.9, d.length() * 3 + 0.4) }
    }
    if (voulu.lengthSq() > 0) voulu.normalize().multiplyScalar(vmax)
    this.vitesse.lerp(voulu, Math.min(1, dt * 7))

    const p = this.camera.position
    p.x += this.vitesse.x * dt
    p.z += this.vitesse.z * dt
    this.collisions(p)
  }

  collisions(p) {
    const m = 0.4, marge = PORTE.l / 2 - 0.22
    const dansPorteSuiv = Math.abs(p.z - PORTE.z) < marge
    const dansPortePrec = Math.abs(p.x) < marge
    // Dans un couloir : on reste dans son axe
    if (p.x > X - m && dansPorteSuiv) p.z = THREE.MathUtils.clamp(p.z, PORTE.z - marge, PORTE.z + marge)
    if (p.z > Z - m && dansPortePrec) p.x = THREE.MathUtils.clamp(p.x, -marge, marge)
    p.x = THREE.MathUtils.clamp(p.x, -X + m, dansPorteSuiv ? X + 1 : X - m)
    p.z = THREE.MathUtils.clamp(p.z, -Z + m, dansPortePrec ? Z + 1 : Z - m)
    const ronds = this.aSocle ? [{ x: SOCLE.x, z: SOCLE.z, r: SOCLE.l / 2 + 0.4 }, ...this.cercles] : this.cercles
    for (const o of ronds) {
      const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz)
      if (d < o.r) { p.x = o.x + (dx / (d || 1)) * o.r; p.z = o.z + (dz / (d || 1)) * o.r; this.cible = null }
    }
    if (p.x > X + 0.35) this.partir(this.portes.suivante)
    if (p.z > Z + 0.35) this.partir(this.portes.precedente)
  }

  /* ----------------------------- Divers ----------------------------- */
  redimensionner() {
    const el = this.canvas.parentElement
    const w = el.clientWidth, h = el.clientHeight
    const ratio = w / h
    this.renderer.setSize(w, h, false)
    this.camera.aspect = ratio
    // Portrait : champ plus large et point de départ un peu en retrait
    this.camera.fov = ratio < 0.8 ? 74 : ratio < 1.2 ? 62 : 52
    this.camera.updateProjectionMatrix()
    this.depart = ratio < 0.8 ? Z - 0.7 : ratio < 1.2 ? Z - 1.1 : Z - 1.6
    if (this.entree && this.entree.t === 0) this.entree.a = this.depart
    if (!this.entree || this.entree.t === 0) this.pitch = ratio < 0.8 ? -0.1 : -0.02
  }

  detruire() {
    this.renderer.setAnimationLoop(null)
    this.ro?.disconnect()
    const c = this.canvas
    c.removeEventListener('pointerdown', this.ev.down)
    c.removeEventListener('pointermove', this.ev.move)
    c.removeEventListener('pointerup', this.ev.up)
    c.removeEventListener('pointercancel', this.ev.cancel)
    c.removeEventListener('pointerleave', this.ev.quitte)
    window.removeEventListener('keydown', this.ev.key)
    window.removeEventListener('keyup', this.ev.key)
    window.removeEventListener('blur', this.ev.blur)
    this.scene.traverse(o => {
      o.geometry?.dispose()
      const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
      for (const m of ms) { m.map?.dispose(); m.dispose() }
    })
    this.renderer.dispose()
  }
}
