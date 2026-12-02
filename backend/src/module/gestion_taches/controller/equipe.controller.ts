
import { NextFunction, Request, Response } from "express"
import { AppDataSource } from "../../../config/data-source"
import { Equipe } from "../entity/Equipe.entity"


exports.all = async (request: Request, response: Response, next: NextFunction) => {
    const equipes = await AppDataSource.getRepository(Equipe).find();
    return response.status(200).json(equipes);
}

exports.one = async (request: Request, response: Response, next: NextFunction) => {
    const equipesRepository = AppDataSource.getRepository(Equipe);
    const id: any = request.params.id; 

    try {
        const oneequipe = await equipesRepository.findOne({ where: { id: id } });

        if (!oneequipe) {
            return response.status(404).json({ message: "Equipe non trouvé" });
        }

        return response.status(200).json(oneequipe);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ message: "Erreur lors de la récupération de l'Equipe" });
    }
}

exports.save = async (request: Request, response: Response, next: NextFunction) => {
    const equipesRepository = AppDataSource.getRepository(Equipe);
    const { nom, nbremembres } = request.body;

    try {
  
        // Créer un nouvel societe
        const createequipe = Object.assign(new Equipe(), {
            nom, nbremembres
        });

        await equipesRepository.save(createequipe);

        return response.status(201).json(createequipe);
    } catch (error) {
        return response.status(500).json({ message: 'Une erreur s\'est produite.', error: error.message });
    }
};


exports.remove = async (request: Request, response: Response, next: NextFunction) => {
    const equipesRepository = AppDataSource.getRepository(Equipe);
    const id = parseInt(request.params.id);
    let equipedelete = await equipesRepository.findOneBy({ id });
    if (!equipedelete) {
        return response.status(404).json({ message: "Cette Equipe n'existe pas" });
    }
    await equipesRepository.softRemove(equipedelete);
    return response.status(201).json({ message: "Equipe Supprimer avec succès" });
}


exports.update = async (request: Request, response: Response, next: NextFunction) => {
    const equipesRepository = AppDataSource.getRepository(Equipe);
    try {
        const id: any = request.params.id;
        const {nom, nbremembres } = request.body;
        const equipe = await equipesRepository.findOne({ where: { id: id } });
        if (equipe) {
            equipe.nom = nom;
            equipe.nbremembres = nbremembres;
          
            const updatedEquipe = await equipesRepository.save(equipe);
            return response.status(201).json(updatedEquipe);
        }
        else {
            response.status(500).json({ message: "Equipe non trouvé" });
        }
    } catch (error) {
        next(error);
    }

}
