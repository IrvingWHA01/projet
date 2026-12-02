import * as express from "express";

const utilisateurProjetCtrl = require('../controller/utilisateurProjet.controller');

export const utilisateurProjetRoutes = (router = express.Router()) =>
     {

    router.get('/api/utilisateurprojet/liste', utilisateurProjetCtrl.all);
    router.get('/api/utilisateurprojet/show/:id', utilisateurProjetCtrl.one)
    router.post('/api/utilisateurprojet/store', utilisateurProjetCtrl.save);
    router.put('/api/utilisateurprojet/update/:id', utilisateurProjetCtrl.update);
    router.delete('/api/utilisateurprojet/delete/:id', utilisateurProjetCtrl.remove);
}

