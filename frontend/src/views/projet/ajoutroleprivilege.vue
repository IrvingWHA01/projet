<template>
  <div class="container-fluid py-4">
    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-header bg-white">
            <h3 class="card-title">Ajouter un rôle privilège</h3>
          </div>
          <div class="card-body">
            <form @submit.prevent="handleSubmitForm" class="p-4 border rounded shadow-sm bg-light">
              <div class="form-group">
                <label for="role">Rôle <span class="text-danger">*</span></label>
                <select id="role" class="form-control" v-model="role" :class="{ 'is-invalid': roleError }" @blur="validateRole">
                  <option value="">Sélectionnez un rôle</option>
                  <option v-for="roleItem in roles" :key="roleItem.id" :value="roleItem.id">{{ roleItem.libelle }}</option>
                </select>
                <div v-if="roleError" class="invalid-feedback">{{ roleError }}</div>
              </div>
              <div class="form-group">
                <label for="privilege">Privilège <span class="text-danger">*</span></label>
                <select id="privilege" class="form-control" v-model="privilege" :class="{ 'is-invalid': privilegeError }" @blur="validatePrivilege">
                  <option value="">Sélectionnez un privilège</option>
                  <option v-for="privilegeItem in privileges" :key="privilegeItem.id" :value="privilegeItem.id">{{ privilegeItem.nom }}</option>
                </select>
                <div v-if="privilegeError" class="invalid-feedback">{{ privilegeError }}</div>
              </div>
              <button type="submit" class="btn btn-success mt-2 mr-2">Enregistrer</button>
              <router-link to="/projet/equipe">
                <button class="btn btn-danger btn-wave mt-2" type="button">Annuler</button>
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

    // Récupérer les rôles via l'API
    const fetchRoles = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/role/liste');
        if (response.data && Array.isArray(response.data)) {
          roles.value = response.data;  // Assignation des rôles
        } else {
          console.error('Données inattendues reçues de l\'API', response.data);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des rôles:', error);
      }
    };

    // Récupérer les privilèges via l'API
    const fetchPrivileges = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/privilege/liste');
        if (response.data && Array.isArray(response.data)) {
          privileges.value = response.data;  // Assignation des privilèges
        } else {
          console.error('Données inattendues reçues de l\'API', response.data);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des privilèges:', error);
      }
    };

    // Appel des fonctions au montage du composant
    onMounted(fetchRoles);
    onMounted(fetchPrivileges);

    // Soumission du formulaire
    const handleSubmitForm = handleSubmit(async () => {
      try {
        const formData = {
          roleId: role.value,        // Changer la clé en roleId
          privilegeId: privilege.value,  // Changer la clé en privilegeId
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
          text: `Le rôle privilège a été ajouté avec succès.`,
        }).then(() => {
          router.push('/projet/roleprivilege'); // Redirection après succès
        });
      } catch (error) {
        console.error("Erreur lors de l'enregistrement :", error);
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
  