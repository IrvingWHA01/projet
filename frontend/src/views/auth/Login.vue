<template>
  <div class="container top-0 position-sticky z-index-sticky">
    <div class="row">
      <div class="col-12">
        <navbar isBtn="bg-gradient-light" />
      </div>
    </div>
  </div>
  <main class="main-content mt-0">
    <div
      class="page-header align-items-start min-vh-50 pt-5 pb-11 m-3 border-radius-lg"
      style="background-image: url('https://raw.githubusercontent.com/creativetimofficial/public-assets/master/argon-dashboard-pro/assets/img/login-cover.jpg'); background-position: top;"
    >
      <span class="mask bg-gradient-dark opacity-6"></span>
      <div class="container">
        <div class="row justify-content-center">
          <div class="col-lg-5 text-center mx-auto">
            <h1 class="text-white mb-2 mt-5">Welcome Back!</h1>
            <p class="text-lead text-white">Please log in to continue.</p>
          </div>
        </div>
      </div>
    </div>
    <div class="container">
      <div class="row mt-lg-n10 mt-md-n11 mt-n10 justify-content-center">
        <div class="col-xl-4 col-lg-5 col-md-7 mx-auto">
          <div class="card z-index-0">
            <div class="card-header text-center pt-4">
              <h5>Login</h5>
            </div>
            <div class="card-body">
              <form @submit.prevent="handleSubmit" class="p-4 border rounded shadow-sm bg-light">
                <div class="mb-3">
                  <input
                    v-model="email"
                    type="email"
                    class="form-control"
                    :class="{ 'is-invalid': emailError }"
                    placeholder="Email"
                    @blur="validateEmail"
                  />
                  <div v-if="emailError" class="invalid-feedback">{{ emailError }}</div>
                </div>
                <div class="mb-3">
                  <input
                    v-model="password"
                    type="password"
                    class="form-control"
                    :class="{ 'is-invalid': passwordError }"
                    placeholder="Password"
                    @blur="validatePassword"
                  />
                  <div v-if="passwordError" class="invalid-feedback">{{ passwordError }}</div>
                </div>
                <div class="text-center">
                  <button type="submit" class="btn bg-gradient-dark w-100 my-4 mb-2">Login</button>
                </div>
              </form>
              <div class="text-center">
                <p>Pas encore inscrit ? 
                  <router-link to="/register" class="text-primary">Créer un compte</router-link>
                </p>
              </div>
              <div v-if="errorMessage" class="alert alert-danger">{{ errorMessage }}</div>
              <div v-if="successMessage" class="alert alert-success">{{ successMessage }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
<script>
import { useField, useForm } from 'vee-validate';
import * as Yup from 'yup';
import Swal from 'sweetalert2';
import axios from 'axios';
import { useRouter } from 'vue-router';

export default {
  setup() {
    const router = useRouter();
    
    // Define form fields and validation
    const { handleSubmit } = useForm();
    
    const { value: email, errorMessage: emailError, validate: validateEmail } = useField(
      'email',
      Yup.string().email('Email invalide').required('Email requis')
    );

    const { value: password, errorMessage: passwordError, validate: validatePassword } = useField(
      'password',
      Yup.string().required('Mot de passe requis')
    );

    const submitForm = handleSubmit(async () => {
  try {
    const formData = {
      email: email.value,
      password: password.value,
    };

    // Appel à l'API de connexion
    const response = await axios.post('http://localhost:5000/api/connexion', formData);
    
    // Vérifier la structure de la réponse dans la console
    console.log(response.data);
    
    // Extraire nom et prenom depuis UtilisateurTrouver
    const { nom = 'Nom inconnu', prenom = 'Prénom inconnu' } = response.data.UtilisateurTrouver || {};

    // Sauvegarder le nom et le prénom dans le localStorage
    localStorage.setItem('nom', nom);
    localStorage.setItem('prenom', prenom);

    // Afficher une alerte de succès avec nom et prénom
    Swal.fire({
      icon: 'success',
      title: 'Connexion réussie!',
      text: `Bienvenue, ${prenom} ${nom}!`,
    }).then(() => {
      // Redirection vers le dashboard après la confirmation
      router.push('/dashboard-default');
    });

  } catch (error) {
    // Gestion des erreurs de l'API
    console.error("Erreur lors de la connexion :", error);
    Swal.fire({
      icon: 'error',
      title: 'Erreur',
      text: error.response?.data?.Message || 'Une erreur est survenue.',
    });
  }
});



    return {
      email,
      password,
      emailError,
      passwordError,
      validateEmail,
      validatePassword,
      handleSubmit: submitForm,
    };
  },
};
</script>

<style scoped>
.invalid-feedback {
  display: block;
}
</style>
