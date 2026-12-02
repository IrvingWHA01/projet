import * as express from "express";
const equipeCtrl = require('../controller/equipe.controller');
export const equipeRoutes = (router = express.Router()) => {
    router.get('/api/equipe/liste', equipeCtrl.all);
    router.get('/api/equipe/show/:id', equipeCtrl.one)
    router.post('/api/equipe/store', equipeCtrl.save);
    router.put('/api/equipe/update/:id', equipeCtrl.update);
    router.delete('/api/equipe/delete/:id', equipeCtrl.remove);
}
