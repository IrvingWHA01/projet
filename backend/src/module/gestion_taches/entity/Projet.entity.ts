import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinTable, ManyToMany, OneToMany, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";
import { Tache } from "./Tache.entity";
import { Utilisateur } from "./Utilisateur.entity";
import { Equipe } from "./Equipe.entity";
import { UtilisateurProjet } from "./UtilisateurProjet.entity"
import { EquipeProjet } from "./EquipeProjet.entity";

@Entity()
export class Projet {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    libelle: string;

    @Column()
    description: string;

    @Column()
    datedebut: Date;

    @Column()
    datefin: Date;
    //OneToMany de la relation TacheProjet
    @OneToMany(() =>
        Tache,
        tache => tache.projets)
    taches: Tache[];


    //OneToMany de la relation Projet-Projet
    @OneToMany(() =>
        Projet,
        (projet) => projet.projet,
    )
    projets: Projet[]
    //ManyToOne de la relation Projet-Projet
    @ManyToOne(() =>
        Projet,
        (projet) => projet.projets,
    )

    projet: Projet


    //One To Many de la relation Utilisateur Equipe
    @OneToMany(() =>
        EquipeProjet,
        projetEquipe => projetEquipe.projet)
   projetEquipes: EquipeProjet[];


    //OneToMany de la relation UtilisateurProjet de notre table associative UtilisateurProjet
    @OneToMany(() =>
        UtilisateurProjet,
        utilisateurProjet => utilisateurProjet.projet)
    utilisateurProjets: UtilisateurProjet[];

    @CreateDateColumn()
    created_at: Date

    @UpdateDateColumn()
    updated_at: Date

    @DeleteDateColumn({ nullable: true, default: null })
    delete_at: Date;


}
