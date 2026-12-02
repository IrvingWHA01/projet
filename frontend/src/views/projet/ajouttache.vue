<template>
  <div class="container-fluid py-4">
    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-header bg-white">
            <h3 class="card-title">Ajouter tâche</h3>
          </div>
          <div class="card-body">
            <form @submit.prevent="handleSubmitForm" class="p-4 border rounded shadow-sm bg-light">

              <!-- Options for Tâche principale and Sous-tâche -->
              <div class="form-group">
                <label for="typeTache">Type de tâche</label>
                <div class="d-flex">
                  <button
                    type="button"
                    :class="['btn', 'btn-outline-primary', { active: typeTache === 'principale' }]"
                    @click="selectType('principale')"
                  >
                    Tâche principale
                  </button>
                  <button
                    type="button"
                    :class="['btn', 'btn-outline-primary', { active: typeTache === 'sous-tache' }]"
                    @click="selectType('sous-tache')"
                  >
                    Sous-tâche
                  </button>
                </div>
              </div>

              <!-- Champ Tâche Parent (Visible only if Sous-tâche is selected) -->
              <div v-if="typeTache === 'sous-tache'" class="form-group">
                <label for="tacheParent">Tâche parent</label>
                <multiselect
                  v-model="tacheParent"
                  :options="taches"
                  :searchable="true"
                  :close-on-select="true"
                  placeholder="Sélectionnez une tâche parent"
                  :select-label="'Appuyez sur Entrée pour sélectionner'"
                  :deselect-label="'Appuyez sur Entrée pour supprimer'"
                  :selected-label="'Sélectionné'"
                  label="libelle"
                  track-by="id"
                >
                  <template v-slot:noResult>
                    <span class="text-danger">Aucune tâche disponible</span>
                  </template>
                </multiselect>
              </div>

              <!-- Other form fields (Libelle, Projet, Priorité, Description) -->
              <div class="form-group">
                <label for="libelle">Libellé de la tâche <span class="text-danger">*</span></label>
                <input
                  type="text"
                  id="libelle"
                  class="form-control"
                  v-model="libelle"
                  :class="{ 'is-invalid': libelleError }"
                  placeholder="Libellé de la tâche"
                  @blur="validateLibelle"
                />
                <div v-if="libelleError" class="invalid-feedback">{{ libelleError }}</div>
              </div>

               <!-- Champ Projet -->
               <div class="form-group">
                <label for="projet">Projet <span class="text-danger">*</span></label>
                <multiselect
                  v-model="projet"
                  :options="projets"
                  :searchable="true"
                  placeholder="Sélectionnez un projet"
                  label="libelle"
                  track-by="id"
                  :class="{ 'is-invalid': projetError }"
                  :select-label="'Appuyez sur Entrée pour sélectionner'"
                  :deselect-label="'Appuyez sur Entrée pour supprimer'"
                  :selected-label="'Sélectionné'"
                  :input="false"
                >
                  <template v-slot:noResult>
                    <span class="text-danger">Aucun projet disponible</span>
                  </template>
                </multiselect>
                <div v-if="projetError" class="invalid-feedback">{{ projetError }}</div>
              </div>


              <!-- Priorité Field -->
              <div class="form-group">
                <label for="priorite">Priorité <span class="text-danger"></span></label>
                <select id="priorite" class="form-control" v-model="priorite">
                  <option value="Haute">Haute</option>
                  <option value="Moyenne">Moyenne</option>
                  <option value="Basse">Basse</option>
                </select>
              </div>

              <!-- Description Field -->
              <div class="form-group">
                <label for="description">Description</label>
                <input
                  type="text"
                  id="description"
                  class="form-control"
                  v-model="description"
                  placeholder="Description de la tâche"
                />
              </div>

              <!-- Buttons -->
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
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import Multiselect from 'vue-multiselect';
import 'vue-multiselect/dist/vue-multiselect.min.css';

export default {
  components: {
    Multiselect,
  },
 
  setup() {
    const selectType = (type) => {
      typeTache.value = type;
    };
    const typeTache = ref('principale'); // Default to "Tâche principale"
    const niveau = ref(0);
    const tacheParent = ref(null);
    const projets = ref([]);
    const taches = ref([]);
    const { handleSubmit } = useForm();
    const router = useRouter();

    const { value: libelle, errorMessage: libelleError, validate: validateLibelle } = useField(
      'libelle',
      yup.string().required('Le libellé est requis')
    );
    const { value: projet, errorMessage: projetError, validate: validateProjet } = useField(
      'projet',
      yup.object().required('Le projet pour cette tâche est requis')
    );

    const description = ref(null);
    const priorite = ref(null);

    const fetchProjets = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/projet/liste');
        projets.value = response.data;
      } catch (error) {
        console.error('Erreur lors de la récupération des projets:', error);
      }
    };

    const fetchTaches = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/tache/liste');
        taches.value = response.data;
      } catch (error) {
        console.error('Erreur lors de la récupération des tâches:', error);
      }
    };

    onMounted(() => {
      fetchProjets();
      fetchTaches();
    });

    const handleSubmitForm = handleSubmit(async () => {
      try {
        const formData = {
          libelle: libelle.value,
          projetsId: projet.value.id,
          niveau: niveau.value,
          description: description.value,
          tachesId: typeTache.value === 'sous-tache' ? tacheParent.value?.id : null,
          priorite: priorite.value,
        };

        const response = await axios.post('http://localhost:5000/api/tache/store/', formData);

        if (response.status >= 200 && response.status < 300) {
          Swal.fire({
            icon: 'success',
            title: 'Enregistrement réussi!',
            text: `Tâche "${formData.libelle}" a été ajoutée avec succès.`,
          }).then(() => {
            router.push('/projet/tache');
          });
        } else {
          throw new Error("Erreur lors de l'enregistrement.");
        }
      } catch (error) {
        console.error("Erreur lors de l'enregistrement:", error);
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: "Une erreur est survenue lors de l'enregistrement.",
        });
      }
    });

    const handleTypeTacheChange = () => {
      // Logic for changing the task type (if any specific behavior is needed)
    };

    return {
      selectType,
      typeTache,
      niveau,
      libelle,
      libelleError,
      description,
      priorite,
      projet,
      taches,
      tacheParent,
      projets,
      projetError,
      validateProjet,
      validateLibelle,
      handleSubmitForm,
      handleTypeTacheChange,
    };
  },
};

</script>
<style scoped>
.btn-outline-primary.active {
  background-color: #28a745; /* Adjust the color as needed */
  color: white;
}

.btn-outline-primary {
  margin-right: 10px; /* Spacing between buttons */
}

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
