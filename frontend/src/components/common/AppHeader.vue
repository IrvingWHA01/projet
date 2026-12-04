<template>
  <header class="site-header">
    <nav class="shell header-inner" aria-label="Navigation principale">
      <RouterLink class="marque" to="/">Chronos</RouterLink>
      <div class="nav-links">
        <RouterLink class="lien" to="/museum">Le musée</RouterLink>
        <RouterLink class="lien optionnel" to="/museum/salle/salle-1">Première salle</RouterLink>
        <RouterLink class="lien" to="/museum/salle/boutique">Boutique</RouterLink>
        <RouterLink class="lien" to="/about">À propos</RouterLink>
      </div>
    </nav>
  </header>
</template>
