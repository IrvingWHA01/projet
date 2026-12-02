
import { NextFunction, Request, Response } from "express"
import { AppDataSource } from "../../../config/data-source"
import { Tache } from "../entity/Tache.entity";
import { Projet } from "../entity/Projet.entity";





exports.all = async (request: Request, response: Response, next: NextFunction) => {
    const taches = await AppDataSource.getRepository(Tache).find({ relations: ['tache','projets'] });
    return response.status(200).json(taches)
}

exports.one = async (request: Request, response: Response, next: NextFunction) => {
    const tachesRepository = AppDataSource.getRepository(Tache);
    const id = parseInt(request.params.id)
    const tache = await tachesRepository.findOne({
        where: { id: id }, relations: ['tache','projets']
    })
    if (!tache) {
        return response.status(500).json({ message: "Tâche non trouvé" });

    }
    return response.status(201).json(tache)
}

/*exports.save = async (request: Request, response: Response, next: NextFunction) => {
    const tachesRepository = AppDataSource.getRepository(Tache);
    const projetsRepository = AppDataSource.getRepository(Projet); 

    const { libelle, description, tachesId, } = request.body;

   

    let tache: Tache | undefined;
    if (tachesId) {
        tache = await tachesRepository.findOne({ where: { id: tachesId } });
        if (!tache) {
            return response.status(400).json({ message: "L'ID de la tâche spécifiée n'existe pas." });
        }
    }

    const newtache = new Tache();
    newtache.libelle = libelle;
    newtache.description = description;

    if (tache) {
        newtache.tache = tache; 
    }

    await tachesRepository.save(newtache);
    return response.status(201).json(newtache);
};*/

exports.save = async (request: Request, response: Response, next: NextFunction) => {
    const tachesRepository = AppDataSource.getRepository(Tache);
    const projetsRepository = AppDataSource.getRepository(Projet); 

    const { libelle, status, description, priorite, tachesId, projetsId } = request.body;

    // Vérification de la présence du champ projetsId
    if (!projetsId) {
        return response.status(400).json({ message: "Le champ projetsId est requis." });
    }

    // Récupération du projet lié à projetsId
    const projet = await projetsRepository.findOne({ where: { id: projetsId } });
    if (!projet) {
        return response.status(400).json({ message: "L'ID du projet spécifié n'existe pas." });
    }

    let tache: Tache | undefined;
    if (tachesId) {
        tache = await tachesRepository.findOne({ where: { id: tachesId } });
        if (!tache) {
            return response.status(400).json({ message: "L'ID de la tâche spécifiée n'existe pas." });
        }
    }

    // Création de la nouvelle tâche
    const newTache = new Tache();
    newTache.libelle = libelle;
    newTache.description = description;
    newTache.priorite = priorite;
    newTache.status = status; 
    newTache.projets = projet; // Associe le projet à la tâche

    if (tache) {
        newTache.tache = tache; // Associe la tâche parent, si fournie
    }

    await tachesRepository.save(newTache);
    return response.status(201).json(newTache);
};





exports.remove = async (request: Request, response: Response, next: NextFunction) => {
    const tachesRepository = AppDataSource.getRepository(Tache);
    const id = parseInt(request.params.id)
    let tacheToRemove = await tachesRepository.findOneBy({ id })
    if (!tacheToRemove) {
        return response.status(500).json({ message: "Tache non trouvé" });
    }
    await tachesRepository.softRemove(tacheToRemove)
    return response.status(201).json({ message: "Tacheeeee supprimé" });
}

/*
exports.update = async (request: Request, response: Response, next: NextFunction) => {
    const tachesRepository = AppDataSource.getRepository(Tache);
    const projetsRepository = AppDataSource.getRepository(Projet); 
    try {
        const id: number = parseInt(request.params.id); 
        const { libelle, description, tachesId } = request.body;

        // Vérifier si la tâche à mettre à jour existe
        const tacheExistante = await tachesRepository.findOne({ where: { id } });
        if (!tacheExistante) {
            return response.status(404).json({ message: "La tâche spécifiée n'existe pas." });
        }

        // Si tacheId est fourni, vérifier que la tâche parent existe
        let tacheParente: Tache | undefined;
        if (tachesId) {
            tacheParente = await tachesRepository.findOne({ where: { id: tachesId } });
            if (!tacheParente) {
                return response.status(400).json({ message: "La tâche parent spécifiée n'existe pas." });
            }
        }

        // Mise à jour des champs de la tâche
        tacheExistante.libelle = libelle;
        tacheExistante.description = description;
        if (tacheParente) {
            tacheExistante.tache = tacheParente; 
        }

       
        const updatedTache = await tachesRepository.save(tacheExistante);
        return response.status(200).json(updatedTache);
    } catch (error) {
        next(error);
    }
};*/
exports.update = async (request: Request, response: Response, next: NextFunction) => {
    const tachesRepository = AppDataSource.getRepository(Tache);
    const projetsRepository = AppDataSource.getRepository(Projet); 

    try {
        const id: number = parseInt(request.params.id); 
        const { libelle, description, status,  tachesId, projetsId } = request.body;

        // Vérifier si la tâche à mettre à jour existe
        const tacheExistante = await tachesRepository.findOne({ where: { id } });
        if (!tacheExistante) {
            return response.status(404).json({ message: "La tâche spécifiée n'existe pas." });
        }

        // Si tacheId est fourni, vérifier que la tâche parent existe
        let tacheParente: Tache | undefined;
        if (tachesId) {
            tacheParente = await tachesRepository.findOne({ where: { id: tachesId } });
            if (!tacheParente) {
                return response.status(400).json({ message: "La tâche parent spécifiée n'existe pas." });
            }
        }

        // Vérifier si projetsId est fourni et valider son existence
        if (!projetsId) {
            return response.status(400).json({ message: "Le champ projetsId est requis." });
        }

        const projet = await projetsRepository.findOne({ where: { id: projetsId } });
        if (!projet) {
            return response.status(400).json({ message: "Le projet spécifié n'existe pas." });
        }

        // Mise à jour des champs de la tâche
        tacheExistante.libelle = libelle;
        tacheExistante.libelle = libelle;
        tacheExistante.status = status;
        tacheExistante.description = description;
        tacheExistante.projets = projet; // Mise à jour du projet lié

        if (tacheParente) {
            tacheExistante.tache = tacheParente; // Mise à jour de la tâche parente, si fournie
        }

        const updatedTache = await tachesRepository.save(tacheExistante);
        return response.status(200).json(updatedTache);
    } catch (error) {
        next(error);
    }
};



