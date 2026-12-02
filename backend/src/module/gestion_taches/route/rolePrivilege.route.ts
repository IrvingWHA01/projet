import * as express from "express";

const rolePrivilegeCtrl = require('../controller/rolePrivilege.controller');

export const rolePrivilegeRoutes = (router = express.Router()) => {

    router.get('/api/roleprivilege/liste', rolePrivilegeCtrl.all);
    router.get('/api/roleprivilege/show/:id', rolePrivilegeCtrl.one);
    router.post('/api/roleprivilege/store', rolePrivilegeCtrl.save);
    router.put('/api/roleprivilege/update/:id', rolePrivilegeCtrl.update);
    router.delete('/api/roleprivilege/delete/:id', rolePrivilegeCtrl.remove);

}
