<template>
  <div class="py-4 container-fluid">
    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-header bg-white">
            <h3 class="card-title">Liste des utilisateurs assigné a un projet</h3>

            <router-link to="/projet/ajoututilisateurprojet">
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
                      <span>Projet</span>
                      <div>
                        <i class="ri-search-line text-success" @click="toggleSearch('libelle')"></i>
                        <i :class="sortIcon('libelle')" @click="sortBy('libelle')" class="ml-2"></i>
                      </div>
                    </div>
                    <input v-if="showSearch.libelle" v-model="columnSearch.libelle" @input="filterData" type="text" class="form-control mt-2" placeholder="Rechercher par libelle">
                  </th>
                  <th>
                    <div class="d-flex align-items-center justify-content-between">
                      <span>Utilisateur</span>
                      <div>
                        <i class="ri-search-line text-success" @click="toggleSearch('utilisateur')"></i>
                        <i :class="sortIcon('utilisateur')" @click="sortBy('utilisateur')" class="ml-2"></i>
                      </div>
                    </div>
                    <input v-if="showSearch.utilisateur" v-model="columnSearch.utilisateur" @input="filterData" type="text" class="form-control mt-2" placeholder="Rechercher par utilisateur">
                  </th>
                 
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(utilisateurprojet, index) in paginatedUtilisateurprojets" :key="utilisateurprojet.id">
                  <td>{{ index + 1 + (currentPage - 1) * itemsPerPage }}</td>
                  <td>{{ utilisateurprojet.projet?.libelle || 'N/A' }}</td>
                  <td>{{ utilisateurprojet.utilisateur?.nom || 'N/A' }} {{ utilisateurprojet.utilisateur?.prenom || 'N/A' }}</td>
               
                  <td>
                    <router-link :to="`afficherutilisateurprojet?utilisateurprojet=${utilisateurprojet.id}`">
                      <i class="ri-eye-line text-info mx-2"></i>
                    </router-link>

                    <router-link :to="`modifierutilisateurprojet?utilisateurprojet=${utilisateurprojet.id}`">
                      <i class="ri-edit-2-line text-warning mx-2" ></i>
                               </router-link>
                               <i class="ri-delete-bin-6-line text-danger mx-2" @click="deleteUtilisateurprojet(utilisateurprojet.id)"></i>
                  </td>
                </tr>
                <tr v-if="paginatedUtilisateurprojets.length === 0">
                  <td colspan="6" class="text-center">
                    <h4>Aucune donnée trouvée</h4>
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
  name: "UtilisateurprojetsTable",
  data() {
    return {
      utilisateurprojets: [],
      columnSearch: {
        libelle: '',
        utilisateur: '',
      },
      showSearch: {
        libelle: false,
        utilisateur: false,
      },
      sortColumn: '',
      sortOrder: 'asc',
      currentPage: 1,
      itemsPerPage: 10,
    };
  },
  computed: {
    filteredUtilisateurprojets() {
      return this.utilisateurprojets.filter((utilisateurprojet) => {
        return (
          (!this.columnSearch.libelle || (utilisateurprojet.projets && utilisateurprojet.projets.libelle.toLowerCase().includes(this.columnSearch.libelle.toLowerCase()))) &&
          (!this.columnSearch.utilisateur || (utilisateurprojet.utilisateur && (utilisateurprojet.utilisateur.nom.toLowerCase().includes(this.columnSearch.utilisateur.toLowerCase()) || utilisateurprojet.utilisateur.prenom.toLowerCase().includes(this.columnSearch.utilisateur.toLowerCase()))))
        );
      });
    },
    sortedUtilisateurprojets() {
      return this.filteredUtilisateurprojets.slice().sort((a, b) => {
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
    paginatedUtilisateurprojets() {
      const start = (this.currentPage - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return this.sortedUtilisateurprojets.slice(start, end);
    },
    totalPages() {
      return Math.ceil(this.sortedUtilisateurprojets.length / this.itemsPerPage);
    }
  },
  methods: {
    async fetchUtilisateurprojets() {
      try {
        Swal.fire({
          title: 'Chargement en cours...',
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading()
        });
        const response = await axios.get('http://localhost:5000/api/utilisateurprojet/liste');
        this.utilisateurprojets = response.data;
        Swal.close();
      } catch (error) {
        Swal.fire("Erreur!", "Une erreur s'est produite lors de la récupération des données.", "error");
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
    async deleteUtilisateurprojet(id) {
      const result = await Swal.fire({
        title: 'Êtes-vous sûr?',
        text: "Cette action supprimera cette ligne de façon permanente!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        cancelButtonText: "Annuler",
        confirmButtonText: 'Oui, supprimer'
      });

      if (result.isConfirmed) {
        try {
          await axios.delete(`http://localhost:5000/api/utilisateurprojet/delete/${id}`);
          Swal.fire("Supprimé!", "L'utilisateur a été supprimé.", "success");
          this.fetchUtilisateurprojets();
        } catch (error) {
          Swal.fire("Erreur!", "Une erreur s'est produite lors de la suppression.", "error");
        }
      }
    },
    viewUtilisateurprojet(id) {
      this.$router.push({ path: `/projet/utilisateurprojet/${id}` });
    },
    editUtilisateurprojet(id) {
      this.$router.push({ path: `/projet/modifierutilisateurprojet/${id}` });
    },
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++;
      }
    },
    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--;
      }
    },
    changePage(page) {
      this.currentPage = page;
    }
  },
  created() {
    this.fetchUtilisateurprojets();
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
