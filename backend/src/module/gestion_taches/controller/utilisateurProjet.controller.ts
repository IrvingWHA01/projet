import { NextFunction, Request, Response } from "express"
import { AppDataSource } from "../../../config/data-source"
import { UtilisateurProjet } from "../entity/UtilisateurProjet.entity";
import { Utilisateur } from "../entity/Utilisateur.entity";
import { Projet } from "../entity/Projet.entity";



exports.all = async (request: Request, response: Response, next: NextFunction) => {
    try{

    const utilisateurProjets = await AppDataSource.getRepository(UtilisateurProjet).find({ relations: ['utilisateur', 'projet'] });
    return response.status(200).json(utilisateurProjets);

    }catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}
    

exports.one = async (request: Request, response: Response, next: NextFunction) => {
    const utilisateurProjets = AppDataSource.getRepository(UtilisateurProjet)
    const id: any = request.params.id;

    try {
        const oneutilisateurprojet = await utilisateurProjets.findOne({
            where: { id: id }, relations: ['utilisateur', 'projet']
        })
        if (!oneutilisateurprojet) {
            return response.status(404).json({ message: " Affectation non trouvé" });
        }

        return response.status(200).json(oneutilisateurprojet);
    } catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}


exports.save = async (request: Request, response: Response, next: NextFunction) => {
    try {

    const UtilisateurProjets = AppDataSource.getRepository(UtilisateurProjet);
    const UtilisateursRepository = AppDataSource.getRepository(Utilisateur);
    const ProjetsRepository = AppDataSource.getRepository(Projet);

    const { role, projetsId, utilisateursId } = request.body;

    const utilisateur = await UtilisateursRepository.findOne({ where: { id: utilisateursId } });
    const projet = await ProjetsRepository.findOne({ where: { id: projetsId } });

    if (!utilisateur || !projet) {
        return response.status(500).json({ message: "L'utilisateur ou le projet associé n'existe pas." });
    }

    const newutilisateurprojet = new UtilisateurProjet();

    newutilisateurprojet.utilisateur = utilisateur;
    newutilisateurprojet.projet = projet;
    newutilisateurprojet.role= role;
    UtilisateurProjets.save(newutilisateurprojet);
    
    return response.status(201).json({message : "Affectation créer avec succès" , newutilisateurprojet})
}catch (error) {
    return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}

}


exports.remove = async (request: Request, response: Response, next: NextFunction) => {
    const UtilisateurProjets = AppDataSource.getRepository(UtilisateurProjet);
    const id = parseInt(request.params.id);
    let utilisateurprojet = await UtilisateurProjets.findOneBy({ id });
    if (!utilisateurprojet) {
        return response.status(500).json({ message: " l'id n'existe pas " });
    }
    UtilisateurProjets.softRemove(utilisateurprojet);
    return response.status(201).json({ message: " suppression effectué" });
}


exports.update = async (request: Request, response: Response, next: NextFunction) => {
    const UtilisateurProjets = AppDataSource.getRepository(UtilisateurProjet)
    const utilisateursRepository = AppDataSource.getRepository(Utilisateur)
    const projetsRepository = AppDataSource.getRepository(Projet)

    try {
        const id: any = request.params.id;
        const { utilisateursId, projetsId ,role} = request.body;


        const utilisateurprojettrouvee = await UtilisateurProjets.findOne({ where: { id: id } });
        const utilisateurtrouvee = await utilisateursRepository.findOne({ where: { id: utilisateursId } });
        const projettrouvee = await projetsRepository.findOne({ where: { id: projetsId } });

        if (utilisateurprojettrouvee && utilisateurtrouvee && projettrouvee) {

            utilisateurprojettrouvee.utilisateur = utilisateurtrouvee;
            utilisateurprojettrouvee.role = role;
            utilisateurprojettrouvee.projet = projettrouvee;



            const updatedUtilisateurProjet = await UtilisateurProjets.save(utilisateurprojettrouvee);

            return response.status(201).json({message:"Affectation modifier avec succès",updatedUtilisateurProjet});
        }
        else {
            response.status(500).json({ message: "Affectation Non trouvé " });
        }
    } catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}
