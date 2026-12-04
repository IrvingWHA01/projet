/**
 * CHRONOS — Boutique du musée : lecture des fiches Decathlon
 * ----------------------------------------------------------
 * Les deux fichiers fournis par le défi (public/data/decathlon/*.json) sont lus
 * tels quels, puis traduits en un modèle commun. Rien n’est recopié à la main :
 * tailles, poids, réglages et garanties sont extraits du texte des fiches.
 *
 * Le « profil » de la page (caméléon) est décidé ici, à partir des données :
 * un produit de matériel, pour pratiquants confirmés, riche en caractéristiques,
 * reçoit une page technique ; un matériel simple à régler, une page « équilibre » ;
 * un textile simple, une page essentielle.
 */

export const PRODUITS = [
  { id: 'chaussettes', fichier: '/data/decathlon/chaussettes.json', court: 'Chaussettes RS 100' },
  { id: 'velo', fichier: '/data/decathlon/velo.json', court: 'Gravel GRVL AF' },
  // Troisième produit ajouté par l’équipe (le défi l’autorise), relevé sur decathlon.fr
  { id: 'raquette', fichier: '/data/decathlon/raquette.json', court: 'Raquette TR500' }
]

const cache = new Map()

/** Charge et adapte un produit (une seule fois par visite). */
export function chargerProduit(id) {
  const ref = PRODUITS.find(p => p.id === id)
  if (!ref) return Promise.resolve(null)
  if (!cache.has(id)) {
    cache.set(id, fetch(ref.fichier).then(r => {
      if (!r.ok) throw new Error(`Fiche introuvable : ${ref.fichier}`)
      return r.json()
    }).then(brut => adapter(id, brut)))
  }
  return cache.get(id)
}
export const chargerTout = () => Promise.all(PRODUITS.map(p => chargerProduit(p.id)))

/* ------------------------------ Outils de lecture ------------------------------ */

