<template>
  <div class="py-4 container-fluid">
    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-header bg-white">
            <h3 class="card-title">Liste des privileges</h3>

            <router-link to="/projet/ajoutprivilege">
  <button class="btn btn-outline-secondary rounded-pill btn btn-purple btn-wave" type="button">
    Nouveau
  </button>
</router-link>

          </div>
          <div class="card-body">
            <table class="table table-bordered">
              <thead>
                <tr>

                  <th>
                    <div class="d-flex align-items-center justify-content-between">
                      <span>#</span>
                      <i :class="sortIcon('index')" @click="sortBy('index')" class="ri-arrow-up-down-line text-primary"></i>
                    </div>
                  </th>

                  <th>
                    <div class="d-flex align-items-center justify-content-between">
                      <span>Nom</span>
                      <div>
                        <i class="ri-search-line text-success" @click="toggleSearch('nom')"></i>
                        <i :class="sortIcon('nom')" @click="sortBy('nom')" class="ml-2"></i>
                      </div>
                    </div>
                    <input v-if="showSearch.nom" v-model="columnSearch.nom" @input="filterData" type="text" class="form-control mt-2" placeholder="Rechercher par nom">
                  </th>

                  <th>
                    <div class="d-flex align-items-center justify-content-between">
                      <span>Description </span>
                      <div>
                        <i class="ri-search-line text-success" @click="toggleSearch('description')"></i>
                        <i :class="sortIcon('description')" @click="sortBy('description')" class="ml-2"></i>
                      </div>
                    </div>
                    <input v-if="showSearch.description" v-model="columnSearch.description" @input="filterData" type="text" class="form-control mt-2" placeholder="Rechercher par description">
                  </th>

                  <th>
                    <div class="d-flex align-items-center justify-content-between">
                      <span>Ressource </span>
                      <div>
                        <i class="ri-search-line text-success" @click="toggleSearch('resource')"></i>
                        <i :class="sortIcon('resource')" @click="sortBy('resource')" class="ml-2"></i>
                      </div>
                    </div>
                    <input v-if="showSearch.resource" v-model="columnSearch.resource" @input="filterData" type="text" class="form-control mt-2" placeholder="Rechercher par ressource">
                  </th>
                  <!-- Colonne d'actions -->
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(privilege, index) in paginatedPrivileges" :key="privilege.id">
                  <td>{{ index + 1 + (currentPage - 1) * itemsPerPage }}</td>
                  <td>{{ privilege.nom }}</td>
                  <td>{{ privilege.description }}</td>
                  <td>{{ privilege.resource }}</td>
                  <td>
                    <router-link :to="`afficherprivilege?privilege=${privilege.id}`">
                     <i class="ri-eye-line text-info mx-2"></i>
                   </router-link>

                   <router-link :to="`modifierprivilege?privilege=${privilege.id}`">
                     <i class="ri-edit-2-line text-warning mx-2" ></i>
                              </router-link>

                   <i class="ri-delete-bin-6-line text-danger mx-2" @click="deletePrivilege(privilege.id)"></i>
                  </td>
                </tr>
                <tr v-if="paginatedPrivileges.length === 0">
                  <td colspan="8" class="text-center">
                    <h4 class="card">
                      <i class="bx bx-data"></i> 
                      Aucune donnée trouvée
                    </h4>
                  </td>
                </tr>
              </tbody>
            </table>

            <!-- Pagination -->
            <nav aria-label="Page navigation">
              <ul class="pagination mb-0">
                <li class="page-item" :class="{ disabled: currentPage === 1 }">
                  <a class="page-link" href="javascript:void(0);" @click.prevent="prevPage">
                    <i class="ri-arrow-left-line"></i> Précédent
                  </a>
                </li>
                <li class="page-item" v-for="page in totalPages" :key="page" :class="{ active: currentPage === page }">
                  <a class="page-link" href="javascript:void(0);" @click.prevent="changePage(page)">{{ page }}</a>
                </li>
                <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                  <a class="page-link" href="javascript:void(0);" @click.prevent="nextPage">
                    Suivant <i class="ri-arrow-right-line"></i>
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import Swal from 'sweetalert2';
import 'remixicon/fonts/remixicon.css';

