import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";
import { Utilisateur } from "./Utilisateur.entity";
import { Equipe } from "./Equipe.entity";

@Entity()
export class UtilisateurEquipe {
    @PrimaryGeneratedColumn()
    id: number;


    @ManyToOne(() =>
        Utilisateur,
        utilisateur => utilisateur.utilisateurEquipes)
    utilisateur: Utilisateur;

    @ManyToOne(() =>
        Equipe,
        equipe => equipe.utilisateurEquipes)
    equipe: Equipe;

    @CreateDateColumn()
    created_at: Date

    @UpdateDateColumn()
    updated_at: Date

    @DeleteDateColumn({ nullable: true, default: null })
    delete_at: Date;
}
