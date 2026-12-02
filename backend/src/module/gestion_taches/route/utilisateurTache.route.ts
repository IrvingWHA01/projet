import * as express from "express";

const utilisateurTacheCtrl = require('../controller/utilisateurTache.controller');

export const utilisateurTacheRoutes = (router = express.Router()) =>
     {

    router.get('/api/utilisateurtache/liste', utilisateurTacheCtrl.all);
    router.get('/api/utilisateurtache/show/:id', utilisateurTacheCtrl.one)
    router.post('/api/utilisateurtache/store', utilisateurTacheCtrl.save);
    router.put('/api/utilisateurtache/update/:id', utilisateurTacheCtrl.update);
    router.delete('/api/utilisateurtache/delete/:id', utilisateurTacheCtrl.remove);
}

