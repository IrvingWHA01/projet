/**
 * CHRONOS — Plan du musée : étages et salles
 * ------------------------------------------
 * Une salle regroupe 1 à 3 années. Chaque emplacement contient l’`id`
 * d’une exposition de expositions.js :
 *   murGauche  panneau sur le mur de gauche
 *   socle      hologramme au-dessus du socle central
 *   murDroit   panneau sur le mur de droite
 * Un emplacement vide vaut null.
 */
import { expositions } from './expositions'

// panorama : vue depuis les baies de l’étage (même rue de Grenoble, à cinq époques).
// null = vitrage dépoli. L’étage 4 reprend, en miroir, la vue de l’étage 5.
export const etages = [
  { numero: 1, titre: 'La révolution numérique', annees: '2006–2014', panorama: '/images/panoramas/etage-1.jpg' },
  { numero: 2, titre: 'Les machines apprennent', annees: '2015–2023', panorama: '/images/panoramas/etage-2.jpg' },
  { numero: 3, titre: 'La machine entre dans le quotidien', annees: '2024–2032', panorama: '/images/panoramas/etage-3.jpg' },
  { numero: 4, titre: 'Énergie, corps et espace', annees: '2033–2041', panorama: '/images/panoramas/etage-4.jpg' },
  { numero: 5, titre: 'Le musée holographique', annees: '2042–2046', panorama: '/images/panoramas/etage-5.jpg' }
]

export const salles = [
  { id: 'salle-1', etage: 1, titre: 'Le tactile et le mouvement', emplacements: { murGauche: 'wii-2006', socle: 'iphone-2007', murDroit: 'lhc-2008' } },
  { id: 'salle-2', etage: 1, titre: 'Fabriquer et voler autrement', emplacements: { murGauche: 'cupcake-2009', socle: 'solar-impulse-2010', murDroit: 'watson-2011' } },
  { id: 'salle-3', etage: 1, titre: 'Du vivant à la comète', emplacements: { murGauche: 'crispr-2012', socle: 'burger-2013', murDroit: 'philae-2014' } },
  { id: 'salle-4', etage: 2, titre: 'Fusées, jeux et cellules', emplacements: { murGauche: 'falcon9-2015', socle: 'alphago-2016', murDroit: 'car-t-2017' } },
  { id: 'salle-5', etage: 2, titre: 'Voir l’invisible', emplacements: { murGauche: 'atlas-2018', socle: 'trou-noir-2019', murDroit: 'teletravail-2020' } },
  { id: 'salle-6', etage: 2, titre: 'L’IA pour tous', emplacements: { murGauche: '5g-2021', socle: 'ia-grand-public-2022', murDroit: 'ia-ecole-2023' } },
  { id: 'salle-7', etage: 3, titre: 'Aujourd’hui', emplacements: { murGauche: 'ia-appareils-2024', socle: 'robotaxi-2025', murDroit: 'humanoides-2026' } },
  { id: 'salle-8', etage: 3, titre: 'Demain matin', emplacements: { murGauche: 'lunettes-ra-2027', socle: 'drone-livraison-2028', murDroit: 'tuteur-ia-2029' } },
  { id: 'salle-9', etage: 3, titre: 'La ville connectée', emplacements: { murGauche: '6g-2030', socle: 'assistant-autonome-2031', murDroit: 'ville-ia-2032' } },
  { id: 'salle-10', etage: 4, titre: 'La maison et la route', emplacements: { murGauche: 'robot-domestique-2033', socle: 'voiture-autonome-2034', murDroit: 'batteries-solides-2035' } },
  { id: 'salle-11', etage: 4, titre: 'Soigner et explorer', emplacements: { murGauche: 'medecine-predictive-2036', socle: 'base-lunaire-2037', murDroit: 'organes-3d-2038' } },
  { id: 'salle-12', etage: 4, titre: 'Énergie et nourriture', emplacements: { murGauche: 'interface-cerveau-2039', socle: 'fusion-2040', murDroit: 'fermes-verticales-2041' } },
  { id: 'salle-13', etage: 5, titre: 'Le futur audacieux', emplacements: { murGauche: 'mars-2042', socle: 'traducteur-universel-2043', murDroit: 'memoire-2044' } },
  { id: 'salle-14', etage: 5, titre: 'Le musée holographique', emplacements: { murGauche: 'jumeaux-numeriques-2045', socle: 'musee-holographique-2046', murDroit: null } }
]

const parId = new Map(expositions.map(e => [e.id, e]))

/** Expositions d’une salle, dans l’ordre gauche → socle → droite. */
export function expositionsDe(salle) {
  return ['murGauche', 'socle', 'murDroit']
    .map(place => ({ place, expo: parId.get(salle.emplacements[place]) }))
    .filter(x => x.expo)
}

/** Années couvertes par une salle, par ex. « 2006–2008 ». */
export function anneesDe(salle) {
  if (salle.boutique) return 'Decathlon'
  const ans = expositionsDe(salle).map(x => x.expo.annee)
  const min = Math.min(...ans), max = Math.max(...ans)
  return min === max ? String(min) : `${min}–${max}`
}

export const salleParId = id => salles.find(s => s.id === id)

/**
 * Boutique du musée (défi Decathlon « Description Produit Caméléon ») :
 * une vraie salle du parcours, entre la salle 2 et la salle 3, sans numéro.
 * Trois produits accrochés au mur du fond ; chacun ouvre sa fiche caméléon.
 * Les valeurs des emplacements sont des identifiants de produits (boutique/catalogue.js).
 */
export const BOUTIQUE = {
  id: 'boutique', etage: 1, boutique: true, titre: 'La boutique du musée', apres: 'salle-2',
  emplacements: { murGauche: 'chaussettes', murCentre: 'velo', murDroit: 'raquette' }
}

/** Parcours de visite : les salles, avec la boutique insérée après sa salle. */
export const parcours = salles.flatMap(s => (s.id === BOUTIQUE.apres ? [s, BOUTIQUE] : [s]))
export const lieuParId = id => parcours.find(s => s.id === id)
/** Numéro d’une salle (la boutique n’en a pas). */
export const numeroSalle = s => salles.indexOf(s) + 1

/** Salle qui contient une année donnée (pour les liens /museum/2016). */
export const salleDeLAnnee = annee =>
  salles.find(s => expositionsDe(s).some(x => x.expo.annee === Number(annee)))
