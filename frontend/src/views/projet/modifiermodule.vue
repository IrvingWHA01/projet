<template>
    <div class="container-fluid py-4">
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header bg-white">
              <h3 class="card-title">Modifier module</h3>
            </div>
            <div class="card-body">
              <form @submit.prevent="handleSubmitForm" class="p-4 border rounded shadow-sm bg-light">
                <!-- Libellé du projet -->
                <div class="form-group">
                  <label for="libelle">Libellé du Module <span class="text-danger">*</span></label>
                  <input
                    type="text"
                    id="libelle"
                    class="form-control"
                    v-model="libelle"
                    :class="{ 'is-invalid': libelleError }"
                    placeholder="Libellé du projet"
                    @blur="validateLibelle"
                  />
                  <div v-if="libelleError" class="invalid-feedback">{{ libelleError }}</div>
                </div>
  
                <!-- Sélection du projet parent -->
                <div class="form-group">
                  <label for="projetParent">Projet</label>
                  <select
                    id="projetParent"
                    class="form-control"
                    v-model="projetParent">
                    <option value="">Sélectionnez un module</option>
                    <option v-for="projet in projets" :key="projet.id" :value="projet.id">{{ projet.libelle }}</option>
                  </select>
                </div>
  
                <!-- Description du projet -->
                <div class="form-group">
                  <label for="description">Description <span class="text-danger">*</span></label>
                  <input
                    type="text"
                    id="description"
                    class="form-control"
                    v-model="description"
                    :class="{ 'is-invalid': descriptionError }"
                    placeholder="Description du projet"
                    @blur="validateDescription"
                  />
                  <div v-if="descriptionError" class="invalid-feedback">{{ descriptionError }}</div>
                </div>
  
                <!-- Date de début du projet -->
                <div class="form-group">
                  <label for="datedebut">Date début <span class="text-danger">*</span></label>
                  <input
                    type="date"
                    id="datedebut"
                    class="form-control"
                    v-model="datedebut"
                    :class="{ 'is-invalid': datedebutError }"
                    @blur="validateDatedebut"
                  />
                  <div v-if="datedebutError" class="invalid-feedback">{{ datedebutError }}</div>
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
  
                <!-- Boutons Enregistrer et Annuler -->
                <button type="submit" class="btn btn-success mt-2 mr-2">Enregistrer</button>
                <router-link to="/projet/societe">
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
  import { ref, onMounted } from 'vue';
  import { useRouter } from 'vue-router'; 
  import axios from 'axios';
  
  export default {
    setup() {
      const { handleSubmit } = useForm();
      const projetParent = ref(null);
      const projets = ref([]);
  
      const router = useRouter();
  
      // Validation with Yup
      const { value: libelle, errorMessage: libelleError, validate: validateLibelle } = useField(
        'libelle',
        yup.string().required('Libellé est requis')
      );
      const { value: description, errorMessage: descriptionError, validate: validateDescription } = useField(
        'description',
        yup.string().required('Description est requise')
      );
      const { value: datedebut, errorMessage: datedebutError, validate: validateDatedebut } = useField(
        'datedebut',
        yup.string().required('Date début est requise')
      );
      const datefin = ref(null);
  
      // Fetch projects
      const fetchProjets = async () => {
        try {
          const response = await axios.get('http://localhost:5000/api/projet/liste');
          projets.value = response.data;
        } catch (error) {
          console.error("Erreur lors de la récupération des projets:", error);
        }
      };
  
      // Fetch project details
      const fetchProjetDetails = async () => {
        const projetId = router.currentRoute.value.query.projet;
  
        if (projetId) {
          try {
            const response = await axios.get(`http://localhost:5000/api/projet/show/${projetId}`);
            const taskData = response.data;
  
            // Update the form fields with fetched details
            libelle.value = taskData.libelle;
            description.value = taskData.description;
            datedebut.value = taskData.datedebut.split('T')[0];  // Adjust for date format
            datefin.value = taskData.datefin ? taskData.datefin.split('T')[0] : ''; 
            projetParent.value = taskData.projet?.id || ''; // Handle parent project
          } catch (error) {
            console.error('Erreur lors de la récupération des détails du projet:', error);
          }
        }
      };
  
      onMounted(() => {
        fetchProjets();
        fetchProjetDetails();
      });
  
  
    
      const handleSubmitForm = handleSubmit(async () => {
        const projetId = router.currentRoute.value.query.projet;
  
        if (projetId) {
          try {
            const formData = {
              libelle: libelle.value,
              description: description.value,
              datedebut: datedebut.value,
              datefin: datefin.value,
              projetId: projetParent.value,
            };
  
            const response = await axios.put(`http://localhost:5000/api/projet/update/${projetId}`, formData);
  
            if (response.status >= 200 && response.status < 300) {
              Swal.fire({
                icon: 'success',
                title: 'Modification réussie!',
                text: `Projet "${formData.libelle}" a été modifié avec succès.`,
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
        libelle,
        libelleError,
        validateLibelle,
        description,
        descriptionError,
        validateDescription,
        datedebut,
        datedebutError,
        validateDatedebut,
        datefin,
        projets,
        projetParent,
        handleSubmitForm,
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
      </style>
      
      <style scoped>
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
      .is-invalid {
        border-color: red;
      }
      .text-danger {
        color: red;
      }
      .invalid-feedback {
        color: red; /* Texte rouge pour les messages d'erreur */
      }
      </style>
      