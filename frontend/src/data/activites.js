/**
 * CHRONOS — Expériences interactives (au plus une par salle)
 * ---------------------------------------------------------
 * Chaque expérience est liée à une exposition (par son id) et se joue
 * dans la salle où cet objet est exposé. Durée visée : 10 à 20 secondes,
 * à la souris, au doigt ou au clavier.
 *
 *   invite      Texte de la plaque dans la salle (et titre de l’expérience)
 *   consigne    Ce qu’il faut faire, en une phrase
 *   conclusion  Phrase affichée à la fin
 *   composant   Nom du composant dans src/components/activites/
 */
import { expositionsDe } from './salles'

export const activites = {
  'iphone-2007': {
    etage: 1,
    invite: 'Déverrouillez le premier iPhone',
    consigne: 'Faites glisser la flèche jusqu’au bout de la barre, du doigt ou à la souris. Au clavier : flèche droite.',
    conclusion: 'En 2007, un simple geste change notre façon d’utiliser un téléphone.',
    composant: 'iphone'
  },
  'trou-noir-2019': {
    etage: 2,
    invite: 'Révélez l’image du trou noir',
    consigne: 'Allumez l’un après l’autre les trois groupes de radiotélescopes. Plus ils sont nombreux et éloignés, plus l’image devient nette.',
    conclusion: 'En combinant leurs observations, des radiotélescopes éloignés ont révélé l’ombre de M87*.',
    composant: 'trou-noir'
  },
  'lunettes-ra-2027': {
    etage: 3,
    invite: 'Essayez les lunettes de réalité augmentée',
    consigne: 'Mettez les lunettes : la salle ne change pas, mais une information apparaît à côté de l’objet.',
    conclusion: 'Le même lieu, enrichi d’informations visibles à travers les lunettes.',
    composant: 'lunettes'
  },
  'batteries-solides-2035': {
    etage: 4,
    invite: 'Explorez l’intérieur de la batterie',
    consigne: 'Faites glisser la ligne vers la droite pour ouvrir le module. Au clavier : flèches gauche et droite.',
    conclusion: 'Entre les deux électrodes, les ions traversent un électrolyte solide.',
    composant: 'batterie'
  },
  'musee-holographique-2046': {
    etage: 5,
    invite: 'Projetez votre première salle',
    consigne: 'Activez le projecteur et regardez la salle apparaître au-dessus.',
    conclusion: 'Vous venez de projeter la salle où votre visite a commencé.',
    composant: 'hologramme'
  },

  // Deuxième série : les objets des socles centraux
  'solar-impulse-2010': {
    etage: 1,
    invite: 'Faites voler Solar Impulse jour et nuit',
    consigne: 'Faites avancer l’heure. Le jour, le soleil recharge les batteries ; la nuit, l’avion vole sur l’énergie stockée. Au clavier : flèches gauche et droite.',
    conclusion: 'Le jour, ses cellules solaires chargent les batteries qui le font voler toute la nuit.',
    composant: 'solaire'
  },
  'alphago-2016': {
    etage: 2,
    invite: 'Trouvez le coup 37 d’AlphaGo',
    consigne: 'Trois coups sont possibles. Choisissez celui que vous joueriez, puis découvrez celui d’AlphaGo.',
    conclusion: 'Un coup qu’un humain n’aurait presque jamais joué : AlphaGo a surpris les meilleurs joueurs.',
    composant: 'go'
  },
  'robotaxi-2025': {
    etage: 3,
    invite: 'Voyez la rue comme un robotaxi',
    consigne: 'Activez les trois capteurs l’un après l’autre : caméras, lidar, radar.',
    conclusion: 'Caméras, lidar et radar se complètent pour percevoir la rue en continu.',
    composant: 'robotaxi'
  },
  'fusion-2040': {
    etage: 4,
    invite: 'Allumez le plasma de fusion',
    consigne: 'Maintenez le bouton appuyé pour chauffer le plasma, du doigt, à la souris ou avec la barre d’espace.',
    conclusion: 'Vers 150 millions de degrés, les noyaux d’hydrogène fusionnent et libèrent de l’énergie.',
    composant: 'fusion'
  },
  'traducteur-universel-2043': {
    etage: 5,
    invite: 'Écoutez le traducteur universel',
    consigne: 'Choisissez trois personnes : chacune entend la même phrase dans sa langue.',
    conclusion: 'Une même phrase, comprise au même instant dans toutes les langues.',
    composant: 'traducteur'
  }
}

/** L’expérience de la salle, s’il y en a une : { expo, activite } ou null. */
export function activiteDeLaSalle(salle) {
  for (const { expo } of expositionsDe(salle)) {
    if (activites[expo.id]) return { expo, activite: activites[expo.id] }
  }
  return null
}
