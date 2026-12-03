/**
 * CHRONOS — Toutes les expositions du musée (2006–2046)
 * -----------------------------------------------------
 * Une exposition = un objet. Les salles y font référence par leur `id`.
 *
 * Format d’une exposition :
 *   id            Identifiant unique : 'nom-annee', minuscules, sans espaces ni accents.
 *                 C’est aussi le nom du fichier image.
 *   annee         Année de l’exposition (nombre).
 *   date          Date précise affichée au visiteur (ou l’année seule).
 *   titre         Nom de l’objet ou de l’événement.
 *   categorie     Domaine : Jeux, Communication, Science, Fabrication, Énergie,
 *                 Intelligence artificielle, Médecine, Alimentation, Espace, Robotique,
 *                 Transport, Éducation, Travail, Architecture, Ville.
 *   image         Chemin du PNG à fond transparent dans public/images/expositions/.
 *   resume        Une phrase courte, affichée sous le titre dans la salle.
 *   description   Texte complet affiché après le clic (null = à compléter).
 *   pourquoi      Pourquoi cet objet mérite sa place au musée / son objectif.
 *   anecdote      Un fait surprenant à afficher en encadré (null = aucune).
 *   concept       false = réalité ; true = futur imaginé par l’équipe (après 2026).
 *
 * Astuce : dans les textes, utilisez l’apostrophe typographique ’ (et non ')
 * pour ne pas casser les chaînes entre guillemets simples.
 */

