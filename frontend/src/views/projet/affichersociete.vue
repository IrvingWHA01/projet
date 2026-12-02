<template>
    <div class="container-fluid py-4">
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header bg-white">
              <h3 class="card-title">Ajouter société</h3>
            </div>
            <div class="card-body">
              <form @submit.prevent="handleSubmitForm" class="p-4 border rounded shadow-sm bg-light">
                <!-- Nom (champ requis) -->
                <div class="form-group">
                  <label for="nom">Dénomination <span class="text-danger">*</span></label>
                  <input
                    type="text"
                    id="nom"
                    class="form-control"
                    v-model="denomination"
                    :class="{ 'is-invalid': denominationError }"
                    placeholder="Dénomination de l'équipe"
                    @blur="validateDenomination"
                    :disabled="true" 

                  />

                  <div v-if="denominationError" class="invalid-feedback">{{ denominationError }}</div>
                </div>
  
                <div class="form-group">
                  <label for="email">Email <span class="text-danger">*</span></label>
                  <input
                    type="text"
                    id="email"
                    class="form-control"
                    v-model="email"
                    :class="{ 'is-invalid': emailError }"
                    placeholder="Email de la société"
                    @blur="validateEmail"
                    :disabled="true" 

                  />
                  <div v-if="emailError" class="invalid-feedback">{{ emailError }}</div>
                </div>
  
                <div class="form-group">
                  <label for="telephone">Téléphone <span class="text-danger">*</span></label>
                  <input
                    type="number"
                    id="telephone"
                    class="form-control"
                    v-model="telephone"
                    :class="{ 'is-invalid': telephoneError }"
                    placeholder="Téléphone de la société"
                    @blur="validateTelephone"
                    :disabled="true" 

                  />
                  <div v-if="telephoneError" class="invalid-feedback">{{ telephoneError }}</div>
                </div>
  
                <div class="form-group">
                  <label for="raisonsocial">Raison sociale</label>
                  <input
                    type="text"
                    id="raisonsocial"
                    class="form-control"
                    v-model="raisonsocial"
                    :disabled="true" 
                    placeholder="Raison sociale de la société"
                  />
                </div>
  
                <div class="form-group">
                  <label for="numeroifu">Numéro IFU</label>
                  <input
                    type="text"
                    id="numeroifu"
                    class="form-control"
                    v-model="numeroifu"
                    :disabled="true" 
                    placeholder="Numéro IFU de la société"
                  />
                </div>
  
                <router-link to="/projet/societe">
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
  import { ref, onMounted } from 'vue'; // Ensure single import
  import axios from 'axios';
  import { useRouter } from 'vue-router';
  
  export default {
    setup() {
      const { handleSubmit } = useForm();
      const router = useRouter();
  
      // Validation schema using yup
      const { value: denomination, errorMessage: denominationError, validate: validateDenomination } = useField(
        'denomination',
        yup.string().required('La dénomination est requise')
      );
      const { value: email, errorMessage: emailError, validate: validateEmail } = useField(
        'email', // Correct field name
        yup.string().required('L\'email est requis').email('Veuillez entrer un email valide')
      );
      const { value: telephone, errorMessage: telephoneError, validate: validateTelephone } = useField(
        'telephone', // Correct field name
        yup.string().required('Le téléphone est requis')
      );
  
      const raisonsocial = ref('');
      const numeroifu = ref('');
  
      const fetchSocieteDetails = async () => {
        const societeId = router.currentRoute.value.query.societe;
  
        if (societeId) {
          try {
            const response = await axios.get(`http://localhost:5000/api/societe/show/${societeId}`);
            const societeData = response.data;
  
            // Populate form fields with fetched data
            denomination.value = societeData.denomination;
            email.value = societeData.email;
            telephone.value = societeData.telephone;
            raisonsocial.value = societeData.raisonsocial;
            numeroifu.value = societeData.numeroifu;
          } catch (error) {
            console.error('Erreur lors de la récupération des détails de la société:', error);
          }
        }
      };
  
      onMounted(fetchSocieteDetails);
  
      const handleSubmitForm = handleSubmit(async () => {
        try {
          const formData = {
            denomination: denomination.value,
            email: email.value,
            telephone: telephone.value,
            raisonsocial: raisonsocial.value,
            numeroifu: numeroifu.value,
          };
  
          // POST request to save the société
          const response = await axios.post('http://localhost:5000/api/societe/store/', formData);
  
          if (response.status >= 200 && response.status < 300) {
            // Show success alert
            Swal.fire({
              icon: 'success',
              title: 'Enregistrement réussi!',
              text: `Société "${formData.denomination}" a été ajoutée avec succès.`,
            }).then(() => {
              router.push('/projet/societe');
            });
          } else {
            throw new Error('Erreur lors de l\'enregistrement.');
          }
        } catch (error) {
          console.error('Erreur lors de l\'enregistrement:', error);
  
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: 'Une erreur est survenue lors de l\'enregistrement.',
          });
        }
      });
  
      return {
        denomination,
        denominationError,
        validateDenomination,
        email,
        emailError,
        validateEmail,
        telephone,
        telephoneError,
        validateTelephone,
        raisonsocial,
        numeroifu,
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
  