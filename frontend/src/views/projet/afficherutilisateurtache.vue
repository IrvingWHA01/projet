<template>
    <div class="container-fluid py-4">
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header bg-white">
              <h3 class="card-title">Affectation tache</h3>
            </div>
            <div class="card-body">
              <form @submit.prevent="handleSubmitForm" class="p-4 border rounded shadow-sm bg-light">
                <div class="form-group">
                  <label for="utilisateur">Utilisateur<span class="text-danger">*</span></label>
                  <select id="utilisateur" class="form-control" v-model="utilisateur" 
                  :disabled="true" 
                  :class="{ 'is-invalid': utilisateurError }" @blur="validateUtilisateur">
                    <option value="">Sélectionnez un utilisateur</option>
                    <option v-for="utilisateur in utilisateurs" :key="utilisateur.id" :value="utilisateur.id">{{ utilisateur.nom }}{{ utilisateur.prenom }}</option>
                  </select>
                  <div v-if="utilisateurError" class="invalid-feedback">{{ utilisateurError }}</div>
                </div>
                <div class="form-group">
                  <label for="tache">Tache <span class="text-danger">*</span></label>
                  <select id="tache" class="form-control" v-model="tache"
                  :disabled="true" 
                  :class="{ 'is-invalid': tacheError }" @blur="validateTache">
                    <option value="">Sélectionnez une tache</option>

                    <option v-for="tache in taches" :key="tache.id" :value="tache.id">{{ tache.libelle}}</option>
                  </select>
                  <div v-if="tacheError" class="invalid-feedback">{{ tacheError }}</div>
                </div>




                <div class="form-group">
                <label for="datedebut">Date début </label>
                <input
                  type="date"
                  id="datedebut"
                  class="form-control"
                  v-model="datedebut"
                  :disabled="true" 

                />
              </div>

              <!-- Date de fin du projet -->
              <div class="form-group">
                <label for="datefin">Date fin</label>
                <input
                  type="date"
                  id="datefin"
                  class="form-control"
                  v-model="datefin"
                  :disabled="true" 

                />
              </div>

              <router-link to="/projet/utilisateurtache">
                <button class="btn btn-danger btn-wave mt-2 w-100" type="button">
                Annuler
                </button>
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
      const { value: tache, errorMessage: tacheError, validate: validateTache } = useField(
        'tache',
        yup.string().required('La tache est requise')
      );
  
      const utilisateurs = ref([]);
      const taches = ref([]);
      const datedebut = ref(null);
      const datefin = ref(null);


  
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
      const fetchTaches = async () => {
        try {
          const response = await axios.get('http://localhost:5000/api/tache/liste');
          console.log('Réponse de l\'API pour les privilèges:', response);
          // Vérification si les données sont bien un tableau
          if (response.data && Array.isArray(response.data)) {
            taches.value = response.data;  // Assignation des privilèges
          } else {
            console.error('Données inattendues reçues de l\'API', response.data);
          }
        } catch (error) {
          console.error('Erreur lors de la récupération des privilèges:', error);
        }
      };


      const fetchUtilisateurtacheDetails = async () => {
  const utilisateurtacheId = router.currentRoute.value.query.utilisateurtache;

  if (utilisateurtacheId) {
    try {
      const response = await axios.get(`http://localhost:5000/api/utilisateurtache/show/${utilisateurtacheId}`);
      const taskData = response.data;

      // Attribuer uniquement l'ID de l'utilisateur et la tâche
      utilisateur.value = taskData.utilisateur.id;
      tache.value = taskData.tache.id;

      // Vérifiez si datedebut et datefin existent avant d'utiliser split()
      datedebut.value = taskData.datedebut ? taskData.datedebut.split('T')[0] : '';  
      datefin.value = taskData.datefin ? taskData.datefin.split('T')[0] : ''; 

    } catch (error) {
      console.error('Erreur lors de la récupération des détails de utilisateurtache:', error);
    }
  }
};


  
      // Appel des fonctions au montage du composant
      onMounted(fetchUtilisateurs);
      onMounted(fetchTaches);
      onMounted(fetchUtilisateurtacheDetails);
  
    
      const handleSubmitForm = handleSubmit(async () => {
      const utilisateurtacheId = router.currentRoute.value.query.utilisateurtache;

      if (utilisateurtacheId) {
        try {
          const formData = {
            utilisateur: utilisateur.value,
            tache: tache.value,
            datedebut: datedebut.value,
            datefin: datefin.value,
          };

          const response = await axios.put(`http://localhost:5000/api/utilisateurtache/update/${utilisateurtacheId}`, formData);

          if (response.status >= 200 && response.status < 300) {
            Swal.fire({
              icon: 'success',
              title: 'Modification réussie!',
              text: `Utilisateur assigné a une tache a été modifié avec succès.`,
            }).then(() => {
              router.push('/projet/projet');
            });
          } else {
            throw new Error('Erreur lors de la mise à jour');
          }
        } catch (error) {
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
        tache,
        tacheError,
        datedebut,
        datefin,
        validateTache,
        handleSubmitForm,
        utilisateurs,
        taches, // Ajout des variables pour être utilisées dans le template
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
  