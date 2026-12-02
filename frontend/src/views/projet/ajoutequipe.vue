<template>
  <div class="container-fluid py-4">
    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-header bg-white">
            <h3 class="card-title">Ajouter équipe</h3>
          </div>
          <div class="card-body">
            <form @submit.prevent="handleSubmitForm" class="p-4 border rounded shadow-sm bg-light">
              <!-- Nom (champ requis) -->
              <div class="form-group">
                <label for="nom">Nom <span class="text-danger">*</span></label>
                <input
                  type="text"
                  id="nom"
                  class="form-control"
                  v-model="nom"
                  :class="{ 'is-invalid': nomError }"
                  placeholder="Nom de l'équipe"
                  @blur="validateNom"
                />
                <div v-if="nomError" class="invalid-feedback">{{ nomError }}</div>
              </div>

              <!-- Nombre de personnes -->
              <div class="form-group">
                <label for="nombres_personnes">Nombre de personnes</label>
                <input
                  type="number"
                  id="nombres_personnes"
                  class="form-control"
                  v-model="nbremembres"
                  placeholder="Nombre de personnes dans l'équipe"
                />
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
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router'; 


export default {
  setup() {
    const { handleSubmit } = useForm();
    const router = useRouter(); 


    // Validation avec Yup pour le champ "Nom"
    const { value: nom, errorMessage: nomError, validate: validateNom } = useField(
      'nom',
      yup.string().required('Le nom est requis')
    );
    const nbremembres = ref(null); // Nombre de personnes sans validation requise

    // Gestion de la soumission du formulaire
    const handleSubmitForm = handleSubmit(async () => {
      try {
        const formData = {
          nom: nom.value,
          nbremembres: nbremembres.value,
        };


        const response = await axios.post('http://localhost:5000/api/equipe/store/', formData);

        // Vérification si le statut est dans la plage des succès (200 à 299)
        if (response.status < 200 || response.status >= 300) {
          throw new Error('Erreur lors de l\'enregistrement.');
        }

        // Afficher une alerte de succès
        Swal.fire({
          icon: 'success',
          title: 'Enregistrement réussi!',
          text: `Equipe "${formData.nom}" a été ajouté avec succès.`,
        }).then(() => {
          // Redirection vers la page projet après l'enregistrement réussi
          router.push('/projet/equipe');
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
      nbremembres,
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
