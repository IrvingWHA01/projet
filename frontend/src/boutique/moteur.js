/**
 * CHRONOS — Boutique : moteur de personnalisation (local, sans envoi de données)
 * -----------------------------------------------------------------------------
 * 1. Réécrit le discours selon le niveau du visiteur (je découvre / je pratique / expert).
 * 2. Repère les termes techniques présents dans la fiche et les explique.
 * 3. Trie les avis selon le contexte du visiteur (niveau, sport ou terrain, taille)
 *    et dit pourquoi chaque avis remonte ; résume les thèmes cités.
 * 4. Prépare un texte à lire à voix haute.
 */

export const NIVEAUX = [
  { id: 'decouverte', nom: 'Je découvre', aide: 'Mots simples, l’essentiel d’abord' },
  { id: 'pratique', nom: 'Je pratique', aide: 'Les points clés et les chiffres utiles' },
  { id: 'expert', nom: 'Expert', aide: 'Toutes les caractéristiques, sans filtre' }
]

/* ------------------------------ Discours par niveau ------------------------------ */

// Bénéfices réécrits pour un débutant. `p` est le produit adapté (catalogue.js).
const SIMPLE = {
  'nombre de vitesses': () => '12 vitesses et un seul plateau à l’avant : on grimpe les côtes sans forcer, avec un seul levier à gérer.',
  'puissance de freinage': () => 'Des freins à disque hydrauliques : ils freinent fort avec peu d’effort, même sous la pluie.',
  'rendement': () => 'Des pneus larges de 45 mm : ils accrochent sur les chemins et amortissent les cailloux.',
  'légèreté': p => `Environ ${p.velo?.poids?.M?.replace(' Kg', ' kg') ?? '11 kg'} en taille M : on le porte facilement dans un escalier.`,
  'capacité de chargement': p => `Jusqu’à ${p.velo?.chargeMax ?? 110} kg au total, cycliste et bagages compris.`,
  'résistance au frottement': () => 'Le talon et le bout du pied sont plus épais : la chaussette s’use moins vite là où elle frotte.',
  'limitation des irritations': () => 'Un tissu bouclé et doux là où le pied frotte : moins d’ampoules.',
  'maintien du produit': () => 'Elle épouse la forme du pied et ne glisse pas dans la chaussure.',
  'puissance': () => 'La balle part loin sans forcer : la raquette pèse 280 g et sa tête est large.',
  'réduction des vibrations': () => 'Un peu de bois de balsa dans le cadre : moins de vibrations dans le bras à chaque frappe.',
  'maniabilité': () => 'Elle se manie facilement : ni trop lourde en tête, ni trop légère.',
  'tolérance': () => 'Même si vous touchez la balle un peu à côté du centre, le coup part correctement.',
  'contrôle': () => 'Vous placez la balle là où vous visez plus facilement.'
}

/** Liste des bénéfices, formulés pour le niveau choisi. */
export function benefices(p, niveau) {
  return p.benefices.map(b => ({
    titre: b.titre.charAt(0).toUpperCase() + b.titre.slice(1),
    texte: niveau === 'decouverte' ? (SIMPLE[b.titre]?.(p) ?? b.texte) : b.texte,
    brut: b.texte
  }))
}

/** Phrase d’accueil : même produit, trois façons d’en parler. */
export function chapeau(p, niveau) {
  if (p.id === 'velo') {
    if (niveau === 'decouverte') return 'Un vélo fait pour quitter la route : chemins de terre, graviers, petites routes. Confortable, solide, simple à utiliser.'
    if (niveau === 'expert') return `Cadre alu 6061 double épaisseur, fourche carbone, SRAM Apex 1×12 (40T, 11-44), freins hydrauliques 160 mm, Hutchinson Touareg 700×45C tubeless ready. ${p.velo?.poids?.M ?? ''} en M.`
    return p.accrocheSuite || p.concuPour
  }
  if (p.id === 'raquette') {
    const r = p.raquette ?? {}
    if (niveau === 'decouverte') return 'Une raquette polyvalente : assez légère pour bien la manier, assez puissante pour envoyer la balle loin. Vendue cordée, prête à jouer.'
    if (niveau === 'expert') return `${r.poids} g, SW ${r.swingWeight} kg·cm², équilibre ${r.equilibre} cm, tamis ${r.tamis} cm², ${r.rigidite} RA, cordage ${r.cordage}, longueur ${r.longueur}. Cadre graphite avec insert balsa Soft Feel.`
    return p.accroche + ' ' + p.accrocheSuite
  }
  if (niveau === 'decouverte') return 'Des chaussettes de sport simples et confortables, vendues par 3 paires. Idéales pour commencer le tennis ou un autre sport de raquette.'
  if (niveau === 'expert') return `${(p.modeles[p.principal]?.composition ?? '').replace(/^Chaussettes ?:\s*/, 'Composition : ')}. Bouclette sous le talon, les orteils et la plante. Talon et pointe renforcés. Tige mi-mollet, épaisseur fine.`
  return p.accroche
}

