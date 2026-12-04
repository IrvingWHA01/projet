import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '../layouts/MainLayout.vue'
import HomeView from '../views/HomeView.vue'
import { salleDeLAnnee } from '../data/salles'

export default createRouter({
  history: createWebHistory(),
  // Ancres internes (#section) : on va à la section ; sinon, haut de page
  scrollBehavior: (to, from, sauve) => {
    if (sauve) return sauve
    if (to.hash) return { el: to.hash, top: 120 }
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      component: MainLayout,
      children: [
        { path: '', name: 'home', component: HomeView },
        { path: 'museum', component: () => import('../views/MuseumHallView.vue') },
        // Ancien lien par année (/museum/2016) : ouvre la salle qui contient cette année.
        {
          path: 'museum/:annee(\\d{4})',
          redirect: to => {
            const salle = salleDeLAnnee(to.params.annee)
            return salle ? `/museum/salle/${salle.id}` : '/museum'
          }
        },
        { path: 'about', component: () => import('../views/AboutView.vue') },
        // Démo en ligne du composant du défi Litha Espresso
        { path: 'cafe', component: () => import('../views/CafeView.vue') }
      ]
    },
    // Salle en plein écran (sans en-tête ni pied de page)
    { path: '/museum/salle/:id', component: () => import('../views/RoomView.vue'), props: true },
    // La boutique est une salle du parcours : les fiches produits s’ouvrent dans la salle
    { path: '/boutique', redirect: '/museum/salle/boutique' },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})
