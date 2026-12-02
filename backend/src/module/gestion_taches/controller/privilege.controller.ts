
import { NextFunction, Request, Response } from "express"
import { AppDataSource } from "../../../config/data-source"
import { Privilege } from "../entity/Privilege.entity";


exports.all = async (request: Request, response: Response, next: NextFunction) => {
    const privileges = await AppDataSource.getRepository(Privilege).find();
    return response.status(200).json(privileges);
}

exports.one = async (request: Request, response: Response, next: NextFunction) => {
    const privilegesRepository = AppDataSource.getRepository(Privilege);
    const id: any = request.params.id; 

    try {
        const oneprivilege = await privilegesRepository.findOne({ where: { id: id } });

        if (!oneprivilege) {
            return response.status(404).json({ message: "Privilège non trouvé" });
        } 

        return response.status(200).json(oneprivilege);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ message: "Erreur lors de la récupération du privilège" });
    }
}

exports.save = async (request: Request, response: Response, next: NextFunction) => {
    const privilegesRepository = AppDataSource.getRepository(Privilege);
    const { nom, description, resource } = request.body;

    try {
  
        // Créer un nouvel societe
        const createprivilege = Object.assign(new Privilege(), {
            nom, description, resource
        });

        await privilegesRepository.save(createprivilege);

        return response.status(201).json(createprivilege);
    } catch (error) {
        return response.status(500).json({ message: 'Une erreur s\'est produite.', error: error.message });
    }
};


exports.remove = async (request: Request, response: Response, next: NextFunction) => {
    const privilegesRepository = AppDataSource.getRepository(Privilege);
    const id = parseInt(request.params.id);
    let privilegedelete = await privilegesRepository.findOneBy({ id });
    if (!privilegedelete) {
        return response.status(404).json({ message: "Ce Privilege n'existe pas" });
    }
    await privilegesRepository.softRemove(privilegedelete);
    return response.status(201).json({ message: "Privilege Supprimer avec succès" });
}


exports.update = async (request: Request, response: Response, next: NextFunction) => {
    const privilegesRepository = AppDataSource.getRepository(Privilege);
    try {
        const id: any = request.params.id;
        const {nom, description , resource } = request.body;
        const privilege = await privilegesRepository.findOne({ where: { id: id } });
        if (privilege) {
            privilege.nom = nom;
            privilege.description = description;
            privilege.resource = resource;

            const updatedPrivilege = await privilegesRepository.save(privilege);
            return response.status(201).json(updatedPrivilege);
        }
        else {
            response.status(500).json({ message: "Privilege non trouvé" });
        }
    } catch (error) {
        next(error);
    }

}
