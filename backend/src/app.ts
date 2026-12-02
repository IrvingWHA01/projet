const express = require("express")
import { AppDataSource } from "./config/data-source"


import { societeRoutes } from "./module/gestion_taches/route/societe.route";
import { equipeRoutes } from "./module/gestion_taches/route/equipe.route";
import { departementRoutes } from "./module/gestion_taches/route/departement.route";
import { projetRoutes } from "./module/gestion_taches/route/projet.route";
import { privilegeRoutes } from "./module/gestion_taches/route/privilege.route";
import { tacheRoutes } from "./module/gestion_taches/route/tache.route";
import { roleRoutes } from "./module/gestion_taches/route/role.route";
import { statutRoutes } from "./module/gestion_taches/route/statut.route";
import { utilisateurRoutes } from "./module/gestion_taches/route/utilisateur.route";
import { utilisateurTacheRoutes } from "./module/gestion_taches/route/utilisateurTache.route";
import { utilisateurProjetRoutes } from "./module/gestion_taches/route/utilisateurProjet.route";
import { utilisateurEquipeRoutes } from "./module/gestion_taches/route/utilisateurEquipe.route";
import { rolePrivilegeRoutes } from "./module/gestion_taches/route/rolePrivilege.route";
import { equipeProjetRoutes } from "./module/gestion_taches/route/equipeProjet.route";
import { statutTacheRoutes } from "./module/gestion_taches/route/statutTache.route";




const cors = require('cors');

const path = require('path') ;

AppDataSource.initialize().then(async () => {
    // On créer notre Appli express
    const app = express()
    // app.use(express.json) 
    // c'est pour que lorsqu'on utilise des requetes qu'on es des réponses
    // et des données sous format json
    app.use(express.json());
    //concernant requete
    app.use(cors());


    //GestionTaches
    societeRoutes(app);
    equipeRoutes(app);
    departementRoutes(app);
    projetRoutes(app);
    privilegeRoutes(app);
    tacheRoutes(app);
    statutRoutes(app);
    roleRoutes(app);
    utilisateurRoutes(app);
    utilisateurTacheRoutes(app);
    statutTacheRoutes(app);
    utilisateurProjetRoutes(app);
    utilisateurEquipeRoutes(app);
    rolePrivilegeRoutes(app);
    equipeProjetRoutes(app)


    //ici c'est pour voir l'image dans le navigateur , on entre /upload/tout le chemin de 
    //l'image qui es dans notre dossier uploads avec l'extension
    //Ex: http://localhost:5000/upload/Capture_d%E2%80%99%C3%A9cran-createdemandefile.png1714496455918.png
    app.use('/upload',express.static(path.join(__dirname,'../uploads')))

    // start express server
    app.listen(5000, () => {
        console.log("L'app tourne sur le port 5000");
    })
}).catch(error => console.log(error))