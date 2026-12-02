<template>
  <div
    class="collapse navbar-collapse w-auto h-auto h-100"
    id="sidenav-collapse-main"
  >
    <ul class="navbar-nav">
      <li class="nav-item">
        <sidenav-item
          url="/dashboard-default"
          :class="getRoute() === 'dashboard-default' ? 'active' : ''"
          :navText="this.$store.state.isRTL ? 'لوحة القيادة' : 'Dashboard'"
        >
          <template v-slot:icon>
            <i class="ni ni-tv-2 text-primary text-sm opacity-10"></i>
          </template>
        </sidenav-item>
      </li>

      <li class="nav-item">
        <div class="nav-link cursor-pointer" @click.prevent="useDropDown()">
          <div
            class="icon icon-shape icon-sm text-center d-flex align-items-center justify-content-center"
          >
            <i class="fab fa-vuejs text-info text-sm opacity-10"></i>
          </div>
         Gestionnaires
          <i v-if="!dropDownStatus" class="ms-3 fas fa-angle-right"></i>
          <i v-else class="ms-3 fas fa-angle-down"></i>
        </div>
        <ul v-if="dropDownStatus">
          <sidenav-item
            url="/projet/tache"
            :class="getRoute() === 'projet/tache' ? 'active' : ''"
            navText="Taches"
          >
            <template v-slot:icon>
              <i class="fas fa-user-circle text-dark text-sm opacity-10"></i>
            </template>
          </sidenav-item>
    

          <sidenav-item
            url="/projet/projet"
            :class="getRoute() === 'projet/projet' ? 'active' : ''"
            navText="Projet"
          >
            <template v-slot:icon>
              <i class="fas fa-user-edit text-dark text-sm opacity-10"></i>
            </template>
          </sidenav-item>

          <sidenav-item
            url="/projet/module"
            :class="getRoute() === 'projet/module' ? 'active' : ''"
            navText="Module"
          >
            <template v-slot:icon>
              <i class="fas fa-user-edit text-dark text-sm opacity-10"></i>
            </template>
          </sidenav-item>


          <sidenav-item
            url="/projet/statuttache"
            :class="getRoute() === 'projet/statuttache' ? 'active' : ''"
            navText="Statut"
          >
            <template v-slot:icon>
              <i class="fas fa-user-edit text-dark text-sm opacity-10"></i>
            </template>
          </sidenav-item>


          <sidenav-item
            url="/projet/utilisateurtache"
            :class="getRoute() === 'projet/utilisateurtache' ? 'active' : ''"
            navText="Utilisateur Tache"
          >
            <template v-slot:icon>
              <i class="fas fa-user-edit text-dark text-sm opacity-10"></i>
            </template>
          </sidenav-item>


          
          <sidenav-item
            url="/projet/utilisateurprojet"
            :class="getRoute() === 'projet/utilisateurprojet' ? 'active' : ''"
            navText="Equipe"
          >
            <template v-slot:icon>
              <i class="fas fa-user-edit text-dark text-sm opacity-10"></i>
            </template>
          </sidenav-item>


         
        </ul>
      </li>






      <li class="nav-item">
        <div class="nav-link cursor-pointer" @click.prevent="useDropDown()">
          <div
            class="icon icon-shape icon-sm text-center d-flex align-items-center justify-content-center"
          >
            <i class="fab fa-vuejs text-info text-sm opacity-10"></i>
          </div>
         Personnel
          <i v-if="!dropDownStatus" class="ms-3 fas fa-angle-right"></i>
          <i v-else class="ms-3 fas fa-angle-down"></i>
        </div>
        <ul v-if="dropDownStatus">
        
          <sidenav-item
            url="/projet/utilisateur"
            :class="getRoute() === 'projet/utilisateur' ? 'active' : ''"
            navText="Utilisateur"
          >
            <template v-slot:icon>
              <i class="fas fa-user-edit text-dark text-sm opacity-10"></i>
            </template>
          </sidenav-item>
        
        </ul>
      </li>












      <li class="nav-item">
        <div class="nav-link cursor-pointer" @click.prevent="useDropDown()">
          <div
            class="icon icon-shape icon-sm text-center d-flex align-items-center justify-content-center"
          >
            <i class="fab fa-vuejs text-info text-sm opacity-10"></i>
          </div>
         Paramètres
          <i v-if="!dropDownStatus" class="ms-3 fas fa-angle-right"></i>
          <i v-else class="ms-3 fas fa-angle-down"></i>
        </div>
        <ul v-if="dropDownStatus">

          <sidenav-item
            url="/projet/departement"
            :class="getRoute() === 'projet/departement' ? 'active' : ''"
            navText="Departement"
          >
            <template v-slot:icon>
              <i class="fas fa-user-edit text-dark text-sm opacity-10"></i>
            </template>
          </sidenav-item>

            <sidenav-item
            url="/projet/societe"
            :class="getRoute() === 'projet/societe' ? 'active' : ''"
            navText="Societe"
          >
            <template v-slot:icon>
              <i class="fas fa-user-edit text-dark text-sm opacity-10"></i>
            </template>
          </sidenav-item>

          
          <sidenav-item
            url="/projet/role"
            :class="getRoute() === 'projet/role' ? 'active' : ''"
            navText="Role"
          >
            <template v-slot:icon>
              <i class="fas fa-user-edit text-dark text-sm opacity-10"></i>
            </template>
          </sidenav-item>

          <sidenav-item
            url="/projet/privilege"
            :class="getRoute() === 'projet/privilege' ? 'active' : ''"
            navText="Privilege"
          >
            <template v-slot:icon>
              <i class="fas fa-user-edit text-dark text-sm opacity-10"></i>
            </template>
          </sidenav-item>



          <sidenav-item
            url="/projet/roleprivilege"
            :class="getRoute() === 'projet/roleprivilege' ? 'active' : ''"
            navText="RolePrivilege"
          >
            <template v-slot:icon>
              <i class="fas fa-user-edit text-dark text-sm opacity-10"></i>
            </template>
          </sidenav-item>

        </ul>
      </li>

   
    </ul>
  </div>
  <div class="pt-3 mx-3 mt-3 sidenav-footer">
   
  </div>
</template>
<script>
import SidenavItem from "./SidenavItem.vue";

export default {
  name: "SidenavList",
  props: {
    cardBg: String,
  },
  data() {
    return {
      title: "Argon Dashboard 2",
      controls: "dashboardsExamples",
      isActive: "active",
      dropDownStatus: true,
    };
  },
  components: {
    SidenavItem,
 
  },
  mounted() {},
  methods: {
    getRoute() {
      const routeArr = this.$route.path.split("/");
      return routeArr[1];
    },
    useDropDown() {
      this.dropDownStatus = !this.dropDownStatus;
    },
  },
};
</script>
