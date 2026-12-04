/**
 * Configuration pure (sans DOM) : boissons, messages, couleurs, calculs de remplissage.
 * Séparée du composant pour être testée avec `node --test`.
 */

/** Couleurs Litha Espresso (relevées sur litha-espresso.fr) et teintes du café. */
export const COULEURS = {
  primary: '#165C2E',     // vert Litha (boutons, accents)
  mint: '#9BC9AD',        // vert clair (écran de la machine)
  cream: '#E8CBAE',       // beige (logo sur la machine)
  accent: '#C5831A',      // caramel (crème du café)
  dark: '#000A0A',        // presque noir (textes)
  body: '#161B1A',        // carrosserie de la machine
  background: '#FFFFFF',  // fond de la fenêtre
  text: '#000A0A',
  coffee: '#3E2312',
  milk: '#EFE3D2'
}

/**
 * Boissons. `niveau` = hauteur finale dans le verre (0 à 1).
 * Le cappuccino coule en deux temps : café, puis lait moussé (à partir de `laitDes`).
 */
export const DRINKS = {
  espresso: { fr: 'espresso', en: 'espresso', niveau: 0.42, creme: 0.05 },
  allonge: { fr: 'café allongé', en: 'long coffee', niveau: 0.84, creme: 0.04 },
  cappuccino: { fr: 'cappuccino', en: 'cappuccino', niveau: 0.88, cafe: 0.4, laitDes: 0.55, mousse: 0.12 }
}

export const MESSAGES = {
  fr: [
    'Mouture des grains…',
    'Les octets infusent doucement.',
    'Votre requête est en cours de torréfaction.',
    'Patience : un bon serveur, c’est comme un bon espresso.',
    'On tasse le café, pas les performances.',
    'Chauffe de l’eau à 92 °C, pas des processeurs.',
    'Le café arrive par voilier-cargo, le code par fibre optique.',
    '404 sucre introuvable. On continue sans.',
    'Presque prêt… le temps d’une gorgée.'
  ],
  en: [
    'Grinding the beans…',
    'Your bytes are brewing.',
    'Roasting your request.',
    'Good servers, like good espresso, take a moment.',
    'Tamping the coffee, not the performance.',
    'Heating water to 92 °C, not the CPU.',
    '404 sugar not found. Carrying on.',
    'Almost ready… one sip away.'
  ]
}

export const TEXTES = {
  fr: {
    titre: 'Votre café se prépare',
    pret: 'Votre café est prêt !',
    deguster: 'Déguster',
    annuler: 'Annuler',
    son: 'Son',
    sonActif: 'Couper le son',
    sonInactif: 'Activer le son',
    enCours: d => `Préparation de votre ${d}…`,
    servi: d => `Votre ${d} est servi. Bonne dégustation !`,
    progression: n => `${n} % chargé`,
    indetermine: 'Chargement en cours, durée inconnue'
  },
  en: {
    titre: 'Brewing your coffee',
    pret: 'Your coffee is ready!',
    deguster: 'Enjoy',
    annuler: 'Cancel',
    son: 'Sound',
    sonActif: 'Mute sound',
    sonInactif: 'Turn sound on',
    enCours: d => `Brewing your ${d}…`,
    servi: d => `Your ${d} is served. Enjoy!`,
    progression: n => `${n}% loaded`,
    indetermine: 'Loading, unknown duration'
  }
}

/** Ramène une progression à 0–1. Accepte 0–1 ou 0–100 (au-delà de 1, on lit des pourcents). */
export function normaliserProgression(v) {
  const n = Number(v)
  if (!Number.isFinite(n)) return 0
  const p = n > 1 ? n / 100 : n
  return Math.min(1, Math.max(0, p))
}

/**
 * Progression simulée d’un chargement de durée inconnue : monte vite puis ralentit,
 * sans jamais atteindre la fin (plafond 0,9) tant que `complete()` n’est pas appelé.
 */
export function progressionIndeterminee(secondes, tau = 4) {
  return 0.9 * (1 - Math.exp(-Math.max(0, secondes) / tau))
}

/**
 * Hauteurs des couches dans le verre pour une progression p (0–1) :
 * { cafe, lait, mousse } en part de la hauteur du verre, et `flux` = ce qui coule.
 */
export function couches(boisson, p) {
  const d = DRINKS[boisson] ?? DRINKS.espresso
  p = normaliserProgression(p)
  if (d.laitDes == null) return { cafe: d.niveau * p, lait: 0, mousse: 0, flux: p < 1 ? 'cafe' : null }
  const cafe = d.cafe * Math.min(1, p / d.laitDes)
  const kLait = Math.max(0, (p - d.laitDes) / (1 - d.laitDes))
  const total = (d.niveau - d.cafe) * kLait
  return { cafe, lait: total * (1 - d.mousse / (d.niveau - d.cafe)), mousse: total * (d.mousse / (d.niveau - d.cafe)), flux: p >= 1 ? null : p < d.laitDes ? 'cafe' : 'lait' }
}

/** Options par défaut, fusionnées avec celles du développeur. */
export function fusionnerOptions(o = {}) {
  const locale = o.locale === 'en' ? 'en' : 'fr'
  return {
    drink: DRINKS[o.drink] ? o.drink : 'espresso',
    locale,
    title: o.title ?? TEXTES[locale].titre,
    readyText: o.readyText ?? TEXTES[locale].pret,
    buttonText: o.buttonText ?? TEXTES[locale].deguster,
    messages: Array.isArray(o.messages) && o.messages.length ? o.messages : MESSAGES[locale],
    messageInterval: o.messageInterval ?? 3200,
    colors: { ...COULEURS, ...(o.colors ?? {}) },
    sound: !!o.sound,                         // désactivé par défaut
    soundToggle: o.soundToggle !== false,
    dismissible: !!o.dismissible,             // Échap / Annuler pendant le chargement
    autoClose: o.autoClose ?? 0,              // ms après « prêt » ; 0 = attendre le visiteur
    reducedMotion: o.reducedMotion ?? 'auto', // 'auto' | 'always' | 'never'
    container: o.container ?? null,
    onComplete: o.onComplete ?? null,
    onClose: o.onClose ?? null,
    onCancel: o.onCancel ?? null
  }
}
