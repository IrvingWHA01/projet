import * as express from "express";

const equipeProjetCtrl = require('../controller/equipeProjet.controller');

export const equipeProjetRoutes = (router = express.Router()) => {

    router.get('/api/equipeProjet/liste', equipeProjetCtrl.all);
    router.get('/api/equipeProjet/show/:id', equipeProjetCtrl.one)
    router.post('/api/equipeProjet/store', equipeProjetCtrl.save);
    router.put('/api/equipeProjet/update/:id', equipeProjetCtrl.update);
    router.delete('/api/equipeProjet/:id', equipeProjetCtrl.remove);

}
