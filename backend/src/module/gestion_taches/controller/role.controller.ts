
import { NextFunction, Request, Response } from "express"
import { AppDataSource } from "../../../config/data-source"
import { Role } from "../entity/Role.entity"


exports.all = async (request: Request, response: Response, next: NextFunction) => {
    const roles = await AppDataSource.getRepository(Role).find();
    return response.status(200).json(roles);
}

exports.one = async (request: Request, response: Response, next: NextFunction) => {
    const rolesRepository = AppDataSource.getRepository(Role);
    const id: any = request.params.id; 

    try {
        const onerole = await rolesRepository.findOne({ where: { id: id } });

        if (!onerole) {
            return response.status(404).json({ message: "Role non trouvé" });
        }

        return response.status(200).json(onerole);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ message: "Erreur lors de la récupération du Role" });
    }
}

exports.save = async (request: Request, response: Response, next: NextFunction) => {
    const rolesRepository = AppDataSource.getRepository(Role);
    const { libelle } = request.body;

    try {
  
        // Créer un nouveau Role
        const createrole = Object.assign(new Role(), {
            libelle
        });

        await rolesRepository.save(createrole);

        return response.status(201).json(createrole);
    } catch (error) {
        return response.status(500).json({ message: 'Une erreur s\'est produite.', error: error.message });
    }
};


exports.remove = async (request: Request, response: Response, next: NextFunction) => {
    const rolesRepository = AppDataSource.getRepository(Role);
    const id = parseInt(request.params.id);
    let roledelete = await rolesRepository.findOneBy({ id });
    if (!roledelete) {
        return response.status(404).json({ message: "Ce Role n'existe pas" });
    }
    await rolesRepository.softRemove(roledelete);
    return response.status(201).json({ message: "Role Supprimer avec succès" });
}


exports.update = async (request: Request, response: Response, next: NextFunction) => {
    const rolesRepository = AppDataSource.getRepository(Role);
    try {
        const id: any = request.params.id;
        const {libelle } = request.body;
        const role = await rolesRepository.findOne({ where: { id: id } });
        if (role) {
            role.libelle = libelle;
            
          
            const updatedProjet = await rolesRepository.save(role);
            return response.status(201).json(updatedProjet);
        }
        else {
            response.status(500).json({ message: "Role non trouvé" });
        }
    } catch (error) {
        next(error);
    }

}
