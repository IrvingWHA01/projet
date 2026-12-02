
import { NextFunction, Request, Response } from "express"
import { AppDataSource } from "../../../config/data-source"
import { Utilisateur } from "../entity/Utilisateur.entity";
import { Departement } from "../entity/Departement.entity";
import * as jwt from 'jsonwebtoken';
import { Role } from "../entity/Role.entity";


exports.all = async (request: Request, response: Response, next: NextFunction) => {
    const utilisateurs = await AppDataSource.getRepository(Utilisateur).find({ relations: ['departements'] });
    return response.status(200).json(utilisateurs);
}

exports.one = async (request: Request, response: Response, next: NextFunction) => {
    const utilisateursRepository = AppDataSource.getRepository(Utilisateur);
    const id: any = request.params.id;
    try {
        const oneutilisateur = await utilisateursRepository.findOne({ where: { id: id }, relations: ['departements'] });
        if (!oneutilisateur) {
            return response.status(404).json({ message: "Utilisateur non trouvé" });
        }
        return response.status(200).json(oneutilisateur);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ message: "Erreur lors de la récupération d'un Utilisateur'" });
    }
}
/*
A ne pas supprimer pour le moment
exports.save = async (request: Request, response: Response, next: NextFunction) => {
    const utilisateursRepository = AppDataSource.getRepository(Utilisateur);
    const departementsRepository = AppDataSource.getRepository(Departement)
    const { nom, prenom, email, password, departementsId } = request.body;
    try {
        const departement = await departementsRepository.findOne({ where: { id: departementsId } });
        if (departement) {
            const newUtilisateur = new Utilisateur();
            newUtilisateur.nom = nom;
            newUtilisateur.prenom = prenom;
            newUtilisateur.email = email;
            newUtilisateur.password = password;
            newUtilisateur.departements = departement;
            await utilisateursRepository.save(newUtilisateur);
            return response.status(201).json(newUtilisateur);
        }
        return response.status(500).json({ message: "Departement  non trouver" });


    } catch (error) {
        return response.status(500).json({ message: 'Une erreur s\'est produite.', error: error.message });
    }
};
*/


exports.save = async (request: Request, response: Response, next: NextFunction) => {
    const utilisateursRepository = AppDataSource.getRepository(Utilisateur);
    const departementsRepository = AppDataSource.getRepository(Departement);
    const rolesRepository = AppDataSource.getRepository(Role); // Ajout du repository pour Role

    const { nom, prenom, email, password, departementsId } = request.body;

    try {
        // Récupérer le département
        const departement = await departementsRepository.findOne({ where: { id: departementsId } });
        
        if (!departement) {
            return response.status(500).json({ message: "Département non trouvé" });
        }

        // Récupérer le rôle "Utilisateur" depuis la base de données
        const roleUtilisateur = await rolesRepository.findOne({ where: { libelle: 'Utilisateur' } });

        if (!roleUtilisateur) {
            return response.status(500).json({
                message: "Le rôle Utilisateur n'existe pas"
            });
        }

        // Créer un nouvel utilisateur
        const newUtilisateur = new Utilisateur();
        newUtilisateur.nom = nom;
        newUtilisateur.prenom = prenom;
        newUtilisateur.email = email;
        newUtilisateur.password = password;
        newUtilisateur.departements = departement;

        // Associer le rôle "Utilisateur" à l'utilisateur
        newUtilisateur.roles = [roleUtilisateur]; // Relation ManyToMany avec les rôles

        // Enregistrer le nouvel utilisateur
        await utilisateursRepository.save(newUtilisateur);

        return response.status(201).json(newUtilisateur);

    } catch (error) {
        return response.status(500).json({
            message: 'Une erreur s\'est produite.',
            error: error.message
        });
    }
};

exports.remove = async (request: Request, response: Response, next: NextFunction) => {
    const utilisateursRepository = AppDataSource.getRepository(Utilisateur);
    const id = parseInt(request.params.id);
    let utilisateurdelete = await utilisateursRepository.findOneBy({ id });
    if (!utilisateurdelete) {
        return response.status(404).json({ message: "Ce utilisateur n'existe pas" });
    }
    await utilisateursRepository.softRemove(utilisateurdelete);
    return response.status(201).json({ message: "Utilisateur Supprimer avec succès" });
}


exports.update = async (request: Request, response: Response, next: NextFunction) => {
    const utilisateursRepository = AppDataSource.getRepository(Utilisateur);
    const departementsRepository = AppDataSource.getRepository(Departement)
    try {
        const id: any = request.params.id;
        const { nom, prenom, email, password, departementsId } = request.body;
        const utilisateur = await utilisateursRepository.findOne({ where: { id: id } });
        const departement = await departementsRepository.findOne({ where: { id: departementsId } })
        if (departement && utilisateur) {
            utilisateur.nom = nom;
            utilisateur.prenom = prenom;
            utilisateur.email = email;
            utilisateur.password = password;
            utilisateur.departements = departement;
            const updatedUtilisateur = await utilisateursRepository.save(utilisateur);
            return response.status(201).json(updatedUtilisateur);
        }
        else {
            response.status(500).json({ message: "Departement non trouvé ou Utilisateur non trouvé" });
        }
    } catch (error) {
        next(error);
    }

}

