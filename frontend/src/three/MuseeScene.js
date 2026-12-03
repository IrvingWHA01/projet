/**
 * CHRONOS — Salle du musée en 3D à la première personne (three.js)
 * ----------------------------------------------------------------
 * Une salle = un volume de 12 × 14 m, hauteur 4,6 m :
 *   - mur du fond : fenêtres + porte vers la salle suivante
 *   - mur d’entrée : porte vers la salle précédente
 *   - socle central : hologramme flottant (emplacement « socle »)
 *   - murs gauche / droit : panneaux bleus (« murGauche », « murDroit »)
 *
 * Commandes : glisser pour regarder, ZQSD / WASD / flèches pour marcher,
 * clic sur une œuvre pour l’examiner, clic sur le sol pour s’y rendre,
 * franchir une porte pour changer de salle.
 */
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const L = 12, P = 14, H = 4.6
const X = L / 2, Z = P / 2
const OEIL = 1.65
const BLEU = 0x2343c0
const PORTE_SUIVANTE_X = 3.4
const PORTE_L = 1.9, PORTE_H = 2.9
const SOCLE = { x: 0, z: -1, l: 1.3, h: 1.1 }

/* ------------------------------------------------------------------ */
/* Textures dessinées dans un canvas                                    */
/* ------------------------------------------------------------------ */
function canvasTexture(w, h, dessiner, { repeat } = {}) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  dessiner(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat) }
  return t
}

const terrazzo = () => canvasTexture(1024, 1024, (g, w, h) => {
  g.fillStyle = '#ccb5a4'; g.fillRect(0, 0, w, h)
  const couleurs = ['#b8a090', '#9a8679', '#efe5da', '#c9ab9b', '#a3958c', '#e2cfc0']
  for (let i = 0; i < 14000; i++) {
    g.fillStyle = couleurs[i % couleurs.length]
    g.globalAlpha = 0.45 + Math.random() * 0.5
    const r = Math.random() < 0.97 ? 0.6 + Math.random() * 1.6 : 2 + Math.random() * 3
    g.beginPath(); g.arc(Math.random() * w, Math.random() * h, r, 0, Math.PI * 2); g.fill()
  }
}, { repeat: [L / 3, P / 3] })

const ciel = () => canvasTexture(2048, 256, (g, w, h) => {
  const d = g.createLinearGradient(0, 0, 0, h)
  d.addColorStop(0, '#bfdff4'); d.addColorStop(1, '#eef8fc')
  g.fillStyle = d; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 26; i++) {
    const x = (i / 26) * w + Math.random() * 60, y = h * (0.55 + Math.random() * 0.4), r = 50 + Math.random() * 60
    const v = g.createRadialGradient(x, y, 0, x, y, r)
    const c = ['#5f8f3f', '#7fae4d', '#93be5c', '#4d7a35'][i % 4]
    v.addColorStop(0, c); v.addColorStop(0.7, c + 'cc'); v.addColorStop(1, c + '00')
    g.fillStyle = v; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill()
  }
})

const halo = couleur => canvasTexture(256, 256, (g, w) => {
  const d = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
  d.addColorStop(0, couleur); d.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = d; g.fillRect(0, 0, w, w)
})

/** Étiquette : texte sur fond arrondi (ou transparent), avec un « + » cerclé. */
function etiquette(texte, { fond = '#f5efe4', couleur = '#1a2440', plus = true, largeur = 1024, hauteur = 128 } = {}) {
  return canvasTexture(largeur, hauteur, (g, w, h) => {
    if (fond) {
      g.fillStyle = fond
      g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, h / 2 - 4); g.fill()
    }
    let taille = h * 0.42
    const place = w - (plus ? h * 1.6 : h * 0.8)
    do { g.font = `700 ${taille}px Arial, Helvetica, sans-serif`; taille -= 2 } while (g.measureText(texte).width > place && taille > 12)
    const tw = g.measureText(texte).width
    const total = tw + (plus ? h * 0.55 : 0)
    const x0 = (w - total) / 2
    g.fillStyle = couleur; g.textBaseline = 'middle'
    g.fillText(texte, x0, h / 2 + 2)
    if (plus) {
      const cx = x0 + tw + h * 0.32, r = h * 0.17
      g.strokeStyle = couleur; g.lineWidth = h * 0.035
      g.beginPath(); g.arc(cx, h / 2, r, 0, Math.PI * 2); g.stroke()
      g.beginPath(); g.moveTo(cx - r * 0.5, h / 2); g.lineTo(cx + r * 0.5, h / 2)
      g.moveTo(cx, h / 2 - r * 0.5); g.lineTo(cx, h / 2 + r * 0.5); g.stroke()
    }
  })
}

