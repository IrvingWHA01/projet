import * as express from "express";

const utilisateurEquipeCtrl = require('../controller/utilisateurEquipe.controller');

export const utilisateurEquipeRoutes = (router = express.Router()) => {

    router.get('/api/utilisateurEquipe/liste', utilisateurEquipeCtrl.all);
    router.get('/api/utilisateurEquipe/show/:id', utilisateurEquipeCtrl.one)
    router.post('/api/utilisateurEquipe/store', utilisateurEquipeCtrl.save);
    router.put('/api/utilisateurEquipe/update/:id', utilisateurEquipeCtrl.update);
    router.delete('/api/utilisateurEquipe/delete/:id', utilisateurEquipeCtrl.remove);

}
