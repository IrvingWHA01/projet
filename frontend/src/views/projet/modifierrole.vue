<template>
    <div class="container-fluid py-4">
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header bg-white">
              <h3 class="card-title">Modifier rôle</h3>
            </div>
            <div class="card-body">
              <form @submit.prevent="handleSubmitForm" class="p-4 border rounded shadow-sm bg-light">
                <div class="form-group">
                  <label for="libelle">Libellé du rôle <span class="text-danger">*</span></label>
                  <input
                    type="text"
                    id="libelle"
                    class="form-control"
                    v-model="libelle"
                    :class="{ 'is-invalid': libelleError }"
                    placeholder="Libellé du rôle"
                    @blur="validateLibelle"
                  />
                  <div v-if="libelleError" class="invalid-feedback">{{ libelleError }}</div>
                </div>
  
                <!-- Boutons Enregistrer et Annuler -->
                <button type="submit" class="btn btn-success mt-2 mr-2">
                  Modifier
                </button>
                <router-link to="/projet/role">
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
  import axios from 'axios';
  import { useRouter } from 'vue-router';
  import { onMounted } from 'vue';
  
  export default {
    setup() {
      const { handleSubmit } = useForm();
      const router = useRouter();
  
      // Champs et validation
      const { value: libelle, errorMessage: libelleError, validate: validateLibelle } = useField(
        'libelle',
        yup.string().required('Le libellé du rôle est requis')
      );
  
      const fetchRoleDetails = async () => {
        const roleId = router.currentRoute.value.query.role; // Get role ID from the query parameters
  
        if (roleId) {
          try {
            const response = await axios.get(`http://localhost:5000/api/role/show/${roleId}`);
            const roleData = response.data;
  
            // Update libelle with the fetched role data
            libelle.value = roleData.libelle; // Use the correct property from response
          } catch (error) {
            console.error('Erreur lors de la récupération des détails du rôle:', error);
          }
        }
      };
  
      onMounted(fetchRoleDetails);
  
      const handleSubmitForm = handleSubmit(async () => {
        const roleId = router.currentRoute.value.query.role; // Get role ID from the query parameters
  
        if (roleId) {
          try {
            const formData = {
              libelle: libelle.value,
            };
  
            // Use PUT request to update the role
            const response = await axios.put(`http://localhost:5000/api/role/update/${roleId}`, formData); // Make sure the endpoint is correct
  
            // Check if the response status indicates success
            if (response.status >= 200 && response.status < 300) {
              Swal.fire({
                icon: 'success',
                title: 'Modification réussie!',
                text: `Le rôle "${formData.libelle}" a été modifié avec succès.`,
              }).then(() => {
                router.push('/projet/role');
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
        libelle,
        libelleError,
        validateLibelle,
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
  