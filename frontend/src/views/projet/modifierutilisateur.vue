<template>
    <div class="container-fluid py-4">
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header bg-white">
              <h3 class="card-title">Modifier utilisateur</h3>
            </div>
            <div class="card-body">
              <form @submit.prevent="handleSubmitForm" class="p-4 border rounded shadow-sm bg-light">
                <div class="form-group">
                  <label for="nom">Nom <span class="text-danger">*</span></label>
                  <input
                    type="text"
                    id="nom"
                    class="form-control"
                    v-model="nom"
                    :class="{ 'is-invalid': nomError }"
                    placeholder="Nom de l'utilisateur "
                    @blur="validateNom"
                  />
                  <div v-if="nomError" class="invalid-feedback">{{ nomError }}</div>
                </div>
  
                <div class="form-group">
                  <label for="prenom">Prénoms<span class="text-danger">*</span></label>
                  <input
                    type="text"
                    id="prenom"
                    class="form-control"
                    v-model="prenom"
                    :class="{ 'is-invalid': prenomError }"
                    placeholder="Prenom de l'utilisateur"
                    @blur="validatePrenom"
                  />
                  <div v-if="prenomError" class="invalid-feedback">{{ prenomError }}</div>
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
                  />
                  <div v-if="emailError" class="invalid-feedback">{{ emailError }}</div>
                </div>
  
                <div class="form-group">
                  <label for="password">Password <span class="text-danger">*</span></label>
                  <input
                    type="text"
                    id="password"
                    class="form-control"
                    v-model="password"
                    :class="{ 'is-invalid': passwordError }"
                    placeholder="Mot de passe de la société"
                    @blur="validatePassword"
                  />
                  <div v-if="passwordError" class="invalid-feedback">{{ passwordError }}</div>
                </div>
  
                <div class="form-group">
                  <label for="departement">Departement<span class="text-danger">*</span></label>
                  <select
                    id="departement"
                    class="form-control"
                    v-model="departement"
                    :class="{ 'is-invalid': departementError }"
                    @blur="validateDepartement"
                  >
                    <option value="">Sélectionnez un departement</option>
                    <option v-for="dep in departements" :key="dep.id" :value="dep.id">{{ dep.libelle }}</option>
                  </select>
                  <div v-if="departementError" class="invalid-feedback">{{ departementError }}</div>
                </div>
  
                <!-- Boutons Enregistrer et Annuler -->
                <button type="submit" class="btn btn-success mt-2 mr-2">
                 Modifier
                </button>
  
                <router-link to="/projet/utilisateur">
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
  import { ref, onMounted } from 'vue'; // Import ref and onMounted
  import { useField, useForm } from 'vee-validate';
  import * as yup from 'yup';
  import Swal from 'sweetalert2';
  import axios from 'axios';
  import { useRouter } from 'vue-router';
  
  export default {
    setup() {
      const router = useRouter();
      const { handleSubmit } = useForm();
  
      // Validation avec Yup pour les champs
      const { value: nom, errorMessage: nomError, validate: validateNom } = useField(
        'nom',
        yup.string().required('Le nom est requis')
      );
      const { value: prenom, errorMessage: prenomError, validate: validatePrenom } = useField(
        'prenom',
        yup.string().required('Le prenom est requis')
      );
      const { value: email, errorMessage: emailError, validate: validateEmail } = useField(
        'email',
        yup.string().required('Email est requis')
      );
      const { value: password, errorMessage: passwordError, validate: validatePassword } = useField(
        'password',
        yup.string().required('Mot de passe est requis')
      );
      const { value: departement, errorMessage: departementError, validate: validateDepartement } = useField(
        'departement',
        yup.string().required('Departement est requis')
      );
  
      const departements = ref([]); // Define departements using ref
  
      const fetchDepartements = async () => {
        try {
          const response = await axios.get('http://localhost:5000/api/departement/liste');
          departements.value = response.data; 
        } catch (error) {
          console.error('Erreur lors de la récupération des departements:', error);
        }
      };
      const fetchUtilisateurDetails = async () => {
  const utilisateurId = router.currentRoute.value.query.utilisateur;

  if (utilisateurId) {
    try {
      console.log(`Fetching details for utilisateur ID: ${utilisateurId}`); // Log l'utilisateurId

      const response = await axios.get(`http://localhost:5000/api/utilisateur/show/${utilisateurId}`);
      const utilisateurData = response.data;

      console.log('Utilisateur data:', utilisateurData); // Log les données reçues pour vérifier leur structure

      // Assurez-vous que les clés dans utilisateurData correspondent bien aux champs de votre formulaire
      nom.value = utilisateurData.nom || ''; // Récupérer le nom, laisser vide s'il n'existe pas
      prenom.value = utilisateurData.prenom || '';
      email.value = utilisateurData.email || '';
      password.value = utilisateurData.password || '';
      departement.value = utilisateurData.departements?.id || ''; // Assurez-vous que departement est défini correctement

    } catch (error) {
      console.error('Erreur lors de la récupération des détails de l\'utilisateur:', error);
    }
  }
};

  
      onMounted(() => {
        fetchDepartements();
        fetchUtilisateurDetails();
      });
 
      const handleSubmitForm = handleSubmit(async () => {
        const utilisateurId = router.currentRoute.value.query.utilisateur;
  
        if (utilisateurId) {
          try {
            const formData = {
                nom: nom.value,
            prenom: prenom.value, // Fix the variable to use prenom
            email: email.value,
            password: password.value,
            departementsId: departement.value,
            };
  
            const response = await axios.put(`http://localhost:5000/api/utilisateur/update/${utilisateurId}`, formData);
  
            if (response.status >= 200 && response.status < 300) {
              Swal.fire({
                icon: 'success',
                title: 'Modification réussie!',
                text: `Utilisateur "${formData.nom}" a été modifiée avec succès.`,
              }).then(() => {
                router.push('/projet/utilisateur');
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
        nom,
        nomError,
        validateNom,
        prenom,
        prenomError,
        validatePrenom,
        email,
        emailError,
        validateEmail,
        password,
        passwordError,
        validatePassword,
        departement,
        departementError,
        validateDepartement,
        departements,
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
    