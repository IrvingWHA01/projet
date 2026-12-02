import * as express from "express";
const roleCtrl = require('../controller/role.controller');
export const roleRoutes = (router = express.Router()) => {
    router.get('/api/role/liste', roleCtrl.all);
    router.get('/api/role/show/:id', roleCtrl.one)
    router.post('/api/role/store', roleCtrl.save);
    router.put('/api/role/update/:id', roleCtrl.update);
    router.delete('/api/role/delete/:id', roleCtrl.remove);
}