/* ------------------------------ Lexique ------------------------------ */

const LEXIQUE = [
  { terme: 'Gravel', motif: /gravel/i, def: 'Vélo de route aux pneus larges, fait pour rouler aussi sur les chemins et les graviers.' },
  { terme: 'Mono plateau (1×12)', motif: /mono plateau|1x12/i, def: 'Un seul plateau à l’avant et 12 pignons à l’arrière : un seul levier pour changer de vitesse.' },
  { terme: 'Cassette 11/44', motif: /cassette/i, def: 'Les pignons arrière, du plus petit (11 dents, pour aller vite) au plus grand (44 dents, pour grimper).' },
  { terme: 'Freins à disque hydrauliques', motif: /hydraulique/i, def: 'Un liquide transmet la force du levier aux plaquettes : freinage puissant et régulier.' },
  { terme: 'Tubeless', motif: /tubeless/i, def: 'Pneu sans chambre à air, rempli d’un liquide qui bouche les petites crevaisons.' },
  { terme: 'Fourche carbone', motif: /fourche carbone|fourche du grvl af est en carbone/i, def: 'La pièce qui tient la roue avant, en fibre de carbone : légère et rigide.' },
  { terme: 'Flare', motif: /flare/i, def: 'Les extrémités du guidon s’écartent vers l’extérieur : plus de contrôle sur les chemins.' },
  { terme: 'Potence', motif: /potence/i, def: 'La pièce qui relie le guidon au vélo ; sa longueur change la position.' },
  { terme: 'Axe traversant', motif: /axe traversant/i, def: 'Un axe vissé qui traverse le moyeu : roue plus rigide et mieux centrée.' },
  { terme: 'Bikepacking', motif: /bikepacking/i, def: 'Voyage à vélo en autonomie, avec des sacoches fixées sur le cadre.' },
  { terme: 'Bouclette', motif: /bouclette/i, def: 'Tissu formé de petites boucles, plus épais et plus doux, qui amortit.' },
  { terme: 'Élasthanne', motif: /élasthanne/i, def: 'Fibre très élastique qui permet à la chaussette de tenir sans glisser.' },
  { terme: 'Tige mi-mollet', motif: /mi-mollet|tige haute/i, def: 'La chaussette monte jusqu’au milieu du mollet.' },
  { terme: 'Swing weight (SW)', motif: /swing weight/i, def: 'L’effort pour faire tourner la raquette dans l’air. Plus il est bas, plus elle est maniable.' },
  { terme: 'Tamis', motif: /tamis/i, def: 'La surface cordée de la tête de raquette. Plus elle est grande, plus la raquette pardonne les erreurs.' },
  { terme: 'Équilibre', motif: /équilibre/i, def: 'Point où la raquette tient en balance, mesuré depuis le bas du manche.' },
  { terme: 'Rigidité (RA)', motif: /\bRA\b/, def: 'La raideur du cadre. Un cadre rigide renvoie plus de puissance mais transmet plus de vibrations.' },
  { terme: 'Plan de cordage 16 × 19', motif: /16 x 19/i, def: '16 cordes verticales et 19 horizontales : le plan le plus courant, polyvalent.' },
  { terme: 'Grip', motif: /grip/i, def: 'L’épaisseur du manche, numérotée de 0 (fin) à 4 et plus (épais).' }
]

