import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinTable, ManyToMany, OneToMany, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";
import { Projet } from "./Projet.entity";
import { UtilisateurTache } from "./UtilisateurTache.entity";
import { StatutTache } from "./StatutTache.entity";


@Entity()
export class Tache {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    libelle: string;

    @Column()
    niveau: number;

    @Column()
    description: string;

    @Column({ nullable: true, default: "Pas de status" })
    status: string;

    @Column()
    priorite: string;

    //ManyToOne de la relation ProjetTache
    @ManyToOne(() =>
        Projet,
        projet => projet.taches)
    projets: Projet;
    //OneToMany de la relation Tache-Tache
    @OneToMany(() =>
        Tache,
        (tache) => tache.tache,
    )
    taches: Tache[]
    //ManyToOne de la relation Tache-Tache
    @ManyToOne(() =>
        Tache,
        (tache) => tache.taches,
    )

    tache: Tache

    //OneToMany de la relation UtilisateurTache de notre table associative UtilisateurTache
    @OneToMany(() =>
        UtilisateurTache,
        utilisateurTache => utilisateurTache.tache)
    utilisateurTaches: UtilisateurTache[];
    

    @OneToMany(() =>
        StatutTache,
        statutTache => statutTache.tache)
    statutTaches: StatutTache[];


    @CreateDateColumn()
    created_at: Date

    @UpdateDateColumn()
    updated_at: Date

    @DeleteDateColumn({ nullable: true, default: null })
    delete_at: Date;
}