/*
******************A NE PAS SUPPRIMER POUR LE MOMENT*********************
exports.connexion = async (request: Request, response: Response, next: NextFunction) => {
    const utilisateursRepository = AppDataSource.getRepository(Utilisateur);
    const { email, password } = request.body;

    // Vérifier si l'email existe et récupérer les rôles associés
    const utilisateur = await utilisateursRepository.findOne({
        where: { email: email },
        relations: ['roles'] // Lui il affiche déjà tous les roles associés à un utilisateur
    });

    if (!utilisateur) {
        // Si l'email n'est pas trouvé
        return response.status(400).json({
            UtilisateurTrouver: null,
            SonToken: null,
            Message: "L'email est incorrect"
        });
    }

    // Vérifier si le mot de passe est correct
    if (utilisateur.password !== password) {
        return response.status(400).json({
            UtilisateurTrouver: null,
            SonToken: null,
            Message: "Le mot de passe est incorrect"
        });
    }

    // Si l'utilisateur est trouvé et que le mot de passe est correct, générer un token
    //sign de jwt est uilisé pour générer un token et signé un jwt
    //en 1er arg les infos qu'on veut intégré dans notre jeton (ici juste l'id)
    //en 2nd la clé secrete(chaine de caractère use pour signer notre jeton(confidentiel))
    const token = jwt.sign({ userId: utilisateur.id }, 'youttbr', { expiresIn: '10s' });

    let obj = {
        UtilisateurTrouver: utilisateur,
        SonToken: token,
        Message: "********Connexion réussie***********"
    };

    return response.status(201).json(obj);
}*/

exports.connexion = async (request: Request, response: Response, next: NextFunction) => {
    const utilisateursRepository = AppDataSource.getRepository(Utilisateur);
    const { email, password } = request.body;

    // Vérifier si l'email existe et récupérer les rôles associés
    const utilisateur = await utilisateursRepository.findOne({
        where: { email: email },
        relations: ['roles'] // Inclure les rôles associés à l'utilisateur
    });

    if (!utilisateur) {
        // Si l'email n'est pas trouvé
        return response.status(400).json({
            UtilisateurTrouver: null,
            SonToken: null,
            SonRole: null,
            Message: "L'email est incorrect"
        });
    }

    // Vérifier si le mot de passe est correct
    if (utilisateur.password !== password) {
        return response.status(400).json({
            UtilisateurTrouver: null,
            SonToken: null,
            SonRole: null,
            Message: "Le mot de passe est incorrect"
        });
    }

    // Si l'utilisateur est trouvé et que le mot de passe est correct, générer un token
    const token = jwt.sign({ userId: utilisateur.id }, 'youttbr', { expiresIn: '1h' });

    // Créer un tableau des rôles de l'utilisateur
    const roles = utilisateur.roles.map(role => role.libelle); // Ajustez selon la structure de votre entité Role

    let obj = {
        UtilisateurTrouver: utilisateur,
        SonToken: token,
        SonRole: roles, // Inclure les rôles dans la réponse
        Message: "********Connexion réussie***********"
    };

    return response.status(201).json(obj);
};







exports.inscription = async (request: Request, response: Response) => {
    const utilisateursRepository = AppDataSource.getRepository(Utilisateur);
    const rolesRepository = AppDataSource.getRepository(Role); // Ajout de repository pour Role

    const { nom, prenom, email, password } = request.body;

    // Vérifier si l'utilisateur existe déjà
    const rechercheutilisateur = await utilisateursRepository.findOne({ where: { email: email } });

    if (rechercheutilisateur) {
        let r = {
            message: "Le compte existe déjà",
            state: false
        };
        return response.status(400).json(r);
    }

    // Récupérer le rôle UtilisateurSimple
    const roleUtilisateurSimple = await rolesRepository.findOne({ where: { libelle: 'Utilisateur' } });

    if (!roleUtilisateurSimple) {
        return response.status(500).json({
            message: "Le rôle UtilisateurSimple n'existe pas"
        });
    }

    // Créer un nouvel utilisateur et lui associer le rôle par défaut
    const user = new Utilisateur();
    user.nom = nom;
    user.prenom = prenom;
    user.email = email;
    user.password = password;

    //propriété de l'entité Utilisateur, qui est une relation de type ManyToMany entre les entités Utilisateur et Role
    //un utilisateur peut avoir plusieurs rôles, et chaque rôle peut être attribué à plusieurs utilisateurs.
    //on affecte un tableau à notre propriété , un tableau qui va contenir roleUtilisateurSimple
    user.roles = [roleUtilisateurSimple];

    //en faisant celà sa enregistre dans la table associative et utilisateur automatiquement
    await utilisateursRepository.save(user);

    // Générer un token JWT
    const token = jwt.sign({ userId: user.id }, 'youttbr', { expiresIn: '1h' });

    return response.status(201).json({
        user: user,
        token: token,
        message: "Compte créé avec succès"
    });
}
