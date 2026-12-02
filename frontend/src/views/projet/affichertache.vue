<template>
    <div class="container-fluid py-4">
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header bg-white">
              <h3 class="card-title">Ajouter tâche</h3>
            </div>
            <div class="card-body">
              <form @submit.prevent="handleSubmitForm" class="p-4 border rounded shadow-sm bg-light">
  
                <!-- Champ Niveau -->
                <div class="form-group">
                  <label for="niveau">Niveau <span class="text-danger"></span></label>
                  <input
                    type="number"
                    id="niveau"
                    class="form-control"
                    v-model="niveau"
                    min="0"
                    max="1"
                    @change="handleNiveauChange"
                    placeholder="Sélectionnez le niveau (0 ou 1)"
                    :disabled="true" 
                  />
                </div>
  
                <!-- Champ Tâche Parent -->
                <div v-if="niveau === 1" class="form-group">
                  <label for="tacheParent">Tâche parent</label>
                  <select
                    id="tacheParent"
                    class="form-control"
                    v-model="tacheParent"
                    :disabled="true" 
                    >
                    <option value="">Sélectionnez une tâche parent</option>
                    <option v-for="tache in taches" :key="tache.id" :value="tache.id">{{ tache.libelle }}</option>
                  </select>
                </div>
  
                <!-- Champ Libellé -->
                <div class="form-group">
                  <label for="libelle">Libellé de la tâche <span class="text-danger">*</span></label>
                  <input
                    type="text"
                    id="libelle"
                    class="form-control"
                    v-model="libelle"
                    :class="{ 'is-invalid': libelleError }"
                    placeholder="Libellé de la tâche"
                    @blur="validateLibelle"
                    :disabled="true" 
                  />
                  <div v-if="libelleError" class="invalid-feedback">{{ libelleError }}</div>
                </div>
  
                <!-- Champ Projet -->
                <div class="form-group">
                  <label for="projet">Projet <span class="text-danger">*</span></label>
                  <select
                    id="projet"
                    class="form-control"
                    v-model="projet"
                    :class="{ 'is-invalid': projetError }"
                    @blur="validateProjet"
                    :disabled="true" >
                    <option value="">Sélectionnez un projet</option>
                    <option v-for="projet in projets" :key="projet.id" :value="projet.id">{{ projet.libelle }}</option>
                  </select>
                  <div v-if="projetError" class="invalid-feedback">{{ projetError }}</div>
                </div>
  
                <!-- Champ Priorité -->
                <div class="form-group">
                  <label for="priorite">Priorité <span class="text-danger"></span></label>
                  <select
                    id="priorite"
                    class="form-control"
                    v-model="priorite"
                    :disabled="true" 
                    >
                    <option value="Haute">Haute</option>
                    <option value="Moyenne">Moyenne</option>
                    <option value="Basse">Basse</option>
                  </select>
                </div>
  
                <!-- Champ Description -->
                <div class="form-group">
                  <label for="description">Description</label>
                  <input
                    type="text"
                    id="description"
                    class="form-control"
                    v-model="description"
                    :disabled="true" 
                    placeholder="Description de la tâche"
                  />
                </div>
  
                <!-- Champ Status -->
                <div class="form-group">
                  <label for="status">Statut <span class="text-danger"></span></label>
                  <select
                    id="status"
                    class="form-control"
                    :disabled="true" 
                    v-model="status">
                    <option value="Pas commencer">Pas commencer</option>
                    <option value="En cours">En cours</option>
                    <option value="Terminer">Terminer</option>
                  </select>
                </div>
                <router-link to="/projet/tache">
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
  import { ref, onMounted } from 'vue';
  import axios from 'axios';
  import { useRouter } from 'vue-router';
  
  export default {
    setup() {
      const niveau = ref(0);
      const tacheParent = ref(null);
      const projets = ref([]);
      const taches = ref([]);
      const { handleSubmit } = useForm();
      const router = useRouter();
  
      // Champs et validation
      const { value: libelle, errorMessage: libelleError, validate: validateLibelle } = useField(
        'libelle',
        yup.string().required('Le libellé est requis')
      );
      const { value: projet, errorMessage: projetError, validate: validateProjet } = useField(
        'projet',
        yup.string().required('Le projet pour cette tâche est requis')
      );
  
      const description = ref(null);
      const status = ref('Pas commencer'); // Default value
      const priorite = ref('Moyenne'); // Default value
  
      // Appel API pour récupérer les projets
      const fetchProjets = async () => {
        try {
          const response = await axios.get('http://localhost:5000/api/projet/liste');
          projets.value = response.data; // Stocker les projets
        } catch (error) {
          console.error('Erreur lors de la récupération des projets:', error);
        }
      };
  
      // Appel API pour récupérer les tâches
      const fetchTaches = async () => {
        try {
          const response = await axios.get('http://localhost:5000/api/tache/liste');
          taches.value = response.data; // Stocker les tâches
        } catch (error) {
          console.error('Erreur lors de la récupération des tâches:', error);
        }
      };
  
      // Appel API pour récupérer les détails d'une tâche spécifique
      const fetchTacheDetails = async () => {
        const tacheId = router.currentRoute.value.query.tache; // Make sure you're retrieving the correct ID
  
        if (tacheId) {
          try {
            const response = await axios.get(`http://localhost:5000/api/tache/show/${tacheId}`);
            const taskData = response.data;
  
            // Update the form fields with the fetched task details
            libelle.value = taskData.libelle;
            description.value = taskData.description;
            status.value = taskData.status; // Correct assignment for status
            priorite.value = taskData.priorite; // Correct assignment for priorite
            projet.value = taskData.projets?.id; // Assign the project if available
            tacheParent.value = taskData.tache?.id; // Assign the parent task if available
            niveau.value = taskData.niveau;
  
          } catch (error) {
            console.error('Erreur lors de la récupération des détails de la tache:', error);
          }
        }
      };
  
      // Appel des fonctions fetchProjets et fetchTaches lors du montage du composant
      onMounted(() => {
        fetchProjets();
        fetchTaches();
        fetchTacheDetails();
      });
  
  
      const handleSubmitForm = handleSubmit(async () => {
        const tacheId = router.currentRoute.value.query.tache;
  
        if (tacheId) {
          try {
            const formData = {
              libelle: libelle.value,
              projetsId: projet.value,
              niveau: niveau.value,
              description: description.value,
              status: status.value,
              tachesId: tacheParent.value,
              priorite: priorite.value,
            };
  
            const response = await axios.put(`http://localhost:5000/api/tache/update/${tacheId}`, formData);
  
            if (response.status >= 200 && response.status < 300) {
              Swal.fire({
                icon: 'success',
                title: 'Modification réussie!',
                text: `Tâche "${formData.libelle}" a été modifiée avec succès.`,
              }).then(() => {
                router.push('/projet/tache');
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
  
      const handleNiveauChange = () => {
        tacheParent.value = null;
      };
  
      return {
        libelle,
        libelleError,
        validateLibelle,
        projet,
        projetError,
        validateProjet,
        status,
        priorite,
        description,
        taches,
        tacheParent,
        niveau,
        projets,
        handleSubmitForm,
        handleNiveauChange,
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
  