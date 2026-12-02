import * as express from "express";
const projetCtrl = require('../controller/projet.controller');
export const projetRoutes = (router = express.Router()) => {
    router.get('/api/projet/liste/', projetCtrl.all);
    router.get('/api/projet/show/:id', projetCtrl.one)
    router.post('/api/projet/store/', projetCtrl.save);
    router.put('/api/projet/update/:id', projetCtrl.update);
    router.delete('/api/projet/delete/:id', projetCtrl.remove);
    router.get('/api/projetsequipe/detail/:id', projetCtrl.getProjetDetails);

}