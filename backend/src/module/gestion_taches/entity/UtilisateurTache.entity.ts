import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";
import { Utilisateur } from "./Utilisateur.entity";
import { Tache } from "./Tache.entity";

@Entity()
export class UtilisateurTache {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ nullable: true })
    datedebut: Date;


    @Column({ nullable: true })
    datefin: Date;


    @ManyToOne(() =>
        Utilisateur,
        utilisateur => utilisateur.utilisateurTaches)
    utilisateur: Utilisateur;

    @ManyToOne(() =>
        Tache,
        tache => tache.utilisateurTaches)
    tache: Tache;

    @CreateDateColumn()
    created_at: Date

    @UpdateDateColumn()
    updated_at: Date

    @DeleteDateColumn({ nullable: true, default: null })
    delete_at: Date;
}
