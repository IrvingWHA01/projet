<template>
  <div class="container-fluid py-4">
    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-header bg-white">
            <h3 class="card-title">Ajouter département</h3>
          </div>
          <div class="card-body">
            <form @submit.prevent="handleSubmitForm" class="p-4 border rounded shadow-sm bg-light">
              <div class="form-group">
                <label for="libelle">Libellé du département <span class="text-danger">*</span></label>
                <input
                  type="text"
                  id="libelle"
                  class="form-control"
                  v-model="libelle"
                  :class="{ 'is-invalid': libelleError }"
                  placeholder="Libellé du département"
                  @blur="validateLibelle"
                  :disabled="true" 

                />
                <div v-if="libelleError" class="invalid-feedback">{{ libelleError }}</div>
              </div>

              <!-- Société (select dynamique avec données de la base) -->
              <div class="form-group">
                <label for="societe">Société <span class="text-danger">*</span></label>
                <select
  id="societe"
  class="form-control"
  v-model="societe"
  :disabled="true" 
  :class="{ 'is-invalid': societeError }"
  @blur="validateSociete"
>
  <option value="">Sélectionnez une société</option>
  <option v-for="societe in societes" :key="societe.id" :value="societe.id">{{ societe.denomination }}</option> <!-- 'nom' au lieu de 'name' -->
</select>
                <div v-if="societeError" class="invalid-feedback">{{ societeError }}</div>
              </div>

              <router-link to="/projet/departement">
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
    const { value: societe, errorMessage: societeError, validate: validateSociete } = useField(
      'societe',
      yup.string().required('La société est requise')
    );

    // Stockage des sociétés récupérées depuis l'API
    const societes = ref([]);

    // Fonction pour récupérer les sociétés depuis l'API
    const fetchSocietes = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/societe/liste'); // Vérifie si cette URL est correcte

        // Afficher la réponse dans la console pour vérifier son contenu
        console.log('Réponse de l\'API:', response);

        if (response.data && Array.isArray(response.data)) {
          societes.value = response.data; // Stocker les sociétés si la réponse est valide
        } else {
          console.error('Données inattendues reçues de l\'API', response.data);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des sociétés:', error);
      }
    };



    const fetchDepartementDetails = async () => {
        const departementId = router.currentRoute.value.query.departement; // Make sure you're retrieving the correct ID
  
        if (departementId) {
          try {
            const response = await axios.get(`http://localhost:5000/api/departement/show/${departementId}`);
            const taskData = response.data;
  
            libelle.value = taskData.libelle;
            societe.value = taskData.societes?.id; // Assign the project if available
  
          } catch (error) {
            console.error('Erreur lors de la récupération des détails du departement:', error);
          }
        }
      };

    // Appel de la fonction fetchSocietes au montage du composant
    onMounted(fetchSocietes);
    onMounted(fetchDepartementDetails);

    // Gestion de la soumission du formulaire
    const handleSubmitForm = handleSubmit(async () => {
      try {
        const formData = {
          libelle: libelle.value,
          societe: societe.value, // ID de la société sélectionnée
        };

        // Requête POST pour enregistrer le projet
        const response = await axios.post('http://localhost:5000/api/departement/store/', formData);

        // Vérification si le statut est dans la plage des succès (200 à 299)
        if (response.status < 200 || response.status >= 300) {
          throw new Error('Erreur lors de l\'enregistrement.');
        }

        // Afficher une alerte de succès
        Swal.fire({
          icon: 'success',
          title: 'Enregistrement réussi!',
          text: `Département "${formData.libelle}" a été ajouté avec succès.`,
        }).then(() => {
          // Redirection vers la page projet après l'enregistrement réussi
          router.push('/projet/departement');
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
      societe,
      societesId: '', // Initialisé pour le binding du select
      societeError,
      societes,
      validateLibelle,
      validateSociete,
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
