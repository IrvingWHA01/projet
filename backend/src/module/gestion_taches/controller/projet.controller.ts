
import { NextFunction, Request, Response } from "express"
import { AppDataSource } from "../../../config/data-source"
import { Projet } from "../entity/Projet.entity"
import { EquipeProjet } from "../entity/EquipeProjet.entity";



exports.all = async (request: Request, response: Response, next: NextFunction) => {
    const projets = await AppDataSource.getRepository(Projet).find({ relations: ['projet'] });
    return response.status(200).json(projets)
}




exports.one = async (request: Request, response: Response, next: NextFunction) => {
    const tachesRepository = AppDataSource.getRepository(Projet);
    const id = parseInt(request.params.id)
    const projet = await tachesRepository.findOne({
        where: { id: id }, relations: ['projet']
    })
    if (!projet) {
        return response.status(500).json({ message: "Projet non trouvé" });

    }
    return response.status(201).json(projet)
}


exports.save = async (request: Request, response: Response, next: NextFunction) => {
    const projetsRepository = AppDataSource.getRepository(Projet);
    const { libelle, description, datedebut, datefin, projetId } = request.body;

    // Vérifiez si les champs requis sont fournis
    if (!libelle || !description || !datedebut || !datefin) {
        return response.status(400).json({ message: "Tous les champs sont requis." });
    }

    let projet: Projet | undefined;
    if (projetId) {
        projet = await projetsRepository.findOne({ where: { id: projetId } }); // Correction ici
        if (!projet) {
            return response.status(400).json({ message: "L'ID du projet spécifié n'existe pas." });
        }
    }

    // Création de la nouvelle tâche
    const newProjet = new Projet();
    newProjet.libelle = libelle;
    newProjet.description = description;
    newProjet.datedebut = datedebut;
    newProjet.datefin = datefin;

    if (projet) {
        newProjet.projet = projet; // Associe la tâche parent, si fournie
    }

    await projetsRepository.save(newProjet);
    return response.status(201).json(newProjet);
}









exports.remove = async (request: Request, response: Response, next: NextFunction) => {
    const projetsRepository = AppDataSource.getRepository(Projet);
    const id = parseInt(request.params.id);
    let projetdelete = await projetsRepository.findOneBy({ id });
    if (!projetdelete) {
        return response.status(404).json({ message: "Ce Projet n'existe pas" });
    }
    await projetsRepository.softRemove(projetdelete);
    return response.status(201).json({ message: "Projet Supprimer avec succès" });
}





exports.update = async (request: Request, response: Response, next: NextFunction) => {
    const projetsRepository = AppDataSource.getRepository(Projet);

    try {
        const id: number = parseInt(request.params.id); 
        const { libelle, description, datedebut, datefin, projetId } = request.body;

        // Vérifier si la tâche à mettre à jour existe
        const projetExistant = await projetsRepository.findOne({ where: { id } });
        if (!projetExistant) {
            return response.status(404).json({ message: "Le projet spécifié n'existe pas." });
        }

        let projetParent: Projet | undefined; // Correction du nom de la variable
        if (projetId) { // Utilisation de projetId au lieu de projetsId
            projetParent = await projetsRepository.findOne({ where: { id: projetId } }); // Correction ici
            if (!projetParent) {
                return response.status(400).json({ message: "Le projet parent spécifié n'existe pas." });
            }
        }

        // Mise à jour des champs de la tâche
        projetExistant.libelle = libelle;
        projetExistant.description = description;
        projetExistant.datedebut = datedebut;
        projetExistant.datefin = datefin; // Correction ici

        if (projetParent) {
            projetExistant.projet = projetParent; 
        }

        const updatedProjet = await projetsRepository.save(projetExistant);
        return response.status(200).json(updatedProjet);
    } catch (error) {
        next(error);
    }
}



export const getProjetDetails = async (request: Request, response: Response, next: NextFunction) => {
    const projetRepository = AppDataSource.getRepository(Projet);
    const id: number = parseInt(request.params.id);
    console.log("id du projet",id)
    try {
        const projet = await projetRepository.findOne({
            where: { id },
            relations: [
                'projetEquipes',            // Relation Projet -> EquipeProjet
                'projetEquipes.equipe',      // Relation EquipeProjet -> Equipe
                'projetEquipes.equipe.utilisateurEquipes', // Relation Equipe -> UtilisateurEquipe
                'projetEquipes.equipe.utilisateurEquipes.utilisateur', // Relation UtilisateurEquipe -> Utilisateur
                'taches',                   // Relation Projet -> Tache
                'taches.utilisateurTaches', // Relation Tache -> UtilisateurTache
                'taches.utilisateurTaches.utilisateur' // Relation UtilisateurTache -> Utilisateur
            ]
        });

        if (!projet) {
            return response.status(404).json({ message: "Projet non trouvé" });
        }

        const projetDetails = {
            id: projet.id,
            libelle: projet.libelle,
            description: projet.description,
            datedebut: projet.datedebut,
            datefin: projet.datefin,
            equipes: projet.projetEquipes.map(pe => ({
                nom: pe.equipe.nom,
                utilisateurs: pe.equipe.utilisateurEquipes.map(ue => ({
                    nom: ue.utilisateur.nom,
                    prenom: ue.utilisateur.prenom
                }))
            })),
            taches: projet.taches.map(tache => ({
                libelle: tache.libelle,
                status: tache.status,
                utilisateurs: tache.utilisateurTaches.map(ut => ({
                    nom: ut.utilisateur.nom,
                    prenom: ut.utilisateur.prenom
                }))
            }))
        };

        return response.status(200).json(projetDetails);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ message: "Erreur lors de la récupération des détails du projet" });
    }
};
