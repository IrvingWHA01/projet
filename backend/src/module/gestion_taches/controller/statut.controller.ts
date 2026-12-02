
import { NextFunction, Request, Response } from "express"
import { AppDataSource } from "../../../config/data-source"
import { Statut } from "../entity/Statut.entity";



exports.all = async (request: Request, response: Response, next: NextFunction) => {
    const statuts = await AppDataSource.getRepository(Statut).find();
    return response.status(200).json(statuts);
}

exports.one = async (request: Request, response: Response, next: NextFunction) => {
    const statusRepository = AppDataSource.getRepository(Statut);
    const id: any = request.params.id; 

    try {
        const onestatut = await statusRepository.findOne({ where: { id: id } });

        if (!onestatut) {
            return response.status(404).json({ message: "Statut non trouvé" });
        }

        return response.status(200).json(onestatut);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ message: "Erreur lors de la récupération du statut" });
    }
}

exports.save = async (request: Request, response: Response, next: NextFunction) => {
    const statutsRepository = AppDataSource.getRepository(Statut);
    const { libelle } = request.body;

    try {
  
        const createstatut = Object.assign(new Statut(), {
           libelle
        });

        await statutsRepository.save(createstatut);

        return response.status(201).json(createstatut);
    } catch (error) {
        return response.status(500).json({ message: 'Une erreur s\'est produite.', error: error.message });
    }
};


exports.remove = async (request: Request, response: Response, next: NextFunction) => {
    const statutsRepository = AppDataSource.getRepository(Statut);
    const id = parseInt(request.params.id);
    let statutdelete = await statutsRepository.findOneBy({ id });
    if (!statutdelete) {
        return response.status(404).json({ message: "Cet statut n'existe pas" });
    }
    await statutsRepository.softRemove(statutdelete);
    return response.status(201).json({ message: "Statut Supprimer avec succès" });
}


exports.update = async (request: Request, response: Response, next: NextFunction) => {
    const statutsRepository = AppDataSource.getRepository(Statut);
    try {
        const id: any = request.params.id;
        const { libelle } = request.body;
        const statut = await statutsRepository.findOne({ where: { id: id } });
        if (statut) {
            statut.libelle = libelle;
            const updatedStatut = await statutsRepository.save(statut);
            return response.status(201).json(updatedStatut);
        }
        else {
            response.status(500).json({ message: "Statut non trouvé" });
        }
    } catch (error) {
        next(error);
    }

}
