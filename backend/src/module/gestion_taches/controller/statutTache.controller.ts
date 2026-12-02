
import { NextFunction, Request, Response } from "express"
import { AppDataSource } from "../../../config/data-source"
import { StatutTache } from "../entity/StatutTache.entity";
import { Statut } from "../entity/Statut.entity";
import { Tache } from "../entity/Tache.entity";


exports.all = async (request: Request, response: Response, next: NextFunction) => {
    try{

    const statutTaches = await AppDataSource.getRepository(StatutTache).find({ relations: ['statut', 'tache'] });
    return response.status(200).json(statutTaches);

    }catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}
    

exports.one = async (request: Request, response: Response, next: NextFunction) => {
    const statutTaches = AppDataSource.getRepository(StatutTache)
    const id: any = request.params.id;

    try {
        const onestatuttache = await statutTaches.findOne({
            where: { id: id }, relations: ['statut', 'tache']
        })
        if (!onestatuttache) {
            return response.status(404).json({ message: " Affectation non trouvé" });
        }

        return response.status(200).json(onestatuttache);
    } catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}


exports.save = async (request: Request, response: Response, next: NextFunction) => {
    try {

    const StatutTaches = AppDataSource.getRepository(StatutTache);
    const StatutsRepository = AppDataSource.getRepository(Statut);
    const TachesRepository = AppDataSource.getRepository(Tache);

    const { tachesId, statutsId, dateemission, commentaire } = request.body;

    const statut = await StatutsRepository.findOne({ where: { id: statutsId } });
    const tache = await TachesRepository.findOne({ where: { id: tachesId } });

    if (!statut || !tache) {
        return response.status(500).json({ message: "Statut ou la tache associé n'existe pas." });
    }

    const newstatuttache = new StatutTache();

    newstatuttache.dateemission = dateemission;
    newstatuttache.commentaire = commentaire;
    newstatuttache.statut = statut;
    newstatuttache.tache = tache;
    StatutTaches.save(newstatuttache);
    
    return response.status(201).json({message : "Affectation créer avec succès" , newstatuttache})
}catch (error) {
    return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}

}


exports.remove = async (request: Request, response: Response, next: NextFunction) => {
    const StatutTaches = AppDataSource.getRepository(StatutTache);
    const id = parseInt(request.params.id);
    let statuttache = await StatutTaches.findOneBy({ id });
    if (!statuttache) {
        return response.status(500).json({ message: " l'id n'existe pas " });
    }
    StatutTaches.softRemove(statuttache);
    return response.status(201).json({ message: " suppression effectué" });
}


exports.update = async (request: Request, response: Response, next: NextFunction) => {
    const StatutTaches = AppDataSource.getRepository(StatutTache)
    const statutsRepository = AppDataSource.getRepository(Statut)
    const tachesRepository = AppDataSource.getRepository(Tache)

    try {
        const id: any = request.params.id;
        const { statutsId, tachesId, dateemission, commentaire } = request.body;


        const statuttachetrouvee = await StatutTaches.findOne({ where: { id: id } });
        const statuttrouvee = await statutsRepository.findOne({ where: { id: statutsId } });
        const tachetrouvee = await tachesRepository.findOne({ where: { id: tachesId } });

        if (statuttachetrouvee && statuttrouvee && tachetrouvee) {

            statuttachetrouvee.dateemission = dateemission;
            statuttachetrouvee.commentaire = commentaire;
            statuttachetrouvee.statut = statuttrouvee;
            statuttachetrouvee.tache = tachetrouvee;



            const updatedStatutTache = await StatutTaches.save(statuttachetrouvee);

            return response.status(201).json({message:"Affectation modifier avec succès",updatedStatutTache});
        }
        else {
            response.status(500).json({ message: "Affectation Non trouvé " });
        }
    } catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
}
}
