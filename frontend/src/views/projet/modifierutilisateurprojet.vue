<template>
    <div class="container-fluid py-4">
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header bg-white">
              <h3 class="card-title">Modification Equipe </h3>
            </div>
            <div class="card-body">
              <form @submit.prevent="handleSubmitForm" class="p-4 border rounded shadow-sm bg-light">
              
                <div class="form-group">
                  <label for="projet">Projet <span class="text-danger">*</span></label>
                  <select id="projet" class="form-control" v-model="projet" :class="{ 'is-invalid': projetError }" @blur="validateProjet">
                    <option value="">Sélectionnez un projet</option>

                    <option v-for="projet in projets" :key="projet.id" :value="projet.id">{{ projet.libelle}}</option>
                  </select>
                  <div v-if="projetError" class="invalid-feedback">{{ projetError }}</div>
                </div>
              
              
              
                <div class="form-group">
                  <label for="utilisateur">Utilisateur<span class="text-danger">*</span></label>
                  <select id="utilisateur" class="form-control" v-model="utilisateur" :class="{ 'is-invalid': utilisateurError }" @blur="validateUtilisateur">
                    <option value="">Sélectionnez un utilisateur</option>
                    <option v-for="utilisateur in utilisateurs" :key="utilisateur.id" :value="utilisateur.id">{{ utilisateur.nom }}{{ utilisateur.prenom }}</option>
                  </select>
                  <div v-if="utilisateurError" class="invalid-feedback">{{ utilisateurError }}</div>
                </div>
                


                <div class="form-group">

                <label for="libelle">Role de l'utilisateur </label>
                  <input
                    type="text"
                    id="libelle"
                    class="form-control"
                    v-model="role"
                    placeholder="Role de l'utilisateur"
                    :disabled="true" 

                  />
                </div>


                <button type="submit" class="btn btn-success mt-2 mr-2">Modifier</button>
                <router-link to="/projet/equipe">
                  <button class="btn btn-danger btn-wave mt-2" type="button">Annuler</button>
                </router-link>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import { useField, useForm } from 'vee-validate';
  import * as yup from 'yup';
  import Swal from 'sweetalert2';
  import axios from 'axios';
  import { useRouter } from 'vue-router';
  import { ref, onMounted } from 'vue';
  
  
  export default {
    setup() {
      const { handleSubmit } = useForm();
      const router = useRouter();
  
      // Champs et validation
      const { value: utilisateur, errorMessage: utilisateurError, validate: validateUtilisateur } = useField(
        'utilisateur',
        yup.string().required('Utilisateur est requis')
      );
      const { value: projet, errorMessage: projetError, validate: validateProjet } = useField(
        'projet',
        yup.string().required('Le projet est requis')
      );
      const role = ref(null); 
      const utilisateurs = ref([]);
      const projets = ref([]);
     


  
      // Récupérer les rôles via l'API
      const fetchUtilisateurs = async () => {
        try {
          const response = await axios.get('http://localhost:5000/api/utilisateur/liste');
          console.log('Réponse de l\'API pour les rôles:', response);
          // Vérification si les données sont bien un tableau
          if (response.data && Array.isArray(response.data)) {
            utilisateurs.value = response.data;  // Assignation des rôles
          } else {
            console.error('Données inattendues reçues de l\'API', response.data);
          }
        } catch (error) {
          console.error('Erreur lors de la récupération des utilisateurs:', error);
        }
      };
  




      // Récupérer les privilèges via l'API
      const fetchProjets = async () => {
        try {
          const response = await axios.get('http://localhost:5000/api/projet/liste');
          console.log('Réponse de l\'API pour les privilèges:', response);
          // Vérification si les données sont bien un tableau
          if (response.data && Array.isArray(response.data)) {
            projets.value = response.data;  // Assignation des privilèges
          } else {
            console.error('Données inattendues reçues de l\'API', response.data);
          }
        } catch (error) {
          console.error('Erreur lors de la récupération des projet:', error);
        }
      };
  


      
      const fetchUtilisateurprojetDetails = async () => {
  const utilisateurprojetId = router.currentRoute.value.query.utilisateurprojet;

  if (utilisateurprojetId) {
    try {
      const response = await axios.get(`http://localhost:5000/api/utilisateurprojet/show/${utilisateurprojetId}`);
      const taskData = response.data;

      // Attribuer uniquement l'ID de l'utilisateur et la tâche
      utilisateur.value = taskData.utilisateur.id;
      projet.value = taskData.projet.id;
      role.value = taskData.role;


    } catch (error) {
      console.error('Erreur lors de la récupération des détails de utilisateurprojet:', error);
    }
  }
};

      // Appel des fonctions au montage du composant
      onMounted(fetchUtilisateurs);
      onMounted(fetchProjets);
      onMounted(fetchUtilisateurprojetDetails);

      const handleSubmitForm = handleSubmit(async () => {
  // Récupération de l'ID utilisateur-projet à partir des paramètres de l'URL
  const utilisateurprojetId = router.currentRoute.value.query.utilisateurprojet;

  if (utilisateurprojetId) {
    try {
      // Préparation des données de formulaire à envoyer
      const formData = {
        utilisateursId: utilisateur.value,  // Utiliser 'utilisateursId' pour correspondre au backend
        projetsId: projet.value, 
        role: role.value,           // Utiliser 'projetsId' pour correspondre au backend
      };

      // Requête de mise à jour via l'API
      const response = await axios.put(`http://localhost:5000/api/utilisateurprojet/update/${utilisateurprojetId}`, formData);

      // Vérification de la réussite de la requête
      if (response.status >= 200 && response.status < 300) {
        // Afficher une alerte de succès
        Swal.fire({
          icon: 'success',
          title: 'Modification réussie!',
          text: `Utilisateur assigné à un projet a été modifié avec succès.`,
        }).then(() => {
          // Rediriger vers la liste des affectations après modification
          router.push('/projet/utilisateurprojet');
        });
      } else {
        throw new Error('Erreur lors de la mise à jour');
      }
    } catch (error) {
      // Afficher une alerte en cas d'échec
      Swal.fire({
        icon: 'error',
        title: 'Échec de la mise à jour!',
        text: 'Une erreur est survenue lors de la mise à jour de la tâche.',
      });
    }
  }
});


     
  
      return {
        utilisateur,
        utilisateurError,
        validateUtilisateur,
        projet,
        projetError,
        validateProjet,
        handleSubmitForm,
        utilisateurs,
        role,
        projets, // Ajout des variables pour être utilisées dans le template
      };
    },
  };
  </script>
  
  <style scoped>
  .is-invalid {
    border-color: red !important;
  }
  .invalid-feedback {
    color: red;
  }
  .table {
    width: 100%;
  }
  .card {
    border-radius: 0.75rem;
  }
  .pagination {
    justify-content: center;
  }
  .btn-wave {
    margin-left: 10px;
  }
  .text-danger {
    color: red;
  }
  </style>
  