import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";
import { Societe } from "./Societe.entity";
import { Utilisateur } from "./Utilisateur.entity";

@Entity()
export class Departement {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    libelle: string;

    //OneToMany de la relation Departement-Utilisateur
    @OneToMany(() =>
        Utilisateur,
        utilisateur => utilisateur.departements)
    utilisateurs: Utilisateur[];

    //ManyToOne de la relation DepartementSociete
    @ManyToOne(() =>
        Societe,
        societe => societe.departements)
    societes: Societe;

    @CreateDateColumn()
    created_at: Date

    @UpdateDateColumn()
    updated_at: Date

    @DeleteDateColumn({ nullable: true, default: null })
    delete_at: Date;
}
