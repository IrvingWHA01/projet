
import { NextFunction, Request, Response } from "express"
import { AppDataSource } from "../../../config/data-source"
import { EquipeProjet } from "../entity/EquipeProjet.entity";
import { Projet } from "../entity/Projet.entity";
import { Equipe } from "../entity/Equipe.entity";



exports.all = async (request: Request, response: Response, next: NextFunction) => {
    try{

    const projetEquipes = await AppDataSource.getRepository(EquipeProjet).find({ relations: ['projet', 'equipe'] });
    return response.status(200).json(projetEquipes);

    }catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}
    

exports.one = async (request: Request, response: Response, next: NextFunction) => {
    const projetEquipes = AppDataSource.getRepository(EquipeProjet)
    const id: any = request.params.id;

    try {
        const oneprojetequipe = await projetEquipes.findOne({
            where: { id: id }, relations: ['projet', 'equipe']
        })
        if (!oneprojetequipe) {
            return response.status(404).json({ message: " Action non trouvé" });
        }

        return response.status(200).json(oneprojetequipe);
    } catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}


exports.save = async (request: Request, response: Response, next: NextFunction) => {
    try {

    const ProjetEquipes = AppDataSource.getRepository(EquipeProjet);
    const ProjetsRepository = AppDataSource.getRepository(Projet);
    const EquipesRepository = AppDataSource.getRepository(Equipe);

    const { equipesId, projetsId } = request.body;

    const projet = await ProjetsRepository.findOne({ where: { id: projetsId } });
    const equipe = await EquipesRepository.findOne({ where: { id: equipesId } });

    if (!projet || !equipe) {
        return response.status(500).json({ message: "Le projet ou l'equipe associé n'existe pas." });
    }

    const newprojetequipe = new EquipeProjet();

    newprojetequipe.projet = projet;
    newprojetequipe.equipe = equipe;
    ProjetEquipes.save(newprojetequipe);
    return response.status(201).json({message : "Action créer avec succès" , newprojetequipe})
}catch (error) {
    return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}

}


exports.remove = async (request: Request, response: Response, next: NextFunction) => {
    const ProjetEquipes = AppDataSource.getRepository(EquipeProjet);
    const id = parseInt(request.params.id);
    let projetequipe = await ProjetEquipes.findOneBy({ id });
    if (!projetequipe) {
        return response.status(500).json({ message: " l'id n'existe pas " });
    }
    ProjetEquipes.softRemove(projetequipe);
    return response.status(201).json({ message: " suppression effectué" });
}


exports.update = async (request: Request, response: Response, next: NextFunction) => {
    const ProjetEquipes = AppDataSource.getRepository(EquipeProjet)
    const projetsRepository = AppDataSource.getRepository(Projet)
    const equipesRepository = AppDataSource.getRepository(Equipe)

    try {
        const id: any = request.params.id;
        const { projetsId, equipesId } = request.body;


        const projetequipetrouvee = await ProjetEquipes.findOne({ where: { id: id } });
        const projettrouvee = await projetsRepository.findOne({ where: { id: projetsId } });
        const equipetrouvee = await equipesRepository.findOne({ where: { id: equipesId } });

        if (projetequipetrouvee && projettrouvee && equipetrouvee) {

            
            projetequipetrouvee.projet = projettrouvee;
            projetequipetrouvee.equipe = equipetrouvee;



            const updatedProjetEquipe = await ProjetEquipes.save(projetequipetrouvee);

            return response.status(201).json({message:"Action modifier avec succès",updatedProjetEquipe});
        }
        else {
            response.status(500).json({ message: "Action Non trouvé " });
        }
    } catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}
