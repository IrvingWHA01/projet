
import { NextFunction, Request, Response } from "express"
import { AppDataSource } from "../../../config/data-source"
import { UtilisateurTache } from "../entity/UtilisateurTache.entity";
import { Utilisateur } from "../entity/Utilisateur.entity";
import { Tache } from "../entity/Tache.entity";



exports.all = async (request: Request, response: Response, next: NextFunction) => {
    try{

    const utilisateurTaches = await AppDataSource.getRepository(UtilisateurTache).find({ relations: ['utilisateur', 'tache'] });
    return response.status(200).json(utilisateurTaches);

    }catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}
    

exports.one = async (request: Request, response: Response, next: NextFunction) => {
    const utilisateurTaches = AppDataSource.getRepository(UtilisateurTache)
    const id: any = request.params.id;

    try {
        const oneutilisateurtache = await utilisateurTaches.findOne({
            where: { id: id }, relations: ['utilisateur', 'tache']
        })
        if (!oneutilisateurtache) {
            return response.status(404).json({ message: " Affectation non trouvé" });
        }

        return response.status(200).json(oneutilisateurtache);
    } catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}


exports.save = async (request: Request, response: Response, next: NextFunction) => {
    try {

    const UtilisateurTaches = AppDataSource.getRepository(UtilisateurTache);
    const UtilisateursRepository = AppDataSource.getRepository(Utilisateur);
    const TachesRepository = AppDataSource.getRepository(Tache);

    const { tachesId, utilisateursId, datedebut, datefin } = request.body;

    const utilisateur = await UtilisateursRepository.findOne({ where: { id: utilisateursId } });
    const tache = await TachesRepository.findOne({ where: { id: tachesId } });

    if (!utilisateur || !tache) {
        return response.status(500).json({ message: "L'utilisateur ou la tache associé n'existe pas." });
    }

    const newutilisateurtache = new UtilisateurTache();

    newutilisateurtache.datedebut = datedebut;
    newutilisateurtache.datefin = datefin;
    newutilisateurtache.utilisateur = utilisateur;
    newutilisateurtache.tache = tache;
    UtilisateurTaches.save(newutilisateurtache);
    
    return response.status(201).json({message : "Affectation créer avec succès" , newutilisateurtache})
}catch (error) {
    return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}

}


exports.remove = async (request: Request, response: Response, next: NextFunction) => {
    const UtilisateurTaches = AppDataSource.getRepository(UtilisateurTache);
    const id = parseInt(request.params.id);
    let utilisateurtache = await UtilisateurTaches.findOneBy({ id });
    if (!utilisateurtache) {
        return response.status(500).json({ message: " l'id n'existe pas " });
    }
    UtilisateurTaches.softRemove(utilisateurtache);
    return response.status(201).json({ message: " suppression effectué" });
}


exports.update = async (request: Request, response: Response, next: NextFunction) => {
    const UtilisateurTaches = AppDataSource.getRepository(UtilisateurTache)
    const utilisateursRepository = AppDataSource.getRepository(Utilisateur)
    const tachesRepository = AppDataSource.getRepository(Tache)

    try {
        const id: any = request.params.id;
        const { utilisateursId, tachesId, datedebut, datefin } = request.body;


        const utilisateurtachetrouvee = await UtilisateurTaches.findOne({ where: { id: id } });
        const utilisateurtrouvee = await utilisateursRepository.findOne({ where: { id: utilisateursId } });
        const tachetrouvee = await tachesRepository.findOne({ where: { id: tachesId } });

        if (utilisateurtachetrouvee && utilisateurtrouvee && tachetrouvee) {

            utilisateurtachetrouvee.datedebut = datedebut;
            utilisateurtachetrouvee.datefin = datefin;
            utilisateurtachetrouvee.utilisateur = utilisateurtrouvee;
            utilisateurtachetrouvee.tache = tachetrouvee;



            const updatedUtilisateurTache = await UtilisateurTaches.save(utilisateurtachetrouvee);

            return response.status(201).json({message:"Affectation modifier avec succès",updatedUtilisateurTache});
        }
        else {
            response.status(500).json({ message: "Affectation Non trouvé " });
        }
    } catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}
