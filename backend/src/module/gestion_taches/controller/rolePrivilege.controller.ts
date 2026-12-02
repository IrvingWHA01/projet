
import { NextFunction, Request, Response } from "express"
import { AppDataSource } from "../../../config/data-source"
import { RolePrivilege } from "../entity/RolePrivilege.entity";
import { Role } from "../entity/Role.entity";
import { Privilege } from "../entity/Privilege.entity";




exports.all = async (request: Request, response: Response, next: NextFunction) => {
    try{

    const rolePrivileges = await AppDataSource.getRepository(RolePrivilege).find({ relations: ['role', 'privilege'] });
    return response.status(200).json(rolePrivileges);

    }catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}
    

exports.one = async (request: Request, response: Response, next: NextFunction) => {
    const rolePrivileges = AppDataSource.getRepository(RolePrivilege)
    const id: any = request.params.id;

    try {
        const oneroleprivilege = await rolePrivileges.findOne({
            where: { id: id }, relations: ['role', 'privilege']
        })
        if (!oneroleprivilege) {
            return response.status(404).json({ message: " Affectation non trouvé" });
        }

        return response.status(200).json(oneroleprivilege);
    } catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}

exports.save = async (request: Request, response: Response, next: NextFunction) => {
    try {
        const RolePrivileges = AppDataSource.getRepository(RolePrivilege);
        const RolesRepository = AppDataSource.getRepository(Role);
        const PrivilegesRepository = AppDataSource.getRepository(Privilege);

        // Récupération des données du corps de la requête
        const { roleId, privilegeId } = request.body; // Correction des noms de champs

        // Vérification de l'existence du rôle et du privilège
        const role = await RolesRepository.findOne({ where: { id: roleId } });
        const privilege = await PrivilegesRepository.findOne({ where: { id: privilegeId } });

        if (!role || !privilege) {
            return response.status(400).json({ message: "Le rôle ou le privilège associé n'existe pas." });
        }

        // Création du nouvel objet RolePrivilege
        const newRolePrivilege = new RolePrivilege();
        newRolePrivilege.role = role;
        newRolePrivilege.privilege = privilege;

        // Sauvegarde du nouvel enregistrement
        await RolePrivileges.save(newRolePrivilege); // Utiliser await pour garantir l'enregistrement

        // Réponse de succès
        return response.status(201).json({ message: "Affectation créée avec succès", newRolePrivilege });
    } catch (error) {
        // Gestion des erreurs
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
    }
};


exports.remove = async (request: Request, response: Response, next: NextFunction) => {
    const RolePrivileges = AppDataSource.getRepository(RolePrivilege);
    const id = parseInt(request.params.id);
    let roleprivilege = await RolePrivileges.findOneBy({ id });
    if (!roleprivilege) {
        return response.status(500).json({ message: " l'id n'existe pas " });
    }
    RolePrivileges.softRemove(roleprivilege);
    return response.status(201).json({ message: " suppression effectué" });
}


exports.update = async (request: Request, response: Response, next: NextFunction) => {
    const RolePrivileges = AppDataSource.getRepository(RolePrivilege)
    const rolesRepository = AppDataSource.getRepository(Role)
    const privilegesRepository = AppDataSource.getRepository(Privilege)

    try {
        const id: any = request.params.id;
        const { rolesId, privilegesId } = request.body;


        const roleprivilegetrouvee = await RolePrivileges.findOne({ where: { id: id } });
        const roletrouvee = await rolesRepository.findOne({ where: { id: rolesId } });
        const privilegetrouvee = await privilegesRepository.findOne({ where: { id: privilegesId } });

        if (roleprivilegetrouvee && roletrouvee && privilegetrouvee) {

           
            roleprivilegetrouvee.role = roletrouvee;
            roleprivilegetrouvee.privilege = privilegetrouvee;



            const updatedRolePrivilege = await RolePrivileges.save(roleprivilegetrouvee);

            return response.status(201).json({message:"Affectation modifier avec succès",updatedRolePrivilege});
        }
        else {
            response.status(500).json({ message: "Affectation Non trouvé " });
        }
    } catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}
