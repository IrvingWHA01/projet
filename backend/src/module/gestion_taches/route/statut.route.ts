import * as express from "express";
const statutCtrl = require('../controller/statut.controller');
export const statutRoutes = (router = express.Router()) => {
    router.get('/api/statut/liste', statutCtrl.all);
    router.get('/api/statut/show/:id', statutCtrl.one)
    router.post('/api/statut/store', statutCtrl.save);
    router.put('/api/statut/update/:id', statutCtrl.update);
    router.delete('/api/statut/delete/:id', statutCtrl.remove);

}