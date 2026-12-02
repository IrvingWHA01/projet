<template>
    <div class="container-fluid py-4">
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header bg-white">
              <h3 class="card-title">Afficher privilège</h3>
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
                    :disabled="true" 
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
                    :disabled="true" 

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
                    :disabled="true" 

                  />
                </div>
  
            
  
                <router-link to="/projet/privilege">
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
        try {
          const formData = {
            nom: nom.value,
            resource: resource.value,
            description: description.value,
          };
  
          // Requête POST pour enregistrer le privilège
          const response = await axios.post('http://localhost:5000/api/privilege/store/', formData);
  
          // Vérification si le statut est dans la plage des succès (200 à 299)
          if (response.status < 200 || response.status >= 300) {
            throw new Error('Erreur lors de l\'enregistrement.');
          }
  
          // Afficher une alerte de succès
          Swal.fire({
            icon: 'success',
            title: 'Enregistrement réussi!',
            text: `Privilège "${formData.nom}" a été ajouté avec succès.`,
          }).then(() => {
            // Redirection vers la page projet après l'enregistrement réussi
            router.push('/projet/privilege');
          });
          
        } catch (error) {
          console.error("Erreur lors de l'enregistrement :", error);
  
          // Afficher une alerte d'erreur
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: "Une erreur est survenue lors de l'enregistrement.",
          });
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
  