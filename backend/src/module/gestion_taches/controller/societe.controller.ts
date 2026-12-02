
import { NextFunction, Request, Response } from "express"
import { AppDataSource } from "../../../config/data-source"
import { Societe } from "../entity/Societe.entity"


exports.all = async (request: Request, response: Response, next: NextFunction) => {
    const societes = await AppDataSource.getRepository(Societe).find();
    return response.status(200).json(societes);
}

exports.one = async (request: Request, response: Response, next: NextFunction) => {
    const societesRepository = AppDataSource.getRepository(Societe);
    const id: any = request.params.id; 

    try {
        const onesociete = await societesRepository.findOne({ where: { id: id } });

        if (!onesociete) {
            return response.status(404).json({ message: "Societe non trouvé" });
        }

        return response.status(200).json(onesociete);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ message: "Erreur lors de la récupération de la societe" });
    }
}

exports.save = async (request: Request, response: Response, next: NextFunction) => {
    const societesRepository = AppDataSource.getRepository(Societe);
    const { denomination, email, telephone, raisonsocial, numeroifu } = request.body;

    try {
  
        // Créer un nouvel societe
        const createsociete = Object.assign(new Societe(), {
            denomination,
            email,
            telephone,
            raisonsocial,
            numeroifu
        });

        await societesRepository.save(createsociete);

        return response.status(201).json(createsociete);
    } catch (error) {
        return response.status(500).json({ message: 'Une erreur s\'est produite.', error: error.message });
    }
};


exports.remove = async (request: Request, response: Response, next: NextFunction) => {
    const societesRepository = AppDataSource.getRepository(Societe);
    const id = parseInt(request.params.id);
    let societedelete = await societesRepository.findOneBy({ id });
    if (!societedelete) {
        return response.status(404).json({ message: "Cette societe n'existe pas" });
    }
    await societesRepository.softRemove(societedelete);
    return response.status(201).json({ message: "Societe Supprimer avec succès" });
}


exports.update = async (request: Request, response: Response, next: NextFunction) => {
    const societesRepository = AppDataSource.getRepository(Societe);
    try {
        const id: any = request.params.id;
        const { denomination, email, telephone, raisonsocial, numeroifu } = request.body;
        const societe = await societesRepository.findOne({ where: { id: id } });
        if (societe) {
            societe.denomination = denomination;
            societe.email = email;
            societe.telephone = telephone;
            societe.raisonsocial = raisonsocial;
            societe.numeroifu = numeroifu;
            const updatedSociete = await societesRepository.save(societe);
            return response.status(201).json(updatedSociete);
        }
        else {
            response.status(500).json({ message: "Societe non trouvé" });
        }
    } catch (error) {
        next(error);
    }

}
