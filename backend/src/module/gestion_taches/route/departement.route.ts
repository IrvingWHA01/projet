import * as express from "express";
const departementCtrl = require('../controller/departement.controller');
export const departementRoutes = (router = express.Router()) => {
    router.get('/api/departement/liste', departementCtrl.all);
    router.get('/api/departement/show/:id', departementCtrl.one)
    router.post('/api/departement/store', departementCtrl.save);
    router.put('/api/departement/update/:id', departementCtrl.update);
    router.delete('/api/departement/delete/:id', departementCtrl.remove);
}