export default {
  name: "PrivilegesTable",
  data() {
    return {
      privileges: [],
      columnSearch: {
        nom: '',
        description: '',
        resource:''
      },
      showSearch: {
        nom: false,
        description: false, 
        resource: false,
      },
      sortColumn: '',
      sortOrder: 'asc',
      currentPage: 1,
      itemsPerPage: 10,
    };
  },
  computed: {
    filteredPrivileges() {
      return this.privileges.filter((privilege) => {
        return (
          (!this.columnSearch.nom || privilege.nom.toLowerCase().includes(this.columnSearch.nom.toLowerCase())) &&
          (!this.columnSearch.description || privilege.description.toLowerCase().includes(this.columnSearch.description.toLowerCase())) &&
          (!this.columnSearch.resource || privilege.resource.toString().includes(this.columnSearch.resource))
        );
      });
    },
    sortedPrivileges() {
      return this.filteredPrivileges.slice().sort((a, b) => {
        let modifier = this.sortOrder === 'asc' ? 1 : -1;
        if (this.sortColumn) {
          const valueA = a[this.sortColumn];
          const valueB = b[this.sortColumn];
          if (valueA < valueB) return -1 * modifier;
          if (valueA > valueB) return 1 * modifier;
        }
        return 0;
      });
    },
    paginatedPrivileges() {
      const start = (this.currentPage - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return this.sortedPrivileges.slice(start, end);
    },
    totalPages() {
      return Math.ceil(this.sortedPrivileges.length / this.itemsPerPage);
    }
  },
  methods: {
    async fetchPrivileges() {
      try {
        Swal.fire({
          title: 'Chargement en cours...',
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading()
        });
        const response = await axios.get('http://localhost:5000/api/privilege/liste');
        this.privileges = response.data;
        Swal.close();
      } catch (error) {
        Swal.fire("Erreur!", "Une erreur s'est produite lors de la récupération des privilege.", "error");
      }
    },
    toggleSearch(column) {
      this.showSearch[column] = !this.showSearch[column];
    },
    sortBy(column) {
      if (this.sortColumn === column) {
        this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
      } else {
        this.sortOrder = 'asc';
        this.sortColumn = column;
      }
    },
    sortIcon(column) {
      if (this.sortColumn === column) {
        return this.sortOrder === 'asc' ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line';
      }
      return 'ri-arrow-up-down-line';
    },
    async deletePrivilege(id) {
  const result = await Swal.fire({
    title: 'Êtes-vous sûr ?',
    text: "Cette action supprimera privilege de façon permanente !",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
    cancelButtonText: "Annuler",
    confirmButtonText: 'Oui, supprimez !'
  });

  if (result.isConfirmed) {
    try {
      await axios.delete(`http://localhost:5000/api/privilege/delete/${id}`);

      // Affichage de l'icône de succès
      Swal.fire({
        title: 'Supprimé !',
        text: " Privilege a été supprimée avec succès.",
        icon: 'success',
        confirmButtonText: 'OK'
      });

      // Actualise la liste après suppression
      this.fetchPrivileges();
    } catch (error) {
      Swal.fire('Erreur !', "Il y a eu un problème lors de la suppression de l'équipe.", 'error');
    }
  }
},

    
    editPrivilege(id) {
      // Redirect to edit page (You can replace with your route navigation logic)
      this.$router.push(`/privileges/edit/${id}`);
    },
    viewPrivilege(id) {
      // Redirect to view page (You can replace with your route navigation logic)
      this.$router.push(`/privileges/view/${id}`);
    },
    changePage(page) {
      this.currentPage = page;
    },
    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--;
      }
    },
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++;
      }
    }
  },
  mounted() {
    this.fetchPrivileges();
  }
};
</script>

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
.page-item.active .page-link {
  background-color: #28a745;
  border-color: #28a745;
  color: white;
}
.page-item.disabled .page-link {
  color: #6c757d;
  pointer-events: none;
}
.page-link {
  color: #28a745;
  padding: 0.5rem 1rem;
}
.pagination .page-item + .page-item {
  margin-left: 10px;
}
.pagination .page-item:first-child {
  margin-right: 15px;
}
.pagination .page-item:last-child {
  margin-left: 15px;
}
.ri-arrow-left-line,
.ri-arrow-right-line {
  font-size: 1.2rem;
}
</style>