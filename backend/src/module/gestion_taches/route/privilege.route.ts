import * as express from "express";
const privilegeCtrl = require('../controller/privilege.controller');
export const privilegeRoutes = (router = express.Router()) => {
    router.get('/api/privilege/liste', privilegeCtrl.all);
    router.get('/api/privilege/show/:id', privilegeCtrl.one)
    router.post('/api/privilege/store', privilegeCtrl.save);
    router.put('/api/privilege/update/:id', privilegeCtrl.update);
    router.delete('/api/privilege/delete/:id', privilegeCtrl.remove);
}
