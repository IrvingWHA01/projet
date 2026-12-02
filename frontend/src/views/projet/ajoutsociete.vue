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
                  />
                  <div v-if="denominationError" class="invalid-feedback">{{ denominationError }}</div>
                </div>

                <div class="form-group">
                  <label for="nom">Email <span class="text-danger">*</span></label>
                  <input
                    type="text"
                    id="email"
                    class="form-control"
                    v-model="email"
                    :class="{ 'is-invalid': emailError }"
                    placeholder="Email de la société"
                    @blur="validateEmail"
                  />
                  <div v-if="emailError" class="invalid-feedback">{{ emailError }}</div>
                </div>


                <div class="form-group">
                  <label for="nom">Telephone <span class="text-danger">*</span></label>
                  <input
                    type="number"
                    id="telephone"
                    class="form-control"
                    v-model="telephone"
                    :class="{ 'is-invalid': telephoneError }"
                    placeholder="Telephone de la société"
                    @blur="validateTelephone"
                  />
                  <div v-if="telephoneError" class="invalid-feedback">{{ telephoneError }}</div>
                </div>



                <div class="form-group">
                  <label for="nom">Raison social  <span class="text-danger"></span></label>
                  <input
                    type="text"
                    id="raisonsocial"
                    class="form-control"
                    v-model="raisonsocial"
                    placeholder="Raison de la societe"
                  />
                </div>


               
                  <div class="form-group">
                  <label for="nombres_personnes">Numéro ifu </label>
                  <input
                    type="text"
                    id="numeroifu"
                    class="form-control"
                    v-model="numeroifu"
                    placeholder="Numero ifu de la société"
                  />
                </div>
  
                <!-- Boutons Enregistrer et Annuler -->
                <button type="submit" class="btn btn-success mt-2 mr-2">
                  Enregistrer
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
  import { ref } from 'vue';
  import axios from 'axios';
  import { useRouter } from 'vue-router'; // Importer useRouter

  
  export default {
    setup() {
      const { handleSubmit } = useForm();
      const router = useRouter(); // Utiliser useRouter pour accéder au routeur

  
      // Validation avec Yup pour le champ "Nom"
      const { value: denomination, errorMessage: denominationError, validate: validateDenomination } = useField(
        'denomination',
        yup.string().required('La dénomination est requise')
      );
      const { value: email, errorMessage: emailError, validate: validateEmail } = useField(
        'Email',
        yup.string().required('Email est requis')
      );
      const { value: telephone, errorMessage: telephoneError, validate: validateTelephone } = useField(
        'Telephone',
        yup.string().required('Telephone est requis')
      );
      const raisonsocial = ref(null); 
      const numeroifu = ref(null); 

      // Gestion de la soumission du formulaire
      const handleSubmitForm = handleSubmit(async () => {
        try {
          const formData = {
            denomination: denomination.value,
            email: email.value,
            telephone: telephone.value,
            raisonsocial: raisonsocial.value,
            numeroifu: numeroifu.value,
          };
  
        // Requête POST pour enregistrer le projet
        const response = await axios.post('http://localhost:5000/api/societe/store/', formData);

        // Vérification si le statut est dans la plage des succès (200 à 299)
        if (response.status < 200 || response.status >= 300) {
          throw new Error('Erreur lors de l\'enregistrement.');
        }

        // Afficher une alerte de succès
        Swal.fire({
          icon: 'success',
          title: 'Enregistrement réussi!',
          text: `Projet "${formData.denomination}" a été ajouté avec succès.`,
        }).then(() => {
          // Redirection vers la page projet après l'enregistrement réussi
          router.push('/projet/societe');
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
  