const nombre = s => parseFloat(String(s).replace(',', '.'))
/** Texte propre : espaces avant la ponctuation, apostrophes droites, point final manquant. */
const net = (s, point = false) => {
  const t = String(s ?? '').replace(/[ \t]+/g, ' ').replace(/ +([,.;])/g, '$1').replace(/(\p{L})'(\p{L})/gu, '$1’$2')
    .replace(/(\d) ?cm2\b/g, '$1 cm²').replace(/(\d)(cm|mm)\b/g, '$1 $2').replace(/\bMaitris/g, 'Maîtris').replace(/\bEviter\b/g, 'Éviter').trim()
  return point && t && !/[.!?…]$/.test(t) ? t + '.' : t
}
const sansHtml = s => net(String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '))
/** Image du CDN Decathlon, redimensionnée côté serveur. */
export const image = (url, taille = 800) => `${url}?f=${taille}x${taille}&format=auto`

/** Bloc de texte d’une fonctionnalité dont le titre contient `mot`. */
function bloc(brut, mot) {
  const f = (brut.functionalities ?? []).find(x => x.functionalityTitle.toUpperCase().includes(mot.toUpperCase()))
  return f?.functionalityValue ?? ''
}

/**
 * Valeurs par taille dans un texte de la forme « XS - 400 mm », « M/L - 172,5 mm »,
 * « XS/S : 300 mm » ou « XS : 154 - 165 cm ». Retourne { XS: '400 mm', … }.
 * `apres` limite la lecture aux lignes qui suivent une phrase donnée.
 */
function parTaille(texte, apres = null) {
  let t = texte
  if (apres) { const i = t.indexOf(apres); if (i < 0) return {}; t = t.slice(i + apres.length) }
  const res = {}
  for (const ligne of t.split('\n')) {
    const m = ligne.match(/^\s*((?:XXL|XL|XS|S|M|L)(?:\/(?:XXL|XL|XS|S|M|L))*)\s*[-:]\s*(.+?)\s*$/)
    if (!m) { if (Object.keys(res).length) break; else continue }
    for (const taille of m[1].split('/')) res[taille] = m[2]
  }
  return res
}

/** Caractéristiques « structurées » : { 'niveau de pratique': ['débutant', …], … } */
function structure(brut) {
  const res = {}
  for (const s of brut.structurationValues ?? []) {
    const k = s.structurationTypeLabel.trim()
    const v = s.structurationValueLabel.trim()
    if (/non concerné/i.test(v)) continue
    ;(res[k] ??= []).includes(v) || res[k].push(v)
  }
  return res
}

/* ------------------------------ Profil caméléon ------------------------------ */

/**
 * Score de « technicité » calculé sur les données (sur 7) :
 *   0 à 2 → page essentielle · 3 à 5 → page équilibre · 6 et plus → page technique.
 * Chaque critère est gardé pour pouvoir expliquer le choix au visiteur.
 */
export function profil(brut) {
  const s = structure(brut)
  const criteres = [
    { ok: brut.parentProductNatureLabel === 'MATERIEL', poids: 2, texte: 'c’est du matériel, pas un vêtement' },
    { ok: (s['niveau de pratique'] ?? []).some(v => /confirm|expert/i.test(v)), poids: 2, texte: 'il vise des pratiquants confirmés' },
    { ok: (brut.functionalities ?? []).length >= 6, poids: 1, texte: `${(brut.functionalities ?? []).length} rubriques techniques` },
    { ok: nombre(brut.communicationWeight) > 3, poids: 1, texte: `il pèse ${brut.communicationWeight}` },
    { ok: (brut.models?.[0]?.skus ?? []).length > 4, poids: 1, texte: 'plusieurs tailles à bien choisir' }
  ]
  const score = criteres.reduce((n, c) => n + (c.ok ? c.poids : 0), 0)
  const type = score >= 6 ? 'technique' : score >= 3 ? 'equilibre' : 'essentiel'
  return { type, score, raisons: criteres.filter(c => c.ok).map(c => c.texte) }
}

/* ------------------------------ Adaptateur ------------------------------ */

function adapter(id, brut) {
  const s = structure(brut)
  const modeles = (brut.models ?? []).map(m => ({
    id: m.modelId,
    nom: m.webLabel,
    couleur: { nom: m.colors?.[0]?.colorLabel ?? '', hexa: m.colors?.[0]?.colorHexa ?? '#999999' },
    composition: String(m.composition ?? '').replace(/(\d+)\.0%/g, '$1 %').replace(/(\d+)\.(\d)%/g, '$1,$2 %'),
    images: (m.medias?.images?.product ?? []).map(i => i.url),
    url: `https://www.decathlon.fr/${m.url}`,
    piecesUrl: m.sparePartsUrl ? `https://www.decathlon.fr/${m.sparePartsUrl}` : null,
    tailles: (m.skus ?? []).map(k => ({
      taille: k.size,
      dispo: !!k.availability,
      enLigne: !!k.availableOnline,
      magasins: (k.availableInStores ?? []).length
    })),
    delai: m.leadTimes?.[0]?.values?.[0]?.id ?? null
  }))
  // Le modèle mis en avant : le premier qui est disponible en ligne
  const principal = modeles.findIndex(m => m.tailles.some(t => t.enLigne))

  const garantie = String(brut.guarantee ?? '').split('\n')
  const climat = brut.climateImpactKgCO2e
  const p = {
    id,
    brut,
    profil: profil(brut),
    nom: net(brut.webLabel).replace(/\brs (\d)/i, 'RS $1'),
    court: PRODUITS.find(x => x.id === id)?.court ?? brut.webLabel,   // nom court pour les cartels
    marque: brut.brandLabel,
    nature: brut.natureLabel,
    accroche: net((brut.catchline ?? '').split('\n')[0]),
    accrocheSuite: net((brut.catchline ?? '').split('\n').slice(1).join(' ')),
    concuPour: sansHtml(brut.designedFor),
    note: brut.reviews?.notation ?? null,
    nbAvis: brut.reviews?.count ?? 0,
    poids: brut.communicationWeight,
    benefices: (brut.productBenefits ?? []).map(b => ({ titre: net(b.productBenefitLabel), texte: net(b.productBenefitValue, true) })),
    rubriques: (brut.functionalities ?? []).map(f => ({ titre: f.functionalityTitle, texte: net(f.functionalityValue) })),
    caracteristiques: s,
    entretien: (brut.careInstructions ?? []).map(c => c.name),
    symboles: (brut.careSymbols ?? []).map(c => c.careSymbolLabel),
    tests: brut.labTests ?? '',
    rangement: brut.storageAdv ?? null,
    restriction: brut.usageRestriction ?? null,
    garantie: { annees: nombre(garantie[0]) || null, detail: garantie.slice(1).join(' ').trim() || null },
    sports: (brut.sports ?? []).map(x => x.sportLabel),
    notice: brut.notice ?? null,
    climat: climat ? { total: nombre(climat.total), usage: nombre(climat.use), transport: nombre(climat.transport), finDeVie: nombre(climat.endOfLife) } : null,
    modeles,
    principal: Math.max(0, principal)
  }

  if (id === 'velo') {
    const pneus = bloc(brut, 'PNEUS')
    const taille = parTaille(bloc(brut, 'CHOISIR LA TAILLE'))
    p.velo = {
      // XS : 154 - 165 cm  →  { XS: { min: 154, max: 165 } }
      gabarits: Object.fromEntries(Object.entries(taille).map(([k, v]) => {
        const [a, b] = v.match(/\d+/g).map(Number)
        return [k, { min: a, max: b }]
      })),
      cintre: parTaille(bloc(brut, 'CINTRE'), 'Largeur du cintre selon les tailles de vélo'),
      potence: parTaille(bloc(brut, 'CINTRE'), 'Longueur de potence selon la taille du vélo'),
      manivelle: parTaille(bloc(brut, 'TRANSMISSION'), 'Longueur de manivelle'),
      tige: parTaille(bloc(brut, 'POSITION'), 'Hauteur'),
      poids: parTaille(bloc(brut, 'POIDS DU VELO')),
      pression: {
        min: nombre(pneus.match(/mini\s*:\s*([\d,.]+)/i)?.[1]),
        max: nombre(pneus.match(/maxi\s*:\s*([\d,.]+)/i)?.[1])
      },
      refsTubeless: [...pneus.matchAll(/ref\s*(\d{7})/gi)].map(m => m[1]),
      refProtection: bloc(brut, 'PROTECTION DU CADRE').match(/\d{7}/)?.[0] ?? null,
      boite: bloc(brut, 'PETITES CHOSES').split('\n').filter(l => l.trim().startsWith('-')).map(l => l.replace(/^\s*-\s*/, '').trim()),
      conseilTaille: bloc(brut, 'CHOISIR LA TAILLE').split('\n').find(l => /entre 2 tailles/i.test(l))?.trim() ?? null,
      chargeMax: nombre(brut.usageRestriction?.match(/(\d+)\s*kg/i)?.[1]) || null
    }
  }
  if (id === 'raquette') {
    // Repères de la fiche (« Pour vous repérer ») : la valeur de la raquette et l’échelle décrite
    const valeur = (mot, re) => nombre(bloc(brut, mot).match(re)?.[1])
    p.raquette = {
      swingWeight: valeur('SWING', /SW des\s*(\d+)/i),
      poids: valeur('POIDS', /poids de\s*(\d+)/i),
      equilibre: valeur('EQUILIBRE', /équilibre de\s*(\d+)/i),
      tamis: valeur('TAMIS', /tamis de\s*(\d+)/i),
      rigidite: valeur('RIGIDIT', /(\d+)\s*RA/i),
      cordage: s['plan de cordage']?.[0] ?? null,
      longueur: s['taille raquette']?.[0] ?? null,
      lieux: (s['lieu de pratique']?.[0] ?? '').split(/,\s*/).filter(Boolean),
      pratiques: (s['type de pratique']?.[0] ?? '').split(/,\s*/).filter(Boolean),
      grips: (modeles[0]?.tailles ?? []).map(t => t.taille)
    }
    p.extra = { environnement: brut.environnement, reprise: brut.reprise, recommandes: brut.recommandes ?? [], source: brut._source }
  }
  if (id === 'chaussettes') {
    p.accroche = p.accroche.replace(/(coton) ?, permet/, '$1 permet')   // virgule en trop dans la fiche d’origine
    // « 35/38 » → pointures 35 à 38
    p.chaussettes = {
      pointures: (modeles[p.principal]?.tailles ?? []).map(t => {
        const [a, b] = t.taille.split('/').map(Number)
        return { taille: t.taille, min: a, max: b }
      }),
      paires: Number(brut.structurationValues?.find(x => /conditionnement/i.test(x.structurationTypeLabel))?.structurationValueLabel.match(/\d+/)?.[0]) || 3
    }
  }
  return p
}

/** Taille conseillée pour une hauteur donnée (cm), avec la règle de la fiche « entre deux tailles ». */
export function tailleVelo(gabarits, cm) {
  const ordre = Object.keys(gabarits)
  const dans = ordre.filter(k => cm >= gabarits[k].min && cm <= gabarits[k].max)
  if (!dans.length) return { taille: null, entreDeux: false, hors: cm < gabarits[ordre[0]].min ? 'petit' : 'grand' }
  // Pile sur une limite : deux tailles possibles → la fiche conseille la plus petite
  return { taille: dans[0], entreDeux: dans.length > 1, autre: dans[1] ?? null }
}
