<template>
    <div class="container-fluid py-4">
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header bg-white">
              <h3 class="card-title">Ajouter role</h3>
            </div>
            <div class="card-body">
              <form @submit.prevent="handleSubmitForm" class="p-4 border rounded shadow-sm bg-light">
                <div class="form-group">
                  <label for="libelle">Libellé du role <span class="text-danger">*</span></label>
                  <input
                    type="text"
                    id="libelle"
                    class="form-control"
                    v-model="libelle"
                    :class="{ 'is-invalid': libelleError }"
                    placeholder="Libellé du département"
                    @blur="validateLibelle"
                  />
                  <div v-if="libelleError" class="invalid-feedback">{{ libelleError }}</div>
                </div>
  
                
  
                <!-- Boutons Enregistrer et Annuler -->
                <button type="submit" class="btn btn-success mt-2 mr-2">
                  Enregistrer
                </button>
                <router-link to="/projet/equipe">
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
  
  export default {
    setup() {
      const { handleSubmit } = useForm();
      const router = useRouter();
  
      // Champs et validation
      const { value: libelle, errorMessage: libelleError, validate: validateLibelle } = useField(
        'libelle',
        yup.string().required('Le libellé du département est requis')
      );
  
      const handleSubmitForm = handleSubmit(async () => {
        try {
          const formData = {
            libelle: libelle.value,
          };
  
          // Requête POST pour enregistrer le projet
          const response = await axios.post('http://localhost:5000/api/role/store/', formData);
  
          // Vérification si le statut est dans la plage des succès (200 à 299)
          if (response.status < 200 || response.status >= 300) {
            throw new Error('Erreur lors de l\'enregistrement.');
          }
  
          // Afficher une alerte de succès
          Swal.fire({
            icon: 'success',
            title: 'Enregistrement réussi!',
            text: `Role "${formData.libelle}" a été ajouté avec succès.`,
          }).then(() => {
            // Redirection vers la page projet après l'enregistrement réussi
            router.push('/projet/role');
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
  