/** Termes du lexique réellement présents dans les textes de la fiche. */
export function lexique(p) {
  const texte = [p.nom, p.accroche, p.accrocheSuite, ...p.benefices.map(b => b.texte), ...p.rubriques.map(r => r.texte),
    ...p.modeles.map(m => m.composition), ...Object.values(p.caracteristiques).flat()].join(' ')
  return LEXIQUE.filter(t => t.motif.test(texte))
}

/* ------------------------------ Avis : tri contextuel ------------------------------ */

/**
 * Les fiches fournies ne contiennent que la note moyenne et le nombre d’avis.
 * Pour montrer le tri, quelques avis d’illustration ont été rédigés par l’équipe ;
 * ils sont présentés comme tels sur la page.
 */
export const AVIS = {
  chaussettes: [
    { id: 1, prenom: 'Inès', note: 5, date: '2026-10-02', niveau: 'decouverte', contexte: 'tennis', taille: '35/38', duree: '2 mois', utiles: 14, texte: 'Je débute le tennis : confortables dès le premier cours, pas d’ampoule malgré des chaussures neuves.' },
    { id: 2, prenom: 'Marc', note: 4, date: '2026-07-19', niveau: 'pratique', contexte: 'padel', taille: '43/46', duree: '8 mois', utiles: 22, texte: 'Bonne tenue pendant deux heures de padel. Le coton reste un peu humide en fin de match, normal.' },
    { id: 3, prenom: 'Sofia', note: 3, date: '2026-09-11', niveau: 'expert', contexte: 'squash', taille: '39/42', duree: '1 an', utiles: 31, texte: 'Pour 4 séances de squash par semaine, l’usure arrive au talon après un an. Pour un usage intensif, je préfère un modèle plus technique.' },
    { id: 4, prenom: 'Hugo', note: 5, date: '2026-11-03', niveau: 'decouverte', contexte: 'badminton', taille: '39/42', duree: '3 semaines', utiles: 6, texte: 'Taille bien. Lavées à 40 °C plusieurs fois, aucune déformation.' },
    { id: 5, prenom: 'Léa', note: 5, date: '2026-05-27', niveau: 'pratique', contexte: 'tennis', taille: '39/42', duree: '1 an', utiles: 40, texte: 'Le lot de 3 est pratique : une paire par séance, et je lave une fois par semaine. Talon toujours solide après un an.' },
    { id: 6, prenom: 'Karim', note: 4, date: '2026-08-14', niveau: 'expert', contexte: 'tennis', taille: '43/46', duree: '6 mois', utiles: 12, texte: 'Bonne bouclette sous la plante. Un peu chaudes en plein été sur terre battue.' },
    { id: 7, prenom: 'Nora', note: 2, date: '2026-06-30', niveau: 'pratique', contexte: 'padel', taille: '35/38', duree: '4 mois', utiles: 9, texte: 'Taille un peu grande pour un 35 : un pli sous les orteils. Prenez bien votre pointure exacte.' },
    { id: 8, prenom: 'Paul', note: 5, date: '2026-10-21', niveau: 'decouverte', contexte: 'pickleball', taille: '43/46', duree: '1 mois', utiles: 3, texte: 'Simples, douces, efficaces. Exactement ce qu’il faut pour démarrer.' }
  ],
  raquette: [
    { id: 1, prenom: 'Lucas', note: 5, date: '2026-10-14', niveau: 'pratique', contexte: 'match', taille: 'GRIP 3', duree: '8 mois', utiles: 24, texte: 'Bon compromis en match : assez de puissance au fond du court et toujours maniable à la volée.' },
    { id: 2, prenom: 'Emma', note: 5, date: '2026-09-02', niveau: 'decouverte', contexte: 'loisir', taille: 'GRIP 2', duree: '3 mois', utiles: 12, texte: 'Ma première vraie raquette après les cours d’initiation : beaucoup moins de douleur au coude qu’avec mon ancienne.' },
    { id: 3, prenom: 'Mehdi', note: 3, date: '2026-08-21', niveau: 'expert', contexte: 'competition', taille: 'GRIP 4', duree: '1 an', utiles: 29, texte: 'Bonne pour progresser, mais en compétition je manque de contrôle sur les frappes longues. Le cordage d’origine se détend vite : à recorder.' },
    { id: 4, prenom: 'Chloé', note: 4, date: '2026-11-08', niveau: 'pratique', contexte: 'entrainement', taille: 'GRIP 2', duree: '2 mois', utiles: 7, texte: 'Légère et tolérante à l’entraînement. J’ai ajouté un surgrip, le manche me paraissait un peu fin.' },
    { id: 5, prenom: 'Antoine', note: 5, date: '2026-06-17', niveau: 'pratique', contexte: 'loisir', taille: 'GRIP 3', duree: '1 an', utiles: 33, texte: 'Un an de jeu deux fois par semaine, sur terre battue et en salle : rien à signaler, le cadre est intact.' },
    { id: 6, prenom: 'Sarah', note: 4, date: '2026-10-29', niveau: 'expert', contexte: 'entrainement', taille: 'GRIP 2', duree: '6 mois', utiles: 15, texte: 'Équilibre neutre agréable. Pour un jeu très lifté, je préférerais un modèle un peu plus lourd en tête.' },
    { id: 7, prenom: 'Bruno', note: 2, date: '2026-07-05', niveau: 'decouverte', contexte: 'loisir', taille: 'GRIP 4', duree: '4 mois', utiles: 10, texte: 'J’ai pris un grip 4 trop épais, la raquette tournait dans ma main. Mesurez bien votre main avant de choisir.' },
    { id: 8, prenom: 'Inès', note: 5, date: '2026-11-20', niveau: 'decouverte', contexte: 'match', taille: 'GRIP 1', duree: '1 mois', utiles: 4, texte: 'Premier tournoi au club avec : elle pardonne beaucoup quand on centre mal la balle.' }
  ],
  velo: [
    { id: 1, prenom: 'Julien', note: 5, date: '2026-09-28', niveau: 'pratique', contexte: 'gravier', taille: 'L', duree: '6 mois', utiles: 27, texte: 'Les pneus de 45 mm changent tout sur le gravier. Le 1×12 suffit largement, même dans les bosses.' },
    { id: 2, prenom: 'Claire', note: 4, date: '2026-08-02', niveau: 'decouverte', contexte: 'route', taille: 'S', duree: '3 mois', utiles: 15, texte: 'Mon premier vélo de ce type : position confortable, freins rassurants. Un peu lourd à porter pour moi.' },
    { id: 3, prenom: 'Thomas', note: 3, date: '2026-10-11', niveau: 'expert', contexte: 'boue', taille: 'M', duree: '1 an', utiles: 34, texte: 'Bon cadre, mais j’ai vite passé les pneus en tubeless : en chambre à air, j’ai crevé deux fois sur des silex. Pédales automatiques indispensables.' },
    { id: 4, prenom: 'Amélie', note: 5, date: '2026-07-16', niveau: 'pratique', contexte: 'chemin', taille: 'XS', duree: '8 mois', utiles: 19, texte: 'À 1,62 m, la taille XS est parfaite. Cintre étroit et bonne maniabilité dans les sous-bois.' },
    { id: 5, prenom: 'Bastien', note: 4, date: '2026-11-01', niveau: 'expert', contexte: 'gravier', taille: 'L', duree: '2 mois', utiles: 8, texte: 'Géométrie équilibrée, fourche carbone précise. Les freins demandent un vrai rodage avant d’être mordants.' },
    { id: 6, prenom: 'Yasmine', note: 5, date: '2026-06-09', niveau: 'decouverte', contexte: 'route', taille: 'M', duree: '5 mois', utiles: 11, texte: 'Je l’utilise aussi pour aller au travail. Montage des garde-boue facile, ça roule très bien.' },
    { id: 7, prenom: 'Olivier', note: 2, date: '2026-09-03', niveau: 'pratique', contexte: 'chemin', taille: 'XL', duree: '4 mois', utiles: 13, texte: 'Pour mes 1,90 m, l’assise reste un peu basse avec la tige d’origine. Vérifiez bien la hauteur de selle avant l’achat.' },
    { id: 8, prenom: 'Mathilde', note: 5, date: '2026-10-25', niveau: 'expert', contexte: 'boue', taille: 'S', duree: '1 an', utiles: 21, texte: 'Un an de bikepacking : les inserts de fourche sont très pratiques, rien n’a bougé. À nettoyer après chaque sortie boueuse.' }
  ]
}

