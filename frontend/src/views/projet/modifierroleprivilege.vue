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
                <select id="role" class="form-control" v-model="role" :class="{ 'is-invalid': roleError }" @blur="validateRole">
                  <option value="">Sélectionnez un rôle</option>
                  <option v-for="role in roles" :key="role.id" :value="role.id">{{ role.libelle }}</option>
                </select>
                <div v-if="roleError" class="invalid-feedback">{{ roleError }}</div>
              </div>
              <div class="form-group">
                <label for="privilege">Privilège <span class="text-danger">*</span></label>
                <select id="privilege" class="form-control" v-model="privilege" :class="{ 'is-invalid': privilegeError }" @blur="validatePrivilege">
                  <option value="">Sélectionnez un privilège</option>
                  <option v-for="privilege in privileges" :key="privilege.id" :value="privilege.id">{{ privilege.nom }}</option>
                </select>
                <div v-if="privilegeError" class="invalid-feedback">{{ privilegeError }}</div>
              </div>
              <button type="submit" class="btn btn-success mt-2 mr-2">Modifier</button>
              <router-link to="/projet/role">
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
          roles.value = response.data;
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
          privileges.value = response.data;
        } else {
          console.error('Données inattendues reçues de l\'API', response.data);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des privilèges:', error);
      }
    };

    // Récupérer les détails du rôle privilège
    const fetchRoleprivilegeDetails = async () => {
      const roleprivilegeId = router.currentRoute.value.query.roleprivilege; // Assurez-vous que l'ID est le même ici et dans le formulaire
      if (roleprivilegeId) {
        try {
          const response = await axios.get(`http://localhost:5000/api/roleprivilege/show/${roleprivilegeId}`);
          const taskData = response.data;
          role.value = taskData.role.id;
          privilege.value = taskData.privilege.id;
        } catch (error) {
          console.error('Erreur lors de la récupération des détails de role privilège :', error);
        }
      }
    };

    // Appel des fonctions au montage du composant
    onMounted(fetchRoles);
    onMounted(fetchPrivileges);
    onMounted(fetchRoleprivilegeDetails);

    // Soumission du formulaire
    const handleSubmitForm = handleSubmit(async () => {
  const roleprivilegeId = router.currentRoute.value.query.roleprivilege; // Récupération de l'ID
  
  if (roleprivilegeId) {
    try {
      const formData = {
        roleId: role.value,  // Utiliser les valeurs actuelles des champs sélectionnés
        privilegeId: privilege.value,
      };

      console.log('FormData envoyé pour mise à jour:', formData); // Vérifiez les données avant l'envoi

      const response = await axios.put(`http://localhost:5000/api/roleprivilege/update/${roleprivilegeId}`, formData);

      if (response.status >= 200 && response.status < 300) {
        Swal.fire({
          icon: 'success',
          title: 'Modification réussie!',
          text: `Informations modifiées avec succès.`,
        }).then(() => {
          router.push('/projet/roleprivilege');
        });
      } else {
        throw new Error('Erreur lors de la mise à jour');
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Échec de la mise à jour!',
        text: 'Une erreur est survenue lors de la mise à jour du rôle privilège.',
      });
    }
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
  