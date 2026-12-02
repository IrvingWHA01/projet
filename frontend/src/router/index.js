import { createRouter, createWebHistory } from "vue-router";
import Dashboard from "../views/Dashboard.vue";
import Tables from "../views/Tables.vue";

import tache from "../views/projet/tache.vue";
import ajouttache from "../views/projet/ajouttache.vue";
import modifiertache from "../views/projet/modifiertache.vue";
import affichertache from "../views/projet/affichertache.vue";




import projet from "../views/projet/projet.vue";
import ajoutprojet from "../views/projet/ajoutprojet.vue";
import modifierprojet from "../views/projet/modifierprojet.vue";
import afficherprojet from "../views/projet/afficherprojet.vue";





import module from "../views/projet/module.vue";
import ajoutmodule from "../views/projet/ajoutmodule.vue";
import modifiermodule from "../views/projet/modifiermodule.vue";
import affichermodule from "../views/projet/affichermodule.vue";




import departement from "../views/projet/departement.vue";
import ajoutdepartement from "../views/projet/ajoutdepartement.vue";
import modifierdepartement from "../views/projet/modifierdepartement.vue";
import afficherdepartement from "../views/projet/afficherdepartement.vue";




import societe from "../views/projet/societe.vue";
import modifiersociete from "../views/projet/modifiersociete.vue";
import affichersociete from "../views/projet/affichersociete.vue";


import ajoutsociete from "../views/projet/ajoutsociete.vue";

import role from "../views/projet/role.vue";
import ajoutrole from "../views/projet/ajoutrole.vue";
import modifierrole from "../views/projet/modifierrole.vue";
import afficherrole from "../views/projet/afficherrole.vue";




import privilege from "../views/projet/privilege.vue";
import ajoutprivilege from "../views/projet/ajoutprivilege.vue";
import modifierprivilege from "../views/projet/modifierprivilege.vue";
import afficherprivilege from "../views/projet/afficherprivilege.vue";




import equipe from "../views/projet/equipe.vue";
import ajoutequipe from "../views/projet/ajoutequipe.vue";
import modifierequipe from "../views/projet/modifierequipe.vue";
import afficherequipe from "../views/projet/afficherequipe.vue";



import equipeprojet from "../views/projet/equipeprojet.vue";


import utilisateurtache from "../views/projet/utilisateurtache.vue";
import ajoututilisateurtache from "../views/projet/ajoututilisateurtache.vue";
import modifierutilisateurtache from "../views/projet/modifierutilisateurtache.vue";
import afficherutilisateurtache from "../views/projet/afficherutilisateurtache.vue";


import statuttache from "../views/projet/statuttache.vue";
import ajoutstatuttache from "../views/projet/ajoutstatuttache.vue";
import modifierstatuttache from "../views/projet/modifierstatuttache.vue";
import afficherstatuttache from "../views/projet/afficherstatuttache.vue";







import utilisateurprojet from "../views/projet/utilisateurprojet.vue";
import ajoututilisateurprojet from "../views/projet/ajoututilisateurprojet.vue";
import modifierutilisateurprojet from "../views/projet/modifierutilisateurprojet.vue";
import afficherutilisateurprojet from "../views/projet/afficherutilisateurprojet.vue";




import roleprivilege from "../views/projet/roleprivilege.vue";
import ajoutroleprivilege from "../views/projet/ajoutroleprivilege.vue";
import afficherroleprivilege from "../views/projet/afficherroleprivilege.vue";
import modifierroleprivilege from "../views/projet/modifierroleprivilege.vue";








import utilisateur from "../views/projet/utilisateur.vue";
import ajoututilisateur from "../views/projet/ajoututilisateur.vue";
import modifierutilisateur from "../views/projet/modifierutilisateur.vue";
import afficherutilisateur from "../views/projet/afficherutilisateur.vue";








import Billing from "../views/Billing.vue";
import VirtualReality from "../views/VirtualReality.vue";
import RTL from "../views/Rtl.vue";
import Profile from "../views/Profile.vue";
import Signup from "../views/Signup.vue";
import Signin from "../views/Signin.vue";
import Login from "../views/auth/Login.vue";
import Register from "../views/auth/Register.vue";
import UserProfile from "../views/examplesApi/UserProfile/EditUserProfile.vue";
import UserManagement from "../views/examplesApi/UserManagement/ListUserPage.vue";
import ForgotPassword from "../views/auth/ForgotPassword.vue";
import ResetPassword from "../views/auth/ResetPassword.vue";
import auth from "../middleware/auth";
import guest from "../middleware/guest";

