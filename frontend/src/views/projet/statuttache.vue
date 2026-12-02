<template>
    <div class="py-4 container-fluid">
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header bg-white">
              <h3 class="card-title">Statut tache</h3>
              <router-link to="/projet/ajoutstatuttache">
                <button class="btn btn-outline-secondary rounded-pill btn btn-purple btn-wave" type="button">
                  Nouveau
                </button>
              </router-link>
            </div>
            <div class="card-body">
              <table class="table table-bordered">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Tache</th>
                    <th>Statut</th>
                    <th>Commentaire</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(utilisateurtache, index) in paginatedStatuttaches" :key="utilisateurtache.id">
                    <td>{{ index + 1 + (currentPage - 1) * itemsPerPage }}</td>
                    <td>{{ utilisateurtache.tache?.libelle || 'N/A' }}</td>
                    
                    <!-- Colonne statut avec changement direct -->
                    <td>
                      <select v-model="utilisateurtache.statut" @change="updateStatut(utilisateurtache)" :class="statusClass(utilisateurtache.statut)" class="form-control">
                        <option value="Pas commencer">Pas commencer</option>
                        <option value="En cours">En cours</option>
                        <option value="Terminer">Terminer</option>
                        <!-- Ajouter d'autres statuts ici -->
                      </select>
                    </td>
  
                    <!-- Colonne Commentaire -->
                    <td>
                      <input v-model="utilisateurtache.commentaire" @change="updateComment(utilisateurtache)" type="text" class="form-control" placeholder="Ajouter un commentaire">
                    </td>
  
                    <td>
                      <router-link :to="`afficherstatuttache?statuttache=${utilisateurtache.id}`">
                        <i class="ri-eye-line text-info mx-2"></i>
                      </router-link>
  
                      <router-link :to="`modifierstatuttache?statuttache=${utilisateurtache.id}`">
                        <i class="ri-edit-2-line text-warning mx-2"></i>
                      </router-link>
  
                      <i class="ri-delete-bin-6-line text-danger mx-2" @click="deleteStatuttache(utilisateurtache.id)"></i>
                    </td>
                  </tr>
                  <tr v-if="paginatedStatuttaches.length === 0">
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
    name: "StatuttachesTable",
    data() {
      return {
        statuttaches: [],  // Liste des tâches avec statuts
        currentPage: 1,
        itemsPerPage: 10,
      };
    },
    computed: {
      paginatedStatuttaches() {
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        return this.statuttaches.slice(start, end);
      },
      totalPages() {
        return Math.ceil(this.statuttaches.length / this.itemsPerPage);
      },
    },
    methods: {
      async fetchStatuttaches() {
        try {
          Swal.fire({
            title: 'Chargement en cours...',
            allowOutsideClick: false,
            didOpen: () => Swal.showLoading(),
          });
          const response = await axios.get('http://localhost:5000/api/statuttache/liste');
          this.statuttaches = response.data;
          Swal.close();
        } catch (error) {
          Swal.fire("Erreur!", "Une erreur s'est produite lors de la récupération des données.", "error");
        }
      },
  
      async updateStatut(utilisateurtache) {
        try {
          await axios.put(`http://localhost:5000/api/statuttache/update/${utilisateurtache.id}`, {
            statut: utilisateurtache.statut
          });
          Swal.fire("Succès!", "Le statut a été mis à jour.", "success");
        } catch (error) {
          Swal.fire("Erreur!", "Une erreur s'est produite lors de la mise à jour du statut.", "error");
        }
      },
  
      async updateComment(utilisateurtache) {
        try {
          await axios.put(`http://localhost:5000/api/statuttache/update/${utilisateurtache.id}`, {
            commentaire: utilisateurtache.commentaire
          });
          Swal.fire("Succès!", "Le commentaire a été mis à jour.", "success");
        } catch (error) {
          Swal.fire("Erreur!", "Une erreur s'est produite lors de la mise à jour du commentaire.", "error");
        }
      },
  
      statusClass(statut) {
        if (statut === "Terminer") return "bg-success text-white";
        if (statut === "En cours") return "bg-primary text-white";
        if (statut === "Pas commencer") return "bg-warning text-dark";
        return "";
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
      },
      changePage(page) {
        this.currentPage = page;
      },
    },
    created() {
      this.fetchStatuttaches();
    },
  };
  </script>
  