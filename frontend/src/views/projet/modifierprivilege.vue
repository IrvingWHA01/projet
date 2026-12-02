<template>
    <div class="container-fluid py-4">
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header bg-white">
              <h3 class="card-title">Ajouter privilège</h3>
            </div>
            <div class="card-body">
              <form @submit.prevent="handleSubmitForm" class="p-4 border rounded shadow-sm bg-light">
                <!-- Nom (champ requis) -->
                <div class="form-group">
                  <label for="nom">Nom du Privilège <span class="text-danger">*</span></label>
                  <input
                    type="text"
                    id="nom"
                    class="form-control"
                    v-model="nom"
                    :class="{ 'is-invalid': nomError }"
                    placeholder="Nom du privilège"
                    @blur="validateNom"
                  />
                  <div v-if="nomError" class="invalid-feedback">{{ nomError }}</div>
                </div>
  
                <div class="form-group">
                  <label for="description">Description</label>
                  <input
                    type="text"
                    id="description"
                    class="form-control"
                    v-model="description"
                    placeholder="Description de la ressource"
                  />
                </div>
  
                <div class="form-group">
                  <label for="ressource">Ressource</label>
                  <input
                    type="text"
                    id="ressource"
                    class="form-control"
                    v-model="resource"
                    placeholder="Ressource"
                  />
                </div>
  
                <!-- Boutons Enregistrer et Annuler -->
                <button type="submit" class="btn btn-success mt-2 mr-2">
                  Modifier
                </button>
  
                <router-link to="/projet/societe">
                  <button class="btn btn-danger btn-wave mt-2" type="button">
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
  import { useRouter } from 'vue-router'; // Importer useRouter
  
  export default {
    setup() {
      const { handleSubmit } = useForm();
      const router = useRouter(); // Utiliser useRouter pour accéder au routeur
  
      // Validation avec Yup pour le champ "Nom"
      const { value: nom, errorMessage: nomError, validate: validateNom } = useField(
        'nom',
        yup.string().required('Le nom est requis')
      );
  
      const description = ref(null); 
      const resource = ref(null); 
  
      // Gestion de la soumission du formulaire
      const fetchPrivilegeDetails = async () => {
        const privilegeId = router.currentRoute.value.query.privilege; // Corrected variable name
  
        if (privilegeId) { 
          try {
            const response = await axios.get(`http://localhost:5000/api/privilege/show/${privilegeId}`); // Use privilegeId instead of privilege
            const taskData = response.data;
  
            nom.value = taskData.nom;
            resource.value = taskData.resource;
            description.value = taskData.description;
          } catch (error) {
            console.error('Erreur lors de la récupération des détails du privilège:', error);
          }
        }
      };
  
      onMounted(fetchPrivilegeDetails); 
  
      

      const handleSubmitForm = handleSubmit(async () => {
        const privilegeId = router.currentRoute.value.query.privilege; // Get role ID from the query parameters
  
        if (privilegeId) {
          try {
            const formData = {
                nom: nom.value,
            resource: resource.value,
            description: description.value,            };
  
            // Use PUT request to update the role
            const response = await axios.put(`http://localhost:5000/api/privilege/update/${privilegeId}`, formData); // Make sure the endpoint is correct
  
            // Check if the response status indicates success
            if (response.status >= 200 && response.status < 300) {
              Swal.fire({
                icon: 'success',
                title: 'Modification réussie!',
                text: `Le privilege "${formData.nom}" a été modifié avec succès.`,
              }).then(() => {
                router.push('/projet/privilege');
              });
            } else {
              throw new Error('Erreur lors de la mise à jour');
            }
          } catch (error) {
            console.error('Erreur lors de la mise à jour:', error);
            Swal.fire({
              icon: 'error',
              title: 'Échec de la mise à jour!',
              text: 'Une erreur est survenue lors de la mise à jour du rôle.',
            });
          }
        }
      });
  
  
      return {
        nom,
        nomError,
        validateNom,
        description,
        resource,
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
  