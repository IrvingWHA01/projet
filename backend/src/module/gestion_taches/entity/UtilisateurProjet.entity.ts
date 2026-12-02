import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";
import { Utilisateur } from "./Utilisateur.entity";
import { Projet } from "./Projet.entity";

@Entity()
export class UtilisateurProjet {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ nullable: true })
    role: string;



    @ManyToOne(() =>
        Utilisateur,
        utilisateur => utilisateur.utilisateurProjets)
    utilisateur: Utilisateur;

    @ManyToOne(() =>
        Projet,
        projet => projet.utilisateurProjets)
    projet: Projet;

    @CreateDateColumn()
    created_at: Date

    @UpdateDateColumn()
    updated_at: Date

    @DeleteDateColumn({ nullable: true, default: null })
    delete_at: Date;
}
