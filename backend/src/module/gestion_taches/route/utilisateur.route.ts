import * as express from "express";
const utilisateurCtrl = require('../controller/utilisateur.controller');
export const utilisateurRoutes = (router = express.Router()) => {
    router.get('/api/utilisateur/liste/', utilisateurCtrl.all);
    router.get('/api/utilisateur/show/:id', utilisateurCtrl.one)
    router.post('/api/utilisateur/store', utilisateurCtrl.save);
    router.put('/api/utilisateur/update/:id', utilisateurCtrl.update);
    router.delete('/api/utilisateur/delete/:id', utilisateurCtrl.remove);
    router.post('/api/connexion', utilisateurCtrl.connexion);
    router.post('/api/inscription', utilisateurCtrl.inscription);

}