export const expositions = [
  // ───────────────────────── 2006–2019 ─────────────────────────
  {
    id: 'wii-2006',
    annee: 2006,
    date: '19 novembre 2006',
    titre: 'Nintendo Wii',
    categorie: 'Jeux',
    image: '/images/expositions/wii-2006.png',
    resume: 'La console qui se joue avec le corps, pas avec les boutons.',
    description:
      'Nintendo lance une console dont la manette, la Wii Remote, détecte les mouvements grâce à un accéléromètre et à une caméra infrarouge. On ne presse plus seulement des boutons : on frappe une balle de tennis, on lance une boule de bowling, on vise en pointant l’écran.',
    pourquoi:
      'La Wii a fait jouer des familles entières, des grands-parents aux enfants, et s’est vendue à plus de 100 millions d’exemplaires. Sa manette annonce les contrôleurs de réalité virtuelle d’aujourd’hui.',
    anecdote:
      'Certaines maisons de retraite ont organisé de vrais tournois de bowling sur Wii.',
    concept: false
  },
  {
    id: 'iphone-2007',
    annee: 2007,
    date: '9 janvier 2007 (présentation), 29 juin 2007 (sortie)',
    titre: 'Apple iPhone',
    categorie: 'Communication',
    image: '/images/expositions/iphone-2007.png',
    resume: 'Un téléphone sans clavier, avec un écran que l’on touche du doigt.',
    description:
      'Steve Jobs présente « un iPod, un téléphone et un navigateur Internet » réunis dans un seul appareil. Son écran multi-touch remplace le clavier physique : on fait défiler avec le doigt et on zoome en écartant deux doigts.',
    pourquoi:
      'L’iPhone fixe la forme du smartphone moderne. Presque tous les objets exposés après 2007 ont été photographiés, commandés ou partagés depuis un téléphone de ce type.',
    anecdote:
      'Le premier iPhone ne permettait pas d’installer d’applications : l’App Store n’est arrivé qu’en 2008.',
    concept: false
  },
  {
    id: 'lhc-2008',
    annee: 2008,
    date: '10 septembre 2008',
    titre: 'Grand collisionneur de hadrons (LHC)',
    categorie: 'Science',
    image: '/images/expositions/lhc-2008.png',
    resume: 'La plus grande machine jamais construite par l’humanité.',
    description:
      'Au CERN, sous la frontière franco-suisse, un premier faisceau de protons parcourt l’anneau de 27 km du LHC. Des aimants supraconducteurs refroidis à −271 °C guident les particules, qui atteignent 99,9999991 % de la vitesse de la lumière.',
    pourquoi:
      'Le LHC permet d’étudier ce dont l’Univers est fait. En 2012, il confirmera l’existence du boson de Higgs, prédit cinquante ans plus tôt.',
    anecdote:
      'Les aimants du LHC sont plus froids que l’espace intersidéral.',
    concept: false
  },
  {
    id: 'cupcake-2009',
    annee: 2009,
    date: 'avril 2009',
    titre: 'MakerBot CupCake CNC',
    categorie: 'Fabrication',
    image: '/images/expositions/cupcake-2009.png',
    resume: 'Une imprimante 3D en contreplaqué, à monter soi-même.',
    description:
      'MakerBot vend une imprimante 3D en kit : une petite boîte en contreplaqué découpé au laser, des tiges métalliques et une buse qui dépose du plastique fondu couche après couche. Ses plans sont libres : chacun peut la modifier et l’améliorer.',
    pourquoi:
      'Avant elle, l’impression 3D était réservée à l’industrie. Avec la CupCake, elle entre dans les maisons, les écoles et les fablabs.',
    anecdote:
      'Ses utilisateurs imprimaient souvent… des pièces pour améliorer leur propre imprimante.',
    concept: false
  },
  {
    id: 'solar-impulse-2010',
    annee: 2010,
    date: '7–8 juillet 2010',
    titre: 'Solar Impulse',
    categorie: 'Énergie',
    image: '/images/expositions/solar-impulse-2010.png',
    resume: 'Le premier avion solaire à voler toute une nuit.',
    description:
      'Le prototype HB-SIA reste plus de 26 heures en l’air sans une goutte de carburant. Le jour, ses milliers de cellules solaires font tourner les moteurs et chargent les batteries ; la nuit, il vole sur l’énergie stockée.',
    pourquoi:
      'Il prouve que l’énergie solaire peut faire voler un avion jour et nuit. En 2016, son successeur Solar Impulse 2 fera le tour du monde.',
    anecdote:
      'Son envergure est proche de celle d’un grand avion de ligne, mais il pèse à peu près le poids d’une voiture.',
    concept: false
  },
  {
    id: 'watson-2011',
    annee: 2011,
    date: '14–16 février 2011',
    titre: 'IBM Watson',
    categorie: 'Intelligence artificielle',
    image: '/images/expositions/watson-2011.png',
    resume: 'L’ordinateur qui a battu les champions d’un jeu télévisé.',
    description:
      'Au jeu américain Jeopardy!, Watson affronte les deux meilleurs joueurs de l’histoire de l’émission et les bat. Sans connexion à Internet, il comprend des questions pleines de jeux de mots et répond en quelques secondes.',
    pourquoi:
      'Pour la première fois, une machine bat des humains dans un jeu où il faut comprendre le langage de tous les jours. C’est une étape vers les assistants IA d’aujourd’hui.',
    anecdote:
      'À une question sur les villes des États-Unis, Watson a répondu « Toronto ».',
    concept: false
  },
  {
    id: 'crispr-2012',
    annee: 2012,
    date: 'juin 2012',
    titre: 'CRISPR-Cas9',
    categorie: 'Médecine',
    image: '/images/expositions/crispr-2012.png',
    resume: 'Des ciseaux moléculaires pour corriger l’ADN.',
    description:
      'Jennifer Doudna et Emmanuelle Charpentier publient une méthode qui permet de couper l’ADN à un endroit précis. Un ARN guide repère la séquence visée, et la protéine Cas9 la découpe pour qu’on puisse la réparer ou la remplacer.',
    pourquoi:
      'CRISPR rend l’édition des gènes simple, rapide et bon marché. Elle ouvre la voie aux thérapies géniques et vaut aux deux chercheuses le prix Nobel de chimie 2020.',
    anecdote:
      'Ce système existe naturellement chez les bactéries, qui s’en servent pour se défendre contre les virus.',
    concept: false
  },
  {
    id: 'burger-2013',
    annee: 2013,
    date: '5 août 2013',
    titre: 'Le premier steak cultivé en laboratoire',
    categorie: 'Alimentation',
    image: '/images/expositions/burger-2013.png',
    resume: 'Un steak haché fabriqué à partir de cellules, sans abattre d’animal.',
    description:
      'À Londres, l’équipe de Mark Post présente un steak haché cultivé à partir de cellules musculaires de vache. Il est composé d’environ 20 000 fines fibres de muscle obtenues en laboratoire, puis cuit et goûté en public.',
    pourquoi:
      'C’est la preuve que la viande peut être produite sans élevage. Une piste pour nourrir la planète avec moins d’eau, de terres et d’émissions.',
    anecdote:
      'Ce steak a coûté environ 250 000 €. Les goûteurs l’ont trouvé proche de la viande, mais un peu sec.',
    concept: false
  },
  {
    id: 'philae-2014',
    annee: 2014,
    date: '12 novembre 2014',
    titre: 'Atterrisseur Philae',
    categorie: 'Espace',
    image: '/images/expositions/philae-2014.png',
    resume: 'Le premier engin posé sur une comète.',
    description:
      'Après dix ans de voyage à bord de la sonde Rosetta, Philae se pose sur la comète 67P/Tchourioumov-Guérassimenko. Ses harpons ne se déclenchent pas : il rebondit deux fois et s’immobilise dans l’ombre, mais transmet ses mesures pendant environ 60 heures.',
    pourquoi:
      'Jamais l’humanité ne s’était posée sur une comète. Les données de Philae et Rosetta aident à comprendre l’origine du Système solaire.',
    anecdote:
      'La gravité de la comète est si faible qu’un simple saut aurait suffi pour s’en échapper.',
    concept: false
  },
  {
    id: 'falcon9-2015',
    annee: 2015,
    date: '21 décembre 2015',
    titre: 'Retour du premier étage de Falcon 9',
    categorie: 'Espace',
    image: '/images/expositions/falcon9-2015.png',
    resume: 'La première fusée orbitale qui revient se poser debout.',
    description:
      'Après avoir envoyé onze satellites en orbite, le premier étage de la fusée Falcon 9 de SpaceX fait demi-tour et se pose à la verticale sur la terre ferme, en Floride.',
    pourquoi:
      'Jusque-là, les fusées étaient jetées après chaque vol, comme un avion qu’on détruirait après un seul trajet. Cet atterrissage ouvre l’ère des fusées réutilisables.',
    anecdote:
      'Le premier étage mesure environ 40 mètres de haut et se pose sur quatre pieds déployés au dernier moment.',
    concept: false
  },
  {
    id: 'alphago-2016',
    annee: 2016,
    date: '9–15 mars 2016',
    titre: 'AlphaGo contre Lee Sedol',
    categorie: 'Intelligence artificielle',
    image: '/images/expositions/alphago-2016.png',
    resume: 'Une IA bat l’un des meilleurs joueurs de go du monde.',
    description:
      'À Séoul, le programme AlphaGo de DeepMind remporte quatre parties sur cinq face à Lee Sedol. Au go, le nombre de positions possibles dépasse le nombre d’atomes de l’Univers : impossible de tout calculer, il faut une forme d’intuition.',
    pourquoi:
      'AlphaGo a appris en jouant contre lui-même et a inventé des coups qu’aucun humain n’avait imaginés. C’est un tournant pour l’IA qui apprend seule.',
    anecdote:
      'Son célèbre « coup 37 » a d’abord été pris pour une erreur par les experts, avant d’être qualifié de génial.',
    concept: false
  },
  {
    id: 'car-t-2017',
    annee: 2017,
    date: '30 août 2017',
    titre: 'Kymriah, première thérapie CAR-T',
    categorie: 'Médecine',
    image: '/images/expositions/car-t-2017.png',
    resume: 'Des cellules du patient reprogrammées pour tuer le cancer.',
    description:
      'Les États-Unis autorisent la première thérapie génique du pays, contre une leucémie de l’enfant. On prélève les lymphocytes T du patient, on les modifie pour qu’ils reconnaissent les cellules cancéreuses, puis on les réinjecte.',
    pourquoi:
      'Le médicament est fabriqué à partir des propres cellules du malade. C’est le début d’une médecine personnalisée qui sauve des patients jusque-là sans espoir.',
    anecdote:
      'Emily Whitehead, première enfant traitée par cette méthode en 2012, est aujourd’hui toujours guérie.',
    concept: false
  },
  {
    id: 'atlas-2018',
    annee: 2018,
    date: 'octobre 2018',
    titre: 'Robot Atlas de Boston Dynamics',
    categorie: 'Robotique',
    image: '/images/expositions/atlas-2018.png',
    resume: 'Un robot humanoïde qui fait du parkour.',
    description:
      'Boston Dynamics montre Atlas franchir des caisses en sautant d’un pied sur l’autre, sans s’arrêter. Ses capteurs et ses algorithmes d’équilibre lui permettent de corriger sa posture en une fraction de seconde.',
    pourquoi:
      'Les robots cessent d’être lents et maladroits. Atlas annonce les robots capables d’évoluer dans nos rues, nos usines et nos maisons.',
    anecdote:
      'Les vidéos d’Atlas sont si impressionnantes que beaucoup d’internautes ont cru à des images de synthèse.',
    concept: false
  },
  {
    id: 'trou-noir-2019',
    annee: 2019,
    date: '10 avril 2019',
    titre: 'Première image d’un trou noir',
    categorie: 'Science',
    image: '/images/expositions/trou-noir-2019.png',
    resume: 'Pour la première fois, on voit l’ombre d’un trou noir.',
    description:
      'Le projet Event Horizon Telescope dévoile l’image du trou noir au centre de la galaxie M87, à 55 millions d’années-lumière. Huit radiotélescopes répartis sur plusieurs continents ont été combinés pour former un télescope virtuel de la taille de la Terre.',
    pourquoi:
      'Les trous noirs étaient prédits par la théorie d’Einstein, mais personne ne les avait jamais vus. Cette image est devenue l’une des plus célèbres de la science.',
    anecdote:
      'Les données étaient si volumineuses qu’on a transporté les disques durs en avion plutôt que par Internet.',
    concept: false
  },

  // ───────────────────────── 2020–2034 ─────────────────────────
  {
    id: 'teletravail-2020',
    annee: 2020,
    date: '2020',
    titre: 'Le télétravail devient normal',
    categorie: 'Travail',
    image: '/images/expositions/teletravail-2020.png',
    resume: 'Avec le Covid, des millions de personnes travaillent et étudient de chez elles par visioconférence.',
    description: null,
    pourquoi: 'Continuer à vivre normalement à distance.',
    anecdote: null,
    concept: false
  },
  {
    id: '5g-2021',
    annee: 2021,
    date: '2021',
    titre: 'La 5G se déploie',
    categorie: 'Communication',
    image: '/images/expositions/5g-2021.png',
    resume: 'Les réseaux mobiles deviennent beaucoup plus rapides dans les grandes villes.',
    description: null,
    pourquoi: 'Connecter plus d’objets et de personnes, plus vite.',
    anecdote: null,
    concept: false
  },
  {
    id: 'ia-grand-public-2022',
    annee: 2022,
    date: '2022',
    titre: 'L’IA arrive au grand public',
    categorie: 'Intelligence artificielle',
    image: '/images/expositions/ia-grand-public-2022.png',
    resume: 'Les chatbots et les générateurs d’images deviennent accessibles à tout le monde.',
    description: null,
    pourquoi: 'Donner à chacun un assistant pour écrire et créer.',
    anecdote: null,
    concept: false
  },
  {
    id: 'ia-ecole-2023',
    annee: 2023,
    date: '2023',
    titre: 'L’IA entre à l’école et au bureau',
    categorie: 'Éducation',
    image: '/images/expositions/ia-ecole-2023.png',
    resume: 'Élèves et salariés l’utilisent pour apprendre et travailler, ce qui lance de grands débats.',
    description: null,
    pourquoi: 'Gagner du temps, tout en apprenant à bien s’en servir.',
    anecdote: null,
    concept: false
  },
  {
    id: 'robotaxi-2025',
    annee: 2025,
    date: '2025',
    titre: 'Les taxis sans conducteur',
    categorie: 'Transport',
    image: '/images/expositions/robotaxi-2025.png',
    resume: 'Des robotaxis circulent dans plusieurs villes du monde.',
    description: null,
    pourquoi: 'Rendre les transports plus sûrs et plus accessibles.',
    anecdote: null,
    concept: false
  },
  {
    id: 'humanoides-2026',
    annee: 2026,
    date: '2026',
    titre: 'Les robots humanoïdes dans les usines',
    categorie: 'Robotique',
    image: '/images/expositions/humanoides-2026.png',
    resume: 'Des robots à forme humaine commencent à travailler aux côtés des humains.',
    description: null,
    pourquoi: 'Aider dans les tâches dures ou répétitives.',
    anecdote: null,
    concept: false
  },
  {
    id: 'lunettes-ra-2027',
    annee: 2027,
    date: '2027',
    titre: 'Les lunettes de réalité augmentée',
    categorie: 'Communication',
    image: '/images/expositions/lunettes-ra-2027.png',
    resume: 'Elles commencent à remplacer l’écran du téléphone pour lire, se repérer et traduire.',
    description: null,
    pourquoi: 'Voir l’information directement dans le monde réel.',
    anecdote: null,
    concept: true
  },
  {
    id: 'drone-livraison-2028',
    annee: 2028,
    date: '2028',
    titre: 'La livraison par drone au quotidien',
    categorie: 'Transport',
    image: '/images/expositions/drone-livraison-2028.png',
    resume: 'Les colis arrivent par les airs dans les villes, en quelques minutes.',
    description: null,
    pourquoi: 'Livrer plus vite et réduire le trafic.',
    anecdote: null,
    concept: true
  },
  {
    id: 'tuteur-ia-2029',
    annee: 2029,
    date: '2029',
    titre: 'Un tuteur IA pour chaque élève',
    categorie: 'Éducation',
    image: '/images/expositions/tuteur-ia-2029.png',
    resume: 'Chaque élève a un assistant personnel qui s’adapte à son rythme.',
    description: null,
    pourquoi: 'Aider chacun à progresser à sa manière.',
    anecdote: null,
    concept: true
  },
  {
    id: '6g-2030',
    annee: 2030,
    date: '2030',
    titre: 'La 6G et les écrans transparents',
    categorie: 'Communication',
    image: '/images/expositions/6g-2030.png',
    resume: 'Un réseau ultra rapide et des téléphones en verre transparent apparaissent.',
    description: null,
    pourquoi: 'Tout connecter, sans délai et sans limite.',
    anecdote: null,
    concept: true
  },
  {
    id: 'puce-memoire-2031',
    annee: 2031,
    date: '2031',
    titre: 'Les premières puces de mémoire',
    categorie: 'Médecine',
    image: '/images/expositions/puce-memoire-2031.png',
    resume: 'Des interfaces cerveau-machine permettent de stocker et retrouver des souvenirs.',
    description: null,
    pourquoi: 'Aider la mémoire, au prix de grands débats éthiques.',
    anecdote: null,
    concept: true
  },
  {
    id: 'ia-smartphone-2032',
    annee: 2032,
    date: '2032',
    titre: 'L’IA s’installe dans les smartphones',
    categorie: 'Intelligence artificielle',
    image: '/images/expositions/ia-smartphone-2032.png',
    resume: 'Les assistants intelligents sont intégrés directement dans les téléphones.',
    description: null,
    pourquoi: 'Avoir une aide à portée de main, tout le temps.',
    anecdote: null,
    concept: true
  },
  {
    id: 'cite-jardin-2033',
    annee: 2033,
    date: '2033',
    titre: 'La première cité-jardin',
    categorie: 'Architecture',
    image: '/images/expositions/cite-jardin-2033.png',
    resume: 'Des tours végétales flottent au-dessus des nuages, conçues par une IA.',
    description: null,
    pourquoi: 'Allier technologie et nature pour la ville de demain.',
    anecdote: null,
    concept: true
  },
  {
    id: 'ville-ia-2034',
    annee: 2034,
    date: '2034',
    titre: 'Les villes gérées par IA',
    categorie: 'Ville',
    image: '/images/expositions/ville-ia-2034.png',
    resume: 'Transports, énergie et feux sont pilotés par un réseau intelligent.',
    description: null,
    pourquoi: 'Rendre la ville plus fluide et plus économe.',
    anecdote: null,
    concept: true
  }
]
