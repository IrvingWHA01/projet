import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";
import { Projet } from "./Projet.entity";
import { Equipe } from "./Equipe.entity";

@Entity()
export class EquipeProjet {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() =>
        Projet,
        projet => projet.projetEquipes)
    projet: Projet;

    @ManyToOne(() =>
        Equipe,
        equipe => equipe.projetEquipes)
    equipe: Equipe;

    @CreateDateColumn()
    created_at: Date

    @UpdateDateColumn()
    updated_at: Date

    @DeleteDateColumn({ nullable: true, default: null })
    delete_at: Date;
    
}
