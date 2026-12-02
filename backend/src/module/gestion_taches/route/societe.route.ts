import * as express from "express";
const societeCtrl = require('../controller/societe.controller');
export const societeRoutes = (router = express.Router()) => {
    router.get('/api/societe/liste', societeCtrl.all);
    router.get('/api/societe/show/:id', societeCtrl.one)
    router.post('/api/societe/store', societeCtrl.save);
    router.put('/api/societe/update/:id', societeCtrl.update);
    router.delete('/api/societe/delete/:id', societeCtrl.remove);
}
