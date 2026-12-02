import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";
import { UtilisateurEquipe } from "./UtilisateurEquipe.entity";
import { EquipeProjet } from "./EquipeProjet.entity";

@Entity()
export class Equipe {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    nom: string;

    @Column()
    nbremembres: number;

    //OneToMany de la relation UtilisateurEquipe de notre table associative UtilisateurEquipe
    @OneToMany(() =>
        UtilisateurEquipe,
        utilisateurEquipe => utilisateurEquipe.equipe)
    utilisateurEquipes: UtilisateurEquipe[];
    //OneToMany de la relation UtilisateurEquipe de notre table associative UtilisateurEquipe
    @OneToMany(() =>
        EquipeProjet,
        projetEquipe => projetEquipe.equipe)
    projetEquipes: EquipeProjet[];

    @CreateDateColumn()
    created_at: Date

    @UpdateDateColumn()
    updated_at: Date

    @DeleteDateColumn({ nullable: true, default: null })
    delete_at: Date;
}
