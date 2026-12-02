import * as express from "express";
const tacheCtrl = require('../controller/tache.controller');
export const tacheRoutes = (router = express.Router()) => {
    router.get('/api/tache/liste', tacheCtrl.all);
    router.get('/api/tache/show/:id', tacheCtrl.one)
    router.post('/api/tache/store', tacheCtrl.save);
    router.put('/api/tache/update/:id', tacheCtrl.update);
    router.delete('/api/tache/delete/:id', tacheCtrl.remove);
    router.put('/api/updatestatus/status/:id', tacheCtrl.updatestatus);

}