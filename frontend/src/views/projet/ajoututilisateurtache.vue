<template>
    <div class="container-fluid py-4">
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header bg-white">
              <h3 class="card-title">Affectiation tache</h3>
            </div>
            <div class="card-body">
              <form @submit.prevent="handleSubmitForm" class="p-4 border rounded shadow-sm bg-light">
                <div class="form-group">
                  <label for="utilisateur">Utilisateur<span class="text-danger">*</span></label>
                  <select id="utilisateur" class="form-control" v-model="utilisateur" :class="{ 'is-invalid': utilisateurError }" @blur="validateUtilisateur">
                    <option value="">Sélectionnez un utilisateur</option>
                    <option v-for="utilisateur in utilisateurs" :key="utilisateur.id" :value="utilisateur.id">{{ utilisateur.nom }}{{ utilisateur.prenom }}</option>
                  </select>
                  <div v-if="utilisateurError" class="invalid-feedback">{{ utilisateurError }}</div>
                </div>
                <div class="form-group">
                  <label for="tache">Tache <span class="text-danger">*</span></label>
                  <select id="tache" class="form-control" v-model="tache" :class="{ 'is-invalid': tacheError }" @blur="validateTache">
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
                />
              </div>

                <button type="submit" class="btn btn-success mt-2 mr-2">Enregistrer</button>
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
  
      // Appel des fonctions au montage du composant
      onMounted(fetchUtilisateurs);
      onMounted(fetchTaches);
  
      // Soumission du formulaire
      const handleSubmitForm = handleSubmit(async () => {
        try {
          const formData = {
            utilisateur: utilisateur.value,
            tache: tache.value,
            datedebut: datedebut.value,
            datefin: datefin.value,

          };
  
          // Enregistrement des données via l'API
          const response = await axios.post('http://localhost:5000/api/utilisateurtache/store', formData);
  
          if (response.status < 200 || response.status >= 300) {
            throw new Error('Erreur lors de l\'enregistrement.');
          }
  
          // Afficher une alerte de succès
          Swal.fire({
            icon: 'success',
            title: 'Enregistrement réussi!',
            text: `Utilisateur affecter a tache avec succès.`,
          }).then(() => {
            router.push('/projet/utilisateurtache'); 
          });
        } catch (error) {
          console.error("Erreur lors de l'enregistrement :", error);
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: "Une erreur est survenue lors de l'enregistrement.",
          });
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
  