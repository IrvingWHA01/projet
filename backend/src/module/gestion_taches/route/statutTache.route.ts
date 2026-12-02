import * as express from "express";

const statutTacheCtrl = require('../controller/statutTache.controller');

export const statutTacheRoutes = (router = express.Router()) =>
     {

    router.get('/api/statuttache/liste', statutTacheCtrl.all);
    router.get('/api/statuttache/show/:id', statutTacheCtrl.one)
    router.post('/api/statuttache/store', statutTacheCtrl.save);
    router.put('/api/statuttache/update/:id', statutTacheCtrl.update);
    router.delete('/api/statuttache/delete/:id', statutTacheCtrl.remove);
}

