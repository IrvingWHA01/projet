
import { NextFunction, Request, Response } from "express"
import { AppDataSource } from "../../../config/data-source"
import { UtilisateurEquipe } from "../entity/UtilisateurEquipe.entity";
import { Utilisateur } from "../entity/Utilisateur.entity";
import { Equipe } from "../entity/Equipe.entity";



exports.all = async (request: Request, response: Response, next: NextFunction) => {
    try{

    const utilisateurEquipes = await AppDataSource.getRepository(UtilisateurEquipe).find({ relations: ['utilisateur', 'equipe'] });
    return response.status(200).json(utilisateurEquipes);

    }catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}
    

exports.one = async (request: Request, response: Response, next: NextFunction) => {
    const utilisateurEquipes = AppDataSource.getRepository(UtilisateurEquipe)
    const id: any = request.params.id;

    try {
        const oneutilisateurequipe = await utilisateurEquipes.findOne({
            where: { id: id }, relations: ['utilisateur', 'equipe']
        })
        if (!oneutilisateurequipe) {
            return response.status(404).json({ message: " Affectation non trouvé" });
        }

        return response.status(200).json(oneutilisateurequipe);
    } catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}


exports.save = async (request: Request, response: Response, next: NextFunction) => {
    try {

    

    const UtilisateurEquipes = AppDataSource.getRepository(UtilisateurEquipe);
    const UtilisateursRepository = AppDataSource.getRepository(Utilisateur);
    const EquipesRepository = AppDataSource.getRepository(Equipe);

    const { equipesId, utilisateursId } = request.body;

    const utilisateur = await UtilisateursRepository.findOne({ where: { id: utilisateursId } });
    const equipe = await EquipesRepository.findOne({ where: { id: equipesId } });

    if (!utilisateur || !equipe) {
        return response.status(500).json({ message: "L'utilisateur ou l'equipe associé n'existe pas." });
    }

    const newutilisateurequipe = new UtilisateurEquipe();

    newutilisateurequipe.utilisateur = utilisateur;
    newutilisateurequipe.equipe = equipe;
    UtilisateurEquipes.save(newutilisateurequipe);
    return response.status(201).json({message : "Affectation créer avec succès" , newutilisateurequipe})
}catch (error) {
    return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}

}


exports.remove = async (request: Request, response: Response, next: NextFunction) => {
    const UtilisateurEquipes = AppDataSource.getRepository(UtilisateurEquipe);
    const id = parseInt(request.params.id);
    let utilisateurequipe = await UtilisateurEquipes.findOneBy({ id });
    if (!utilisateurequipe) {
        return response.status(500).json({ message: " l'id n'existe pas " });
    }
    UtilisateurEquipes.softRemove(utilisateurequipe);
    return response.status(201).json({ message: " suppression effectué" });
}


exports.update = async (request: Request, response: Response, next: NextFunction) => {
    const UtilisateurEquipes = AppDataSource.getRepository(UtilisateurEquipe)
    const utilisateursRepository = AppDataSource.getRepository(Utilisateur)
    const equipesRepository = AppDataSource.getRepository(Equipe)

    try {
        const id: any = request.params.id;
        const { utilisateursId, equipesId } = request.body;


        const utilisateurequipetrouvee = await UtilisateurEquipes.findOne({ where: { id: id } });
        const utilisateurtrouvee = await utilisateursRepository.findOne({ where: { id: utilisateursId } });
        const equipetrouvee = await equipesRepository.findOne({ where: { id: equipesId } });

        if (utilisateurequipetrouvee && utilisateurtrouvee && equipetrouvee) {

            
            utilisateurequipetrouvee.utilisateur = utilisateurtrouvee;
            utilisateurequipetrouvee.equipe = equipetrouvee;



            const updatedUtilisateurEquipe = await UtilisateurEquipes.save(utilisateurequipetrouvee);

            return response.status(201).json({message:"Affectation modifier avec succès",updatedUtilisateurEquipe});
        }
        else {
            response.status(500).json({ message: "Affectation Non trouvé " });
        }
    } catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}