//Fonction pour mettre à jour l'attribu status et l'attribu motif
exports.updatestatus = async (request: Request, response: Response, next: NextFunction) => {
    const tachesRepository = AppDataSource.getRepository(Tache);
    const projetsRepository = AppDataSource.getRepository(Projet);


    try {
            const id: any = request.params.id;
            console.log("ID de la dépense à mettre à jour :", id);
            const { tachesId, projetsId, priorite, status } = request.body;

            //on doit vérifier d'abord que l'id de la tache dont on veut modifier le status et ou le motif existe d'abord
            const tache = await tachesRepository.findOne({ where: { id: id } });
            //on verifie ensuite , si on a projetsId , si l'id fourni existe dans la base de donnée
            const projet = await projetsRepository.findOne({ where: { id: projetsId } });
            //on verifie ensuite , si on a tachesId , si l'id fourni existe dans la base de donnée
            const tachemere = await tachesRepository.findOne({ where: { id: tachesId } });

            //si on a pas tache
            if (!tache) {
                    return response.status(404).json({ message: "Tâche non trouvée" });

            }
            //sinon si on a tache , modifie
            tache.status = status;
            tache.priorite = priorite

            //si on a tachemere ,modifie
            if (tachemere ) {
                    tache.tache = tachemere;

            } else {
                //si on a pas donne lui la valeur null
                    tache.tache = null;

            }
            //projet es un champ requis donc on l'aura forcement donc on le modifie si autre valeur
            //tache.projets = projet
            const updatedTache = await tachesRepository.save(tache);
            return response.status(200).json(updatedTache);

    } catch (error) {
            return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
    }
}




//cette fonction prend en argument le status actuel et le nouveau status, va renvoyer un booleean
/*function isValidTransition(currentStatus: string, newStatus: string): boolean {
    //Record es un type utilitaire en typescript qui permet de créer un objets avec des clé et valeurs d'un type spécifique
    //Cet objet associe certains statuts actuels à des listes de statuts auxquels il est impossible de les faire passer
    const invalidTransitions: Record<string, string[]> = {
        'Terminer': ['A faire'], 
    };

    const invalidStatuses = invalidTransitions[currentStatus];
    if (invalidStatuses && invalidStatuses.includes(newStatus)) {
        return false; 
    }

    if (currentStatus === newStatus) {
        return false;
    }

    return true;
}*/



/*exports.updatestatus = async (request: Request, response: Response, next: NextFunction) => {
    const tachesRepository = AppDataSource.getRepository(Tache);
    const projetsRepository = AppDataSource.getRepository(Projet);

    try {
        const id: any = request.params.id;
        const { tachesId, projetsId, motif, status } = request.body;

        // Vérifie si la tâche à mettre à jour existe
        const tache = await tachesRepository.findOne({ where: { id: id } });

        // Vérifie si le projet associé existe si projetsId est fourni
        const projet = projetsId ? await projetsRepository.findOne({ where: { id: projetsId } }) : null;

        // Vérifie si la tâche mère existe si tachesId est fourni
        const tachemere = tachesId ? await tachesRepository.findOne({ where: { id: tachesId } }) : null;

        if (!tache) {
            return response.status(404).json({ message: "Tâche non trouvée" });
        }

        console.log("Statut actuel :", tache.status);
        console.log("Nouveau statut :", status);

       // Ajoute les logs pour la fonction isValidTransition
       console.log("Vérification de la validité de la transition...");
       const isValid = isValidTransition(tache.status, status);
       console.log("Résultat de la vérification de la transition :", isValid);

       if (!isValid) {
           return response.status(400).json({ message: "Transition de statut non valide" });
       }

        tache.status = status;
        tache.motif = motif || tache.motif;
        tache.tache = tachemere || null;
        tache.projets = projet;

        const updatedTache = await tachesRepository.save(tache);
        return response.status(200).json(updatedTache);

    } catch (error) {
        return response.status(500).json({ message: "Une erreur s'est produite.", error: error.message });
    }
}
*/