const libelle = e => `${e.annee} · ${e.titre}`

/** Matériau « hologramme » : teinte cyan et lignes de balayage, en suivant la transparence de l’image. */
function materiauHologramme() {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: null }, temps: { value: 0 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D map; uniform float temps; varying vec2 vUv;
      void main() {
        vec4 c = texture2D(map, vUv);
        if (c.a < 0.04) discard;
        float ligne = 0.78 + 0.22 * step(0.5, fract(vUv.y * 110.0 - temps * 1.5));
        float scintille = 0.94 + 0.06 * sin(temps * 23.0);
        vec3 teinte = mix(c.rgb, vec3(0.42, 0.93, 1.0), 0.38) * ligne * scintille + vec3(0.03, 0.12, 0.16);
        gl_FragColor = vec4(teinte, c.a * 0.9);
        #include <colorspace_fragment>
      }`
  })
}

/* ------------------------------------------------------------------ */
export class MuseeScene {
  constructor(canvas, { salle, expos, precedente, suivante, libellePrecedente, libelleSuivante, reduit, callbacks }) {
    this.canvas = canvas
    this.cb = callbacks
    this.reduit = reduit
    this.cibles = []
    this.animes = []
    this.cles = new Set()
    this.pause = false
    this.sortie = false
    this.yaw = 0
    this.pitch = -0.04
    this.vitesse = new THREE.Vector3()
    this.cible = null
    this.survole = null
    this.horloge = new THREE.Clock()
    this.portes = { precedente, suivante }

    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }))
    r.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    r.outputColorSpace = THREE.SRGBColorSpace
    r.toneMapping = THREE.ACESFilmicToneMapping
    r.toneMappingExposure = 0.92
    r.shadowMap.enabled = true
    r.shadowMap.type = THREE.PCFSoftShadowMap

    const s = (this.scene = new THREE.Scene())
    s.background = new THREE.Color(0xece7df)
    const pmrem = new THREE.PMREMGenerator(r)
    s.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    s.environmentIntensity = 0.35
    pmrem.dispose()

    this.camera = new THREE.PerspectiveCamera(68, 1, 0.05, 80)
    this.camera.rotation.order = 'YXZ'

    this.chargeur = new THREE.LoadingManager(() => this.cb.charge?.())
    this.loader = new THREE.TextureLoader(this.chargeur)

    this.construireSalle(precedente, suivante, libellePrecedente, libelleSuivante)
    for (const { place, expo } of expos) {
      if (place === 'socle') this.ajouterSocle(expo)
      else this.ajouterPanneau(expo, place === 'murGauche' ? -1 : 1)
    }
    if (!expos.length) this.cb.charge?.()

    // Entrée dans la salle : on part du seuil de la porte et on avance.
    this.entree = { t: 0, duree: reduit ? 0 : 1.9, de: Z + 0.6, a: Z - 2.4 }
    this.camera.position.set(0, OEIL, this.entree.duree ? this.entree.de : this.entree.a)

    this.raycaster = new THREE.Raycaster()
    this.pointeur = new THREE.Vector2()
    this.brancherEvenements()
    this.redimensionner()
    this.ro = new ResizeObserver(() => this.redimensionner())
    this.ro.observe(canvas.parentElement)
    r.setAnimationLoop(() => this.image())
  }

  /* ----------------------------- Construction ----------------------------- */
  construireSalle(precedente, suivante, libPrec, libSuiv) {
    const s = this.scene
    const mur = new THREE.MeshStandardMaterial({ color: 0xebe4d8, roughness: 0.93 })
    const blanc = new THREE.MeshStandardMaterial({ color: 0xf7f4ee, roughness: 0.9 })
    const bleu = new THREE.MeshStandardMaterial({ color: BLEU, roughness: 0.45 })

    // Sol en terrazzo poli
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(L, P), new THREE.MeshStandardMaterial({ map: terrazzo(), roughness: 0.32 }))
    sol.rotation.x = -Math.PI / 2
    sol.receiveShadow = true
    sol.userData = { type: 'sol' }
    s.add(sol); this.cibles.push(sol)

    // Plafond + poutres
    const plafond = new THREE.Mesh(new THREE.PlaneGeometry(L, P), blanc)
    plafond.rotation.x = Math.PI / 2; plafond.position.y = H
    s.add(plafond)
    for (let x = -X + 1; x < X; x += 1.45) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, P), blanc)
      p.position.set(x, H - 0.16, 0); p.castShadow = true
      s.add(p)
    }

    // Murs latéraux
    for (const sens of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(P, H), mur)
      m.position.set(sens * X, H / 2, 0); m.rotation.y = -sens * Math.PI / 2
      m.receiveShadow = true
      s.add(m)
      const plinthe = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, P), blanc)
      plinthe.position.set(sens * (X - 0.02), 0.06, 0)
      s.add(plinthe)
    }

    // Mur du fond : porte suivante + bandeau de fenêtres
    const fond = new THREE.Shape([new THREE.Vector2(-X, 0), new THREE.Vector2(X, 0), new THREE.Vector2(X, H), new THREE.Vector2(-X, H)])
    fond.holes.push(this.rectangle(PORTE_SUIVANTE_X - PORTE_L / 2, 0, PORTE_L, PORTE_H))
    fond.holes.push(this.rectangle(-X + 0.6, 3.5, L - 1.2, 0.8))
    const murFond = new THREE.Mesh(new THREE.ShapeGeometry(fond), mur)
    murFond.position.z = -Z; murFond.receiveShadow = true
    s.add(murFond)
    const vitre = new THREE.Mesh(new THREE.PlaneGeometry(L, 1.2), new THREE.MeshBasicMaterial({ map: ciel(), toneMapped: false }))
    vitre.position.set(0, 3.9, -Z - 0.06)
    s.add(vitre)
    for (let x = -X + 0.6; x <= X - 0.6 + 0.01; x += (L - 1.2) / 8) {
      const montant = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.8, 0.1), blanc)
      montant.position.set(x, 3.9, -Z)
      s.add(montant)
    }

    // Mur d’entrée : porte précédente
    const entree = new THREE.Shape([new THREE.Vector2(-X, 0), new THREE.Vector2(X, 0), new THREE.Vector2(X, H), new THREE.Vector2(-X, H)])
    entree.holes.push(this.rectangle(-PORTE_L / 2, 0, PORTE_L, PORTE_H))
    const murEntree = new THREE.Mesh(new THREE.ShapeGeometry(entree), mur)
    murEntree.rotation.y = Math.PI; murEntree.position.z = Z
    s.add(murEntree)

    this.ajouterPorte({ x: PORTE_SUIVANTE_X, z: -Z, sens: -1, cible: suivante, texte: `${libSuiv} →` }, bleu)
    this.ajouterPorte({ x: 0, z: Z, sens: 1, cible: precedente, texte: `← ${libPrec}` }, bleu)

    // Lumières
    s.add(new THREE.HemisphereLight(0xfff6e8, 0xb9a392, 0.75))
    const soleil = new THREE.DirectionalLight(0xffe9c4, 2.6)
    soleil.position.set(5, 11, -13)
    soleil.castShadow = true
    soleil.shadow.mapSize.set(2048, 2048)
    Object.assign(soleil.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 })
    soleil.shadow.bias = -0.0004
    soleil.shadow.radius = 5
    s.add(soleil)
    const lampe = new THREE.PointLight(0xfff4e2, 7, 9, 1.6)
    lampe.position.set(SOCLE.x, 3.6, SOCLE.z)
    s.add(lampe)

    // Repère de destination (clic sur le sol)
    this.repere = new THREE.Mesh(
      new THREE.RingGeometry(0.16, 0.22, 40),
      new THREE.MeshBasicMaterial({ color: BLEU, transparent: true, opacity: 0, depthWrite: false })
    )
    this.repere.rotation.x = -Math.PI / 2; this.repere.position.y = 0.01
    s.add(this.repere)
  }

  rectangle(x, y, w, h) {
    return new THREE.Path([new THREE.Vector2(x, y), new THREE.Vector2(x, y + h), new THREE.Vector2(x + w, y + h), new THREE.Vector2(x + w, y)])
  }

  ajouterPorte({ x, z, sens, cible, texte }, bleu) {
    const s = this.scene
    const groupe = new THREE.Group()
    groupe.position.set(x, 0, z)
    if (sens === 1) groupe.rotation.y = Math.PI
    // Encadrement bleu
    const e = 0.2
    for (const cote of [-1, 1]) {
      const montant = new THREE.Mesh(new THREE.BoxGeometry(e, PORTE_H + e, 0.36), bleu)
      montant.position.set(cote * (PORTE_L / 2 + e / 2), (PORTE_H + e) / 2, 0)
      montant.castShadow = true
      groupe.add(montant)
    }
    const linteau = new THREE.Mesh(new THREE.BoxGeometry(PORTE_L + 2 * e, e, 0.36), bleu)
    linteau.position.set(0, PORTE_H + e / 2, 0)
    groupe.add(linteau)
    // Couloir lumineux derrière l’ouverture (aperçu de la salle voisine)
    const couloir = new THREE.Mesh(
      new THREE.BoxGeometry(PORTE_L, PORTE_H, 2.6),
      new THREE.MeshStandardMaterial({ color: 0xfff7ea, emissive: 0xfff0d6, emissiveIntensity: 0.6, side: THREE.BackSide, roughness: 1 })
    )
    couloir.position.set(0, PORTE_H / 2, -1.3)
    couloir.userData = { type: 'porte', cible }
    groupe.add(couloir)
    this.cibles.push(couloir)
    // Panneau indicateur
    const panneau = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 0.44),
      new THREE.MeshBasicMaterial({ map: etiquette(texte, { fond: '#2343c0', couleur: '#ffffff', plus: false }), transparent: true, toneMapped: false })
    )
    panneau.position.set(0, PORTE_H + e + 0.28, 0.2)
    panneau.userData = { type: 'porte', cible }
    groupe.add(panneau)
    this.cibles.push(panneau)
    s.add(groupe)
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
    const bleu = new THREE.MeshStandardMaterial({ color: BLEU, roughness: 0.42 })
    const socle = new THREE.Mesh(new THREE.BoxGeometry(SOCLE.l, SOCLE.h, SOCLE.l), bleu)
    socle.position.set(SOCLE.x, SOCLE.h / 2, SOCLE.z)
    socle.castShadow = socle.receiveShadow = true
    socle.userData = { type: 'expo', expo }
    s.add(socle); this.cibles.push(socle)

    const ombre = new THREE.Mesh(
      new THREE.PlaneGeometry(1.05, 1.05),
      new THREE.MeshBasicMaterial({ map: halo('rgba(5,15,60,0.55)'), transparent: true, depthWrite: false })
    )
    ombre.rotation.x = -Math.PI / 2
    ombre.position.set(SOCLE.x, SOCLE.h + 0.004, SOCLE.z)
    s.add(ombre)

    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 0.2),
      new THREE.MeshBasicMaterial({ map: etiquette(libelle(expo)), transparent: true, toneMapped: false })
    )
    plaque.position.set(SOCLE.x, SOCLE.h - 0.28, SOCLE.z + SOCLE.l / 2 + 0.005)
    plaque.userData = { type: 'expo', expo }
    s.add(plaque); this.cibles.push(plaque)

    // Hologramme : image plate, toujours tournée vers le visiteur
    const holo = new THREE.Group()
    holo.position.set(SOCLE.x, 0, SOCLE.z)
    const image = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      expo.concept
        ? materiauHologramme()
        : new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.04, toneMapped: false, side: THREE.DoubleSide })
    )
    image.visible = false
    image.userData = { type: 'expo', expo }
    holo.add(image); this.cibles.push(image)
    this.chargerImage(expo.image, image, 1.6, 2.5)

    if (expo.concept) {
      const lueur = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo('rgba(70,230,255,0.55)'), blending: THREE.AdditiveBlending, depthWrite: false }))
      lueur.scale.set(2.6, 2.6, 1)
      holo.add(lueur)
      const faisceau = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.32, 1, 40, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x6ff0ff, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
      )
      s.add(faisceau)
      faisceau.position.set(SOCLE.x, 0, SOCLE.z)
      this.animes.push(t => {
        const h = image.userData.hauteur || 1.5
        image.material.uniforms.temps.value = t
        lueur.position.copy(image.position)
        faisceau.scale.y = image.position.y - h / 2 - SOCLE.h + 0.1
        faisceau.position.y = SOCLE.h + faisceau.scale.y / 2
      })
    }

    this.animes.push(t => {
      const h = image.userData.hauteur || 1.5
      image.position.y = SOCLE.h + 0.28 + h / 2 + Math.sin(t * 1.3) * 0.07
      const c = this.camera.position
      holo.rotation.y = Math.atan2(c.x - holo.position.x, c.z - holo.position.z)
      const cibleEchelle = this.survole?.expo === expo ? 1.06 : 1
      holo.scale.setScalar(THREE.MathUtils.lerp(holo.scale.x, cibleEchelle, 0.15))
      ombre.scale.setScalar(1 - Math.sin(t * 1.3) * 0.06)
    })
    s.add(holo)
  }

  ajouterPanneau(expo, sens) {
    const s = this.scene
    const groupe = new THREE.Group()
    groupe.position.set(sens * (X - 0.01), 2.15, -1)
    groupe.rotation.y = -sens * Math.PI / 2

    const fond = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 2.4, 0.08),
      new THREE.MeshStandardMaterial({
        color: expo.concept ? 0x0f2350 : BLEU,
        roughness: 0.5,
        emissive: expo.concept ? 0x0b5a7a : 0x000000,
        emissiveIntensity: expo.concept ? 0.35 : 0
      })
    )
    fond.position.z = 0.04
    fond.castShadow = true
    fond.userData = { type: 'expo', expo }
    groupe.add(fond); this.cibles.push(fond)

    if (expo.concept) {
      const cadre = new THREE.Mesh(
        new THREE.PlaneGeometry(3.55, 2.55),
        new THREE.MeshBasicMaterial({ map: halo('rgba(80,235,255,0.6)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
      )
      cadre.position.z = 0.001
      cadre.scale.set(1.25, 1.35, 1)
      groupe.add(cadre)
    }

    const image = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.04, toneMapped: false })
    )
    image.visible = false
    image.position.set(0, 0.17, 0.09)
    image.userData = { type: 'expo', expo }
    groupe.add(image); this.cibles.push(image)
    this.chargerImage(expo.image, image, 1.75, 3.0)

    const legende = new THREE.Mesh(
      new THREE.PlaneGeometry(3.1, 0.3),
      new THREE.MeshBasicMaterial({ map: etiquette(libelle(expo), { fond: null, couleur: '#ffffff' }), transparent: true, toneMapped: false })
    )
    legende.position.set(0, -0.93, 0.09)
    legende.userData = { type: 'expo', expo }
    groupe.add(legende); this.cibles.push(legende)

    this.animes.push(() => {
      const z = this.survole?.expo === expo ? 0.12 : 0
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
        this.glisse = { x: e.clientX, y: e.clientY, depl: 0, type: e.pointerType }
      },
      move: e => {
        if (this.glisse) {
          const dx = e.clientX - this.glisse.x, dy = e.clientY - this.glisse.y
          this.glisse.depl += Math.abs(dx) + Math.abs(dy)
          this.glisse.x = e.clientX; this.glisse.y = e.clientY
          const k = e.pointerType === 'touch' ? 0.006 : 0.0038
          this.yaw += dx * k
          this.pitch = THREE.MathUtils.clamp(this.pitch + dy * k, -1.15, 1.15)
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
    c.addEventListener('pointercancel', () => { this.glisse = null })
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
      texte: actif.type === 'expo' ? `${libelle(actif.expo)} — cliquer pour examiner` : 'Franchir la porte'
    } : null)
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
    this.sortie = true
    this.cles.clear()
    this.cb.aller?.(cible)
  }

  /* ----------------------------- Boucle ----------------------------- */
  image() {
    const dt = Math.min(this.horloge.getDelta(), 0.05)
    const t = this.horloge.elapsedTime
    const cam = this.camera

    if (this.entree.t < this.entree.duree) {
      this.entree.t += dt
      const k = 1 - Math.pow(1 - Math.min(this.entree.t / this.entree.duree, 1), 3)
      cam.position.z = THREE.MathUtils.lerp(this.entree.de, this.entree.a, k)
    } else if (!this.sortie) {
      this.deplacer(dt)
    }

    if (this.cles.has('ArrowLeft')) this.yaw += dt * 1.8
    if (this.cles.has('ArrowRight')) this.yaw -= dt * 1.8
    cam.rotation.set(this.pitch, this.yaw, 0)
    // Léger balancement de la marche
    const v = this.vitesse.length()
    cam.position.y = OEIL + Math.sin(t * 9) * 0.025 * Math.min(v / 2.5, 1)

    this.repere.material.opacity = Math.max(0, this.repere.material.opacity - dt * (this.cible ? 0.2 : 2))
    for (const f of this.animes) f(t)
    this.renderer.render(this.scene, cam)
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
    let vmax = k.has('ShiftLeft') || k.has('ShiftRight') ? 5.2 : 2.8

    if (voulu.lengthSq() === 0 && this.cible) {
      const d = new THREE.Vector3().subVectors(this.cible, this.camera.position).setY(0)
      if (d.length() < 0.15) this.cible = null
      else { voulu.copy(d.normalize()); vmax = Math.min(2.6, d.length() * 3 + 0.6) }
    }
    if (voulu.lengthSq() > 0) voulu.normalize().multiplyScalar(vmax)
    this.vitesse.lerp(voulu, Math.min(1, dt * 9))

    const p = this.camera.position
    p.x += this.vitesse.x * dt
    p.z += this.vitesse.z * dt
    this.collisions(p)
  }

  collisions(p) {
    const m = 0.45
    const dansPorteSuiv = Math.abs(p.x - PORTE_SUIVANTE_X) < PORTE_L / 2 - 0.25
    const dansPortePrec = Math.abs(p.x) < PORTE_L / 2 - 0.25
    const zMin = dansPorteSuiv ? -Z - 1.0 : -Z + m
    const zMax = dansPortePrec ? Z + 1.0 : Z - m
    p.z = THREE.MathUtils.clamp(p.z, zMin, zMax)
    if (p.z < -Z + m) p.x = THREE.MathUtils.clamp(p.x, PORTE_SUIVANTE_X - PORTE_L / 2 + 0.25, PORTE_SUIVANTE_X + PORTE_L / 2 - 0.25)
    else if (p.z > Z - m) p.x = THREE.MathUtils.clamp(p.x, -PORTE_L / 2 + 0.25, PORTE_L / 2 - 0.25)
    else p.x = THREE.MathUtils.clamp(p.x, -X + m, X - m)
    // Contourner le socle
    const dx = p.x - SOCLE.x, dz = p.z - SOCLE.z, r = SOCLE.l / 2 + 0.5
    const d = Math.hypot(dx, dz)
    if (d < r) { p.x = SOCLE.x + (dx / (d || 1)) * r; p.z = SOCLE.z + (dz / (d || 1)) * r; this.cible = null }
    // Franchir une porte
    if (p.z < -Z - 0.35) this.partir(this.portes.suivante)
    if (p.z > Z + 0.35) this.partir(this.portes.precedente)
  }

  /* ----------------------------- Divers ----------------------------- */
  redimensionner() {
    const el = this.canvas.parentElement
    const w = el.clientWidth, h = el.clientHeight
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.fov = w / h < 0.8 ? 80 : 68
    this.camera.updateProjectionMatrix()
  }

  detruire() {
    this.renderer.setAnimationLoop(null)
    this.ro?.disconnect()
    const c = this.canvas
    c.removeEventListener('pointerdown', this.ev.down)
    c.removeEventListener('pointermove', this.ev.move)
    c.removeEventListener('pointerup', this.ev.up)
    window.removeEventListener('keydown', this.ev.key)
    window.removeEventListener('keyup', this.ev.key)
    window.removeEventListener('blur', this.ev.blur)
    this.scene.traverse(o => {
      o.geometry?.dispose()
      const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
      for (const m of ms) { m.map?.dispose(); m.uniforms?.map?.value?.dispose(); m.dispose() }
    })
    this.scene.environment?.dispose()
    this.renderer.dispose()
  }
}
