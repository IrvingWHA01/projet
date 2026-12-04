<script setup>
/**
 * Accueil : couverture d’exposition.
 * Titre, dates, une phrase, l’entrée — et un objet réel de la collection.
 */
import { ArrowRight } from 'lucide-vue-next'
import { expositions } from '../data/expositions'
import { etages, salles, salleDeLAnnee } from '../data/salles'

const vedette = expositions.find(e => e.id === 'iphone-2007')
const salleVedette = salleDeLAnnee(vedette.annee)
const premiereSalle = n => salles.find(s => s.etage === n)
</script>

<template>
  <div class="accueil">
    <section class="shell couverture" aria-labelledby="titre-accueil">
      <div class="texte">
        <p class="surtitre">Chronos · Musée des technologies</p>
        <h1 id="titre-accueil">Quarante ans<br />d’inventions</h1>
        <p class="dates" aria-label="De 2006 à 2046"><span>2006</span><span class="tiret" aria-hidden="true" /><span>2046</span></p>
        <p class="phrase">Les objets qui ont changé notre quotidien, et ceux que nous imaginons pour demain.</p>
        <RouterLink to="/museum" class="bouton">Entrer dans le musée <ArrowRight :size="18" :stroke-width="1.75" /></RouterLink>
      </div>

      <figure class="objet">
        <RouterLink :to="`/museum/salle/${salleVedette.id}`" class="cadre" :aria-label="`${vedette.titre}, ${vedette.annee} — voir la salle`">
          <img :src="vedette.image" :alt="vedette.titre" width="627" height="627" fetchpriority="high" />
          <span class="ombre" aria-hidden="true" />
        </RouterLink>
        <figcaption>
          <span class="annee">{{ vedette.annee }}</span>
          <span class="titre">{{ vedette.titre }}</span>
          <span class="categorie">{{ vedette.categorie }} · Étage {{ salleVedette.etage }}</span>
        </figcaption>
      </figure>
    </section>

    <section class="shell parcours" aria-labelledby="titre-parcours">
      <div class="entete-parcours">
        <h2 id="titre-parcours">Le parcours</h2>
        <p>Cinq étages, de l’arrivée du smartphone aux futurs imaginés par l’équipe.</p>
      </div>
      <ol>
        <li v-for="e in etages" :key="e.numero">
          <RouterLink :to="`/museum/salle/${premiereSalle(e.numero).id}`">
            <span class="num">0{{ e.numero }}</span>
            <span class="nom">{{ e.titre }}</span>
            <span class="periode">{{ e.annees.replace('–', ' — ') }}</span>
            <ArrowRight class="fleche" :size="20" :stroke-width="1.5" aria-hidden="true" />
          </RouterLink>
        </li>
      </ol>
    </section>
  </div>
</template>

<style scoped>
.couverture {
  display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); align-items: center;
  gap: clamp(32px, 5vw, 96px); min-height: calc(100svh - 65px); padding-block: clamp(40px, 6vh, 80px);
}
h1 { margin: 28px 0 0; font-size: clamp(48px, 6.6vw, 116px); font-weight: 650; line-height: .94; letter-spacing: -.045em; }
.dates { display: flex; align-items: center; gap: 18px; margin: 30px 0 0; font-size: clamp(22px, 2.2vw, 34px); font-weight: 300; letter-spacing: -.01em; font-variant-numeric: tabular-nums; }
.tiret { width: 48px; height: 1px; background: var(--graphite); }
.phrase { max-width: 440px; margin: 28px 0 40px; font-size: 18px; line-height: 1.6; color: var(--gris); }

.objet { margin: 0; display: flex; flex-direction: column; align-items: stretch; }
.cadre {
  position: relative; display: grid; place-items: center; aspect-ratio: 5 / 4; overflow: hidden;
  background: radial-gradient(ellipse 60% 55% at 50% 45%, #fbfaf8, var(--pierre) 100%);
}
.cadre img { position: relative; z-index: 1; width: auto; height: 78%; max-width: 72%; object-fit: contain; filter: drop-shadow(0 30px 30px rgba(30, 32, 36, .16)); transition: transform .6s cubic-bezier(.2, .7, .2, 1); }
.cadre:hover img { transform: translateY(-6px); }
.ombre { position: absolute; left: 50%; bottom: 9%; width: 34%; height: 18px; transform: translateX(-50%); border-radius: 50%; background: radial-gradient(closest-side, rgba(30, 32, 36, .22), transparent); }
figcaption { display: grid; grid-template-columns: auto 1fr auto; align-items: baseline; gap: 16px; padding-top: 16px; border-top: 1px solid var(--trait); margin-top: 16px; font-size: 14px; }
figcaption .annee { font-weight: 600; font-variant-numeric: tabular-nums; }
figcaption .titre { font-weight: 500; }
figcaption .categorie { color: var(--gris); }

.parcours { padding-block: clamp(56px, 8vw, 120px); border-top: 1px solid var(--trait); }
.entete-parcours { display: flex; justify-content: space-between; align-items: baseline; gap: 24px; flex-wrap: wrap; margin-bottom: 32px; }
h2 { margin: 0; font-size: clamp(28px, 3vw, 44px); font-weight: 600; letter-spacing: -.03em; }
.entete-parcours p { margin: 0; color: var(--gris); max-width: 420px; line-height: 1.6; }
ol { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--graphite); }
li a {
  display: grid; grid-template-columns: 64px 1fr auto 32px; align-items: center; gap: 24px;
  padding: 22px 0; border-bottom: 1px solid var(--trait); transition: color .2s;
}
.num { font-size: 13px; color: var(--gris); font-variant-numeric: tabular-nums; }
.nom { font-size: clamp(19px, 1.8vw, 26px); font-weight: 500; letter-spacing: -.015em; text-decoration: underline; text-decoration-color: transparent; text-underline-offset: 6px; text-decoration-thickness: 1px; transition: text-decoration-color .2s; }
.periode { color: var(--gris); font-variant-numeric: tabular-nums; }
.fleche { color: var(--cobalt); opacity: 0; transform: translateX(-6px); transition: opacity .2s, transform .2s; }
li a:hover .nom, li a:focus-visible .nom { text-decoration-color: currentColor; }
li a:hover .fleche, li a:focus-visible .fleche { opacity: 1; transform: none; }

@media (max-width: 860px) {
  .couverture { grid-template-columns: 1fr; min-height: 0; gap: 40px; }
  .cadre { aspect-ratio: 4 / 3; }
  .phrase { margin-bottom: 32px; }
  li a { grid-template-columns: 40px 1fr 24px; gap: 14px; }
  .periode { grid-column: 2; grid-row: 2; font-size: 14px; }
  .fleche { grid-row: 1 / 3; grid-column: 3; opacity: 1; transform: none; }
  figcaption { grid-template-columns: auto 1fr; }
  figcaption .categorie { grid-column: 1 / -1; }
}
</style>
