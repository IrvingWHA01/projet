
import { NextFunction, Request, Response } from "express"
import { AppDataSource } from "../../../config/data-source"
import { Departement } from "../entity/Departement.entity"
import { Societe } from "../entity/Societe.entity";


exports.all = async (request: Request, response: Response, next: NextFunction) => {
    const departements = await AppDataSource.getRepository(Departement).find({ relations: ['societes'] });
    return response.status(200).json(departements);
}

exports.one = async (request: Request, response: Response, next: NextFunction) => {
    const departementsRepository = AppDataSource.getRepository(Departement);
    const id: any = request.params.id; 
    try {
        const onedepartement = await departementsRepository.findOne({ where: { id: id }, relations: ['societes'] });
        if (!onedepartement) {
            return response.status(404).json({ message: "Departement non trouvé" });
        }
        return response.status(200).json(onedepartement);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ message: "Erreur lors de la récupération d'un Departement'" });
    }
}

exports.save = async (request: Request, response: Response, next: NextFunction) => {
    const departementsRepository = AppDataSource.getRepository(Departement);
    const societesRepository = AppDataSource.getRepository(Societe)
    const { libelle , societesId } = request.body;
    try {
        const societe = await societesRepository.findOne({ where: { id: societesId } });
        if(societe){
              // Créer un nouveau departement
              const newDepartement = new Departement();
              newDepartement.libelle = libelle;
              newDepartement.societes = societe;
        await departementsRepository.save(newDepartement);
        return response.status(201).json(newDepartement);
        }
        return response.status(500).json({message : "Societe non trouver"});

      
    } catch (error) {
        return response.status(500).json({ message: 'Une erreur s\'est produite.', error: error.message });
    }
};


exports.remove = async (request: Request, response: Response, next: NextFunction) => {
    const departementsRepository = AppDataSource.getRepository(Departement);
    const id = parseInt(request.params.id);
    let departementdelete = await departementsRepository.findOneBy({ id });
    if (!departementdelete) {
        return response.status(404).json({ message: "Ce Departement n'existe pas" });
    }
    await departementsRepository.softRemove(departementdelete);
    return response.status(201).json({ message: "Departement Supprimer avec succès" });
}


exports.update = async (request: Request, response: Response, next: NextFunction) => {
    const departementsRepository = AppDataSource.getRepository(Departement);
    const societesRepository = AppDataSource.getRepository(Societe)
    try {
        const id: any = request.params.id;
        const {libelle,societesId } = request.body;
        const departement = await departementsRepository.findOne({ where: { id: id } });
        const societe = await societesRepository.findOne({ where: { id: societesId } })
        if (departement && societe) {
            departement.libelle = libelle;
            departement.societes = societe;
            const updatedDepartement = await departementsRepository.save(departement);
            return response.status(201).json(updatedDepartement);
        }
        else {
            response.status(500).json({ message: "Departement non trouvé ou Societe non trouvé" });
        }
    } catch (error) {
        next(error);
    }

}

