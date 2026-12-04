# CHRONOS — musée numérique des technologies (2006–2046)

Projet de **La Nuit de l’Info 2026**. CHRONOS est un musée en 3D à parcourir dans le navigateur : cinq étages, des salles à explorer à la marche, des expositions à ouvrir, des expériences à manipuler, et une boutique où chaque produit change de forme.

- **Défi Decathlon** : « Description Produit Caméléon (Smart description) », intégré dans la boutique du musée.
- **Défi Litha Espresso** : « Litha Coffee Loading », livré comme paquet npm indépendant, avec sa démonstration.

## Liens

| | |
| --- | --- |
| Site en ligne | https://projet-7kxi.vercel.app |
| Défi Decathlon : la boutique et ses fiches caméléon | https://projet-7kxi.vercel.app/museum/salle/boutique |
| Défi Litha : page de démonstration du loader | https://projet-7kxi.vercel.app/cafe |
| Paquet npm | https://www.npmjs.com/package/chronos-litha-coffee-loader |
| Code source | https://github.com/IrvingWHA01/projet |

## Sommaire

1. [Installation et lancement](#installation-et-lancement)
2. [Le musée](#le-musée)
3. [Défi Decathlon : fiches caméléon](#défi-decathlon--fiches-caméléon)
4. [Défi Litha Espresso : le loader café](#défi-litha-espresso--le-loader-café)
5. [Accessibilité](#accessibilité)
6. [Commentaires sur la réalisation](#commentaires-sur-la-réalisation)
7. [Structure du dépôt](#structure-du-dépôt)
8. [Honnêteté des données](#honnêteté-des-données)

## Installation et lancement

Prérequis : Node.js 22 LTS.

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm run build      # version de production dans frontend/dist
npm run preview    # prévisualiser la version de production
```

Bibliothèques utilisées (`frontend/package.json`) :

| Bibliothèque | Rôle |
| --- | --- |
| [Vue 3.5](https://vuejs.org) | interface (composants, `<script setup>`) |
| [Vue Router 4](https://router.vuejs.org) | navigation entre les pages et les salles |
| [three.js](https://threejs.org) | scène 3D des salles et de la boutique |
| [lucide-vue-next](https://lucide.dev) | icônes |
| [Inter Variable](https://fontsource.org/fonts/inter) (`@fontsource-variable/inter`) | police du site, servie localement |
| [chronos-litha-coffee-loader](https://www.npmjs.com/package/chronos-litha-coffee-loader) | loader café du défi Litha, notre paquet npm |
| [Vite 6](https://vite.dev) et `@vitejs/plugin-vue` | outil de développement et de compilation |
| [Tailwind CSS 4](https://tailwindcss.com) (`@tailwindcss/vite`) | utilitaires CSS de la page d’accueil et des pages du site |

Le paquet `chronos-litha-coffee-loader` n’a aucune dépendance (Vue n’est qu’une option pour son aide `useCoffeeLoader`). Les tests du paquet utilisent l’exécuteur intégré de Node (`node --test`).

## Le musée

- **Cinq étages, de 2006 à 2046**, avec une salle par époque. On y marche au clavier (ZQSD ou flèches), à la souris (glisser pour regarder, cliquer au sol pour avancer) ou au doigt.
- Chaque salle expose des objets de la période. Un clic ouvre leur fiche ; dix salles proposent une **expérience interactive** (iPhone, trou noir, lunettes, batterie, hologramme, énergie solaire, go, robotaxi, fusion, traducteur).
- Les vues par les fenêtres montrent la rue de l’étage ; chaque salle a un banc à son entrée (une chaise vide dans le coin) et de petits panneaux devant l’exposition centrale.
- Une **boutique** s’intercale dans le parcours (salle 2 → boutique → salle 3). Elle est accessible depuis la barre du haut et l’en-tête du site.
- Mouvement réduit (`prefers-reduced-motion`) : l’entrée animée et les transitions sont supprimées.

## Défi Decathlon : fiches caméléon

La boutique est une vraie salle 3D. Trois produits Decathlon sont accrochés dans des vitrines éclairées : **chaussettes RS 100**, **vélo gravel GRVL AF** et **raquette TR500**. Un clic ouvre la fiche du produit comme on ouvre une œuvre, et la fiche **change de mise en page, de discours et de fonctionnalités** selon l’article. Un indice de complexité (sur 7) choisit entre trois formes :

| Forme | Produit | Ce qui change |
| --- | --- | --- |
| **Essentielle** (0–2) | Chaussettes | Choix de coloris et de pointure, nombre de lots selon séances et lessives, zones renforcées, entretien, impact climat, seconde vie. |
| **Équilibre** (3–5) | Raquette | Taille de manche à partir de la main, « va-t-elle avec votre jeu ? » (échelles swing weight, poids, équilibre, tamis), accessoires selon le lieu et la pratique, garantie, atelier, reprise. |
| **Technique** (6 et plus) | Vélo gravel | Guide de taille par la hauteur, géométrie, composants, pression des pneus selon le terrain et le poids, disponibilité en atelier, entretien. |

Niveaux du défi :

1. **Interface à géométrie variable** : trois mises en page distinctes, pilotées par les données.
2. **Créativité UX et écosystème** : guides de taille, accessoires contextuels, mises en situation, seconde vie et réparabilité.
3. **Accessibilité augmentée** : navigation au clavier, contrastes vérifiés, balises sémantiques, lecture épurée, contraste renforcé, texte espacé, taille du texte réglable, **lecture à voix haute** de la fiche.
4. **Personnalisation** : un moteur de contenu (sans service externe) réécrit les bénéfices selon le niveau choisi (je découvre, je pratique, expert) et **trie les avis** selon le niveau, la pratique et la taille du visiteur, en expliquant pourquoi chaque avis est affiché.

**Usage de l’IA (défi Decathlon).** Nous avons utilisé un assistant de programmation (Claude Code) pour ce défi : extraction et adaptation des données des JSON, développement et test des fiches produits. Il n’a pas servi sur l’ensemble du projet. Les choix de conception et la validation sont ceux de l’équipe, et le moteur de personnalisation n’appelle aucun modèle de langage à l’exécution.

La boutique propose aussi un **t-shirt « J’ai visité 2046 »** (création du musée, 15 €, prix indicatif) et un coin **Pause café** (voir ci-dessous).

## Défi Litha Espresso : le loader café

Le composant est un **paquet npm autonome**, sans dépendance ni framework : [`chronos-litha-coffee-loader`](https://www.npmjs.com/package/chronos-litha-coffee-loader). Son code est dans [`litha-coffee-loader/`](litha-coffee-loader) et sa documentation complète dans [`litha-coffee-loader/README.md`](litha-coffee-loader/README.md).

```bash
npm install chronos-litha-coffee-loader
```

```js
import { CoffeeLoader } from 'chronos-litha-coffee-loader'

const cafe = new CoffeeLoader({ drink: 'cappuccino' })
cafe.show()            // durée inconnue
cafe.setProgress(42)   // ou vraie progression, de 0 à 100
cafe.complete()        // le café est prêt, la fenêtre peut être fermée
```

| Exigence du défi | Où c’est fait |
| --- | --- |
| Fenêtre modale avec une machine aux couleurs Litha Espresso | `<dialog>` modal ; machine dessinée en SVG (vert, beige, caramel de la marque) |
| Écoulement du café et verre qui se remplit progressivement | Filets animés, verre vide au départ, couches café, lait et mousse |
| Démarrer et arrêter depuis JavaScript | `show()`, `complete()`, `hide()`, `destroy()`, `track(promesses)` |
| Durée indéterminée et progression réelle de 0 à 100 % | `show()` sans argument, ou `setProgress()` (0–1 ou 0–100) |
| Composant autonome, sans framework | JavaScript pur, aucune dépendance, sans rien créer dans le DOM avant `show()` |
| Paquet npm publié | `chronos-litha-coffee-loader@1.0.0` sur npmjs.com |
| Documentation (installation, usage, personnalisation) | `litha-coffee-loader/README.md` |
| Page de démonstration en ligne | Route `/cafe` du site, et `litha-coffee-loader/demo/index.html` |
| Responsive et accessible, `prefers-reduced-motion` | Voir [Accessibilité](#accessibilité) |

Pour aller plus loin, tout est fait : trois boissons (espresso, café allongé, cappuccino), couleurs et messages personnalisables (FR et EN), vapeur, mousse, grains de café, messages humoristiques, **son facultatif désactivé par défaut**, intégrations Vue, React et Angular, 7 tests automatisés (`npm test` dans le dossier du paquet) et un poids de 14 ko.

Dans le musée, le loader est une **exposition** : près des fenêtres de la boutique, un socle porte une tasse « Je ne suis pas un robot (ou si ?) ». Un clic ouvre « Pause café », où « Préparer un café » lance la machine. En mode « vrai chargement », le verre se remplit au rythme des photos HD des produits réellement téléchargées.

## Accessibilité

- Navigation entière au clavier, focus visible, focus rendu à la fermeture des fenêtres.
- Fenêtres natives `<dialog>` (focus piégé, Échap pour fermer), fermeture au fond uniquement si le geste commence sur le fond.
- Contrastes vérifiés (WCAG AA) sur les trois thèmes de fiche produit.
- Réglages de lecture : taille du texte, lecture épurée, contraste renforcé, espacement, lecture à voix haute.
- Loader : `role="progressbar"`, annonces vocales seulement aux étapes (25, 50, 75 % et « prêt »), animations coupées avec `prefers-reduced-motion`.
- Mise en page responsive, du téléphone au grand écran.

## Commentaires sur la réalisation

**Choix techniques**

- **Une seule scène 3D, des salles pilotées par les données.** `MuseeScene.js` construit une salle à partir d’une liste d’expositions et d’emplacements (socle, cadres sur le mur, mur latéral). La boutique réutilise le même moteur : seuls les emplacements et les cadres changent. Les cartels sont de vrais boutons HTML placés sur les objets, donc lisibles, focalisables et cliquables au clavier.
- **Fiches produits en superposition**, via `<dialog>` natif : on garde la salle en place, le focus est géré par le navigateur et la visite reprend au même endroit.
- **Un moteur de forme, pas trois pages copiées.** Un indice de complexité calculé sur les données du JSON choisit entre les formes essentielle, équilibre et technique. Ajouter un produit revient à ajouter un JSON et, au besoin, un bloc d’adaptation.
- **Personnalisation sans service externe.** Le défi autorise « une API LLM ou un moteur intelligent ». Nous avons choisi un moteur local (règles et tris expliqués) : il répond instantanément, fonctionne hors ligne et ne dépend d’aucune clé.
- **Le loader est un vrai paquet**, pas un composant du site : JavaScript pur, SVG dessiné à la main, styles injectés une seule fois avec le préfixe `lcl-`, rien dans le DOM avant `show()` (compatible rendu serveur). Le site l’utilise tel qu’il est publié sur npm.

**Difficultés rencontrées**

- Adapter trois produits très différents sans trois pages séparées : le seuil de l’indice a dû être revu pour que la raquette tombe dans la forme « équilibre » et non « technique ».
- Les curseurs perdaient le geste quand on relâchait en dehors de la fenêtre, ce qui la fermait : la fermeture au fond n’est plus déclenchée que si le geste commence sur le fond.
- Des données Decathlon incomplètes (couleurs hexadécimales, textes des avis absents, fautes de frappe) : nous avons nettoyé les textes et **signalé ce qui est écrit par l’équipe**.
- Le nom npm `litha-coffee-loader` était déjà pris : le paquet s’appelle `chronos-litha-coffee-loader`.
- Garder le loader léger (14 ko) et accessible : animations coupées avec `prefers-reduced-motion`, annonces vocales seulement aux paliers.

## Structure du dépôt

```
frontend/                  application Vue 3
  src/three/MuseeScene.js  scène 3D des salles et de la boutique
  src/data/                salles, expositions, activités
  src/boutique/            données et moteur des fiches caméléon
  src/components/boutique/ fiches produit, Pause café, souvenir
  src/components/activites/ expériences interactives
  public/data/decathlon/   fiches produits (JSON)
litha-coffee-loader/       paquet npm du loader (src, tests, démo)
backend/                   non utilisé (le site est statique)
```

## Honnêteté des données

- Les fiches produits viennent des JSON Decathlon. Pour la raquette TR500, les données ont été relevées sur decathlon.fr le 4 décembre 2026 (le détail est indiqué dans le fichier JSON).
- Les **avis clients affichés sont des illustrations rédigées par l’équipe** pour montrer le tri intelligent. Seuls la note et le nombre d’avis viennent de Decathlon, et la fiche le dit.
- Les couleurs hexadécimales de certains coloris sont choisies par l’équipe (la fiche ne donne que leur nom).
- Le prix du t-shirt (15 €) est indicatif. Aucun prix n’a été inventé pour les produits Decathlon.
- « Litha Espresso » est la marque du partenaire du défi ; le dessin de la machine est une création originale.