const THEMES = [
  { nom: 'confort', motif: /confort|doux|douce|ampoule|position/i },
  { nom: 'taille', motif: /taille|pointure|grand|petit|1,\d\d m|hauteur/i },
  { nom: 'durée de vie', motif: /usure|an\b|solide|déformation|rien n’a bougé/i },
  { nom: 'entretien', motif: /lav|nettoy/i },
  { nom: 'freinage', motif: /frein/i },
  { nom: 'pneus', motif: /pneu|crev|tubeless/i },
  { nom: 'poids', motif: /lourd|léger|porter/i },
  { nom: 'transmission', motif: /1×12|vitesse|bosse/i },
  { nom: 'maniabilité', motif: /maniable|volée/i },
  { nom: 'puissance', motif: /puissance/i },
  { nom: 'contrôle', motif: /contrôle|centre/i },
  { nom: 'cordage', motif: /cordage|recorder/i },
  { nom: 'grip', motif: /grip|manche/i }
]

/**
 * Trie les avis pour le visiteur. contexte = { niveau, situation, taille }.
 * Chaque avis reçoit un score et les raisons de sa place.
 */
export function trierAvis(liste, contexte) {
  const maintenant = new Date('2026-12-04').getTime()
  const notes = liste.map(a => {
    const raisons = []
    let score = Math.log2(1 + a.utiles)                                      // utilité
    score += Math.max(0, 2 - (maintenant - new Date(a.date).getTime()) / (1000 * 3600 * 24 * 120))   // récence
    if (contexte.niveau && a.niveau === contexte.niveau) { score += 3; raisons.push('même niveau que vous') }
    if (contexte.situation && a.contexte === contexte.situation) { score += 3; raisons.push(`même ${contexte.libelleSituation ?? 'usage'}`) }
    if (contexte.taille && a.taille === contexte.taille) { score += 2.5; raisons.push('même taille') }
    if (/\d+ (an|mois)/.test(a.duree) && (a.duree.includes('an') || parseInt(a.duree) >= 6)) { score += 1; raisons.push(`recul de ${a.duree}`) }
    return { ...a, score, raisons }
  }).sort((a, b) => b.score - a.score)

  // Équilibre : au moins un avis critique (≤ 3/5) parmi les trois premiers
  const critique = notes.findIndex(a => a.note <= 3)
  if (critique > 2) {
    const [a] = notes.splice(critique, 1)
    a.raisons = [...a.raisons, 'avis critique, pour un regard équilibré']
    notes.splice(2, 0, a)
  }
  return notes
}

/** Thèmes cités, séparés en points forts (avis ≥ 4) et points de vigilance (≤ 3). */
export function themesAvis(liste) {
  const forts = {}, vigilance = {}
  for (const a of liste) {
    for (const t of THEMES) {
      if (!t.motif.test(a.texte)) continue
      const cible = a.note >= 4 ? forts : vigilance
      cible[t.nom] = (cible[t.nom] ?? 0) + 1
    }
  }
  const tri = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([nom, n]) => ({ nom, n }))
  return { forts: tri(forts), vigilance: tri(vigilance) }
}

/* ------------------------------ Lecture à voix haute ------------------------------ */

export function texteOral(p, niveau, extra = '') {
  const b = benefices(p, niveau).map(x => (niveau === 'decouverte' ? x.texte : `${x.titre} : ${x.texte}`)).join(' ')
  const note = p.note ? ` Note des clients : ${String(p.note).replace('.', ',')} sur 5, sur ${p.nbAvis.toLocaleString('fr-FR')} avis.` : ''
  return `${p.nom.replace(/1x12v/i, 'un fois douze vitesses')}. ${chapeau(p, niveau)} ${b}${note} ${extra}`.replace(/\s+/g, ' ')
}