const routes = [

 
  
  {
    path: "/",
    name: "/",
    redirect: "/login",
  },
  {
    path: "/dashboard-default",
    name: "Dashboard",
    component: Dashboard,
   
  
  },
  {
    path: "/examples/user-profile",
    name: "User Profile",
    component: UserProfile,
    meta: {
      middleware: auth,
    },
  },
  {
    path: "/examples/user-management/list-users",
    name: "User Managemant",
    component: UserManagement,
    meta: {
      middleware: auth,
    },
  },
  {
    path: "/tables",
    name: "Tables",
    component: Tables,
  },

  {
    path: "/projet/tache",
    name: "tache",
    component: tache,
  },

  
  {
    path: "/projet/modifiertache",
    name: "modifiertache",
    component: modifiertache,
  },

 
  {
    path: "/projet/affichertache",
    name: "affichertache",
    component: affichertache,
  },


  {
    path: "/projet/ajouttache",
    name: "ajouttache",
    component: ajouttache,
  },

  
  {
    path: "/projet/projet",
    name: "projet",
    component: projet,
  },
  {
    path: "/projet/ajoutprojet",
    name: "ajoutprojet",
    component: ajoutprojet,
  },
  {
    path: "/projet/modifierprojet",
    name: "modifierprojet",
    component: modifierprojet,
  },

  {
    path: "/projet/afficherprojet",
    name: "afficherprojet",
    component: afficherprojet,
  },


  {
    path: "/projet/utilisateurtache",
    name: "utilisateurtache",
    component: utilisateurtache,
  },

  {
    path: "/projet/ajoututilisateurtache",
    name: "ajoututilisateurtache",
    component: ajoututilisateurtache,
  },
  {
    path: "/projet/modifierutilisateurtache",
    name: "modifierutilisateurtache",
    component: modifierutilisateurtache,
  },
  {
    path: "/projet/afficherutilisateurtache",
    name: "afficherutilisateurtache",
    component: afficherutilisateurtache,
  },

  {
    path: "/projet/departement",
    name: "departement",
    component: departement,
  },


  {
    path: "/projet/ajoutdepartement",
    name: "ajoutdepartement",
    component: ajoutdepartement,
  },

  {
    path: "/projet/modifierdepartement",
    name: "modifierdepartement",
    component: modifierdepartement,
  },

  
  {
    path: "/projet/afficherdepartement",
    name: "afficherdepartement",
    component: afficherdepartement,
  },


  {
    path: "/projet/societe",
    name: "societe",
    component: societe,
  },

  {
    path: "/projet/ajoutsociete",
    name: "ajoutsociete",
    component: ajoutsociete,
  },

  {
    path: "/projet/modifiersociete",
    name: "modifiersociete",
    component: modifiersociete,
  },

  {
    path: "/projet/affichersociete",
    name: "affichersociete",
    component: affichersociete,
  },


  {
    path: "/projet/role",
    name: "role",
    component: role,
  },

  {
    path: "/projet/ajoutrole",
    name: "ajoutrole",
    component: ajoutrole,
  },
 
  {
    path: "/projet/afficherrole",
    name: "afficherrole",
    component: afficherrole,
  },

  {
    path: "/projet/modifierrole",
    name: "modifierrole",
    component: modifierrole,
  },



  {
    path: "/projet/privilege",
    name: "privilege",
    component: privilege,
  },
  {
    path: "/projet/ajoutprivilege",
    name: "ajoutprivilege",
    component: ajoutprivilege,
  },

  {
    path: "/projet/modifierprivilege",
    name: "modifierrivilege",
    component:modifierprivilege,
  },

  {
    path: "/projet/afficherprivilege",
    name: "afficherivilege",
    component:afficherprivilege,
  },


  {
    path: "/projet/equipe",
    name: "equipe",
    component: equipe,
  },
  {
    path: "/projet/ajoutequipe",
    name: "ajoutequipe",
    component: ajoutequipe,
  },

  {
    path: "/projet/modifierequipe",
    name: "modifierequipe",
    component: modifierequipe,
  },

  {
    path: "/projet/afficherequipe",
    name: "afficherequipe",
    component: afficherequipe,
  },

 
  {
    path: "/projet/statuttache",
    name: "statuttache",
    component: statuttache,
  },


  
  {
    path: "/projet/ajoutstatuttache",
    name: "ajoutstatuttache",
    component: ajoutstatuttache,
  },

  {
    path: "/projet/afficherstatuttache",
    name: "afficherstatuttache",
    component: afficherstatuttache,
  },

  {
    path: "/projet/modifierstatuttache",
    name: "modifierstatuttache",
    component: modifierstatuttache,
  },


  {
    path: "/projet/equipeprojet",
    name: "equipeprojet",
    component: equipeprojet,
  },

  {
    path: "/projet/utilisateur",
    name: "utilisateur",
    component: utilisateur,
  },


  {
    path: "/projet/afficherutilisateur",
    name: "afficherutilisateur",
    component: afficherutilisateur,
  },

  {
    path: "/projet/modifierutilisateur",
    name: "modifierutilisateur",
    component: modifierutilisateur,
  },


  
  {
    path: "/projet/ajoututilisateur",
    name: "ajoututilisateur",
    component: ajoututilisateur,
  },

  {
    path: "/projet/utilisateurtache",
    name: "utilisateurtache",
    component: utilisateurtache,
  },

  {
    path: "/projet/utilisateurprojet",
    name: "utilisateurprojet",
    component: utilisateurprojet,
  },




  {
    path: "/projet/ajoututilisateurprojet",
    name: "ajoututilisateurprojet",
    component: ajoututilisateurprojet,
  },

  {
    path: "/projet/modifierutilisateurprojet",
    name: "modifierutilisateurprojet",
    component: modifierutilisateurprojet,
  },
  
  {
    path: "/projet/afficherutilisateurprojet",
    name: "afficherutilisateurprojet",
    component: afficherutilisateurprojet,
  },
  


  {
    path: "/projet/roleprivilege",
    name: "roleprivilege",
    component: roleprivilege,
  },


  {
    path: "/projet/ajoutroleprivilege",
    name: "ajoutroleprivilege",
    component: ajoutroleprivilege,
  },


  
  {
    path: "/projet/afficherroleprivilege",
    name: "afficherroleprivilege",
    component: afficherroleprivilege,
  },

  {
    path: "/projet/modifierroleprivilege",
    name: "modifierrroleprivilege",
    component: modifierroleprivilege,
  },



  
  {
    path: "/projet/module",
    name: "module",
    component: module,
  },

  {
    path: "/projet/ajoutmodule",
    name: "ajoutmodule",
    component: ajoutmodule,
  },


  
  {
    path: "/projet/affichermodule",
    name: "affichermodule",
    component: affichermodule,
  },


   
  {
    path: "/projet/modifiermodule",
    name: "modifiermodule",
    component: modifiermodule,
  },



  {
    path: "/billing",
    name: "Billing",
    component: Billing,
  },
  {
    path: "/virtual-reality",
    name: "Virtual Reality",
    component: VirtualReality,
  },
  {
    path: "/rtl-page",
    name: "RTL",
    component: RTL,
  },
  {
    path: "/profile",
    name: "Profile",
    component: Profile,
  },
  {
    path: "/signin",
    name: "Signin",
    component: Signin,
  },
  {
    path: "/signup",
    name: "Signup",
    component: Signup,
  },
  {
    path: "/login",
    name: "Login",
    component: Login,
    meta: {
      middleware: guest,
    },
  },
  {
    path: "/register",
    name: "Register",
    component: Register,
    meta: {
      middleware: guest,
    },
  },
  {
    path: "/password/forgot",
    name: "Forgot Password",
    component: ForgotPassword,
    meta: {
      middleware: guest,
    },
  },
  {
    path: "/password/reset",
    name: "Reset Password",
    component: ResetPassword,
    meta: {
      middleware: guest,
    },
  },
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
  linkActiveClass: "active",
});

// Creates a nextMiddleware() function which not only
// runs the default next() callback but also triggers
// the subsequent Middleware function.
function nextFactory(context, middleware, index) {
  const subsequentMiddleware = middleware[index];
  // If no subsequent Middleware exists,
  // the default next() callback is returned.
  if (!subsequentMiddleware) return context.next;

  return (...parameters) => {
    // Run the default Vue Router next() callback first.
    context.next(...parameters);
    // Then run the subsequent Middleware with a new
    // nextMiddleware() callback.
    const nextMiddleware = nextFactory(context, middleware, index + 1);
    subsequentMiddleware({ ...context, next: nextMiddleware });
  };
}

router.beforeEach((to, from, next) => {
  if (to.meta.middleware) {
    const middleware = Array.isArray(to.meta.middleware)
      ? to.meta.middleware
      : [to.meta.middleware];
    const context = { from, next, to, router };
    const nextMiddleware = nextFactory(context, middleware, 1);

    return middleware[0]({ ...context, next: nextMiddleware });
  }

  return next();
});

export default router;
