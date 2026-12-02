<template>
  <div class="container-fluid py-4">
    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-header bg-white">
            <h3 class="card-title">Afficher rôle privilège</h3>
          </div>
          <div class="card-body">
            <form @submit.prevent="handleSubmitForm" class="p-4 border rounded shadow-sm bg-light">
              <div class="form-group">
                <label for="role">Rôle <span class="text-danger">*</span></label>
                <select id="role" class="form-control" v-model="role"
                :disabled="true" 
                :class="{ 'is-invalid': roleError }" @blur="validateRole">
                  <option value="">Sélectionnez un rôle</option>
                  <!-- Affichage des rôles depuis l'API -->
                  <option v-for="role in roles" :key="role.id" :value="role.id">{{ role.libelle }}</option>
                </select>
                <div v-if="roleError" class="invalid-feedback">{{ roleError }}</div>
              </div>
              <div class="form-group">
                <label for="privilege">Privilège <span class="text-danger">*</span></label>
                <select id="privilege" class="form-control" v-model="privilege" 
                :disabled="true" 
                :class="{ 'is-invalid': privilegeError }" @blur="validatePrivilege">
                  <option value="">Sélectionnez un privilège</option>
                  <!-- Affichage des privilèges depuis l'API -->
                  <option v-for="privilege in privileges" :key="privilege.id" :value="privilege.id">{{ privilege.nom }}</option>
                </select>
                <div v-if="privilegeError" class="invalid-feedback">{{ privilegeError }}</div>
              </div>
           
              <router-link to="/projet/roleprivilege">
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
import axios from 'axios';
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';

export default {
  setup() {
    const { handleSubmit } = useForm();
    const router = useRouter();

    // Champs et validation
    const { value: role, errorMessage: roleError, validate: validateRole } = useField(
      'role',
      yup.string().required('Le rôle est requis')
    );
    const { value: privilege, errorMessage: privilegeError, validate: validatePrivilege } = useField(
      'privilege',
      yup.string().required('Le privilège est requis')
    );

    const roles = ref([]);
    const privileges = ref([]);

    // Récupérer les rôles et privilèges via l'API
    const fetchRoles = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/role/liste');
        if (Array.isArray(response.data)) {
          roles.value = response.data;
        } else {
          console.error('Données inattendues reçues pour les rôles', response.data);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des rôles:', error);
      }
    };

    const fetchPrivileges = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/privilege/liste');
        if (Array.isArray(response.data)) {
          privileges.value = response.data;
        } else {
          console.error('Données inattendues reçues pour les privilèges', response.data);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des privilèges:', error);
      }
    };

    // Récupérer les détails d'un rôle privilège spécifique via l'API
    const fetchRoleprivilegeDetails = async () => {
      const roleprivilegeId = router.currentRoute.value.query.roleprivilege;

      if (roleprivilegeId) {
        try {
          const response = await axios.get(`http://localhost:5000/api/roleprivilege/show/${roleprivilegeId}`);
          const taskData = response.data;
          role.value = taskData.role.id;
          privilege.value = taskData.privilege.id;
        } catch (error) {
          console.error('Erreur lors de la récupération des détails de rôle privilège:', error);
        }
      }
    };

    // Appel des fonctions au montage du composant
    onMounted(() => {
      fetchRoles();
      fetchPrivileges();
      fetchRoleprivilegeDetails();
    });

    // Soumission du formulaire
    const handleSubmitForm = handleSubmit(async () => {
      try {
        const formData = {
          role: role.value,
          privilege: privilege.value,
        };

        // Enregistrement des données via l'API
        const response = await axios.post('http://localhost:5000/api/roleprivilege/store', formData);

        if (response.status < 200 || response.status >= 300) {
          throw new Error('Erreur lors de l\'enregistrement.');
        }

        // Afficher une alerte de succès
        Swal.fire({
          icon: 'success',
          title: 'Enregistrement réussi!',
          text: 'Le rôle privilège a été ajouté avec succès.',
        }).then(() => {
          router.push('/projet/roleprivilege'); // Redirection après succès
        });
      } catch (error) {
        console.error("Erreur lors de l'enregistrement:", error);
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: "Une erreur est survenue lors de l'enregistrement.",
        });
      }
    });

    return {
      role,
      roleError,
      validateRole,
      privilege,
      privilegeError,
      validatePrivilege,
      handleSubmitForm,
      roles,
      privileges,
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
  