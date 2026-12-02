import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";
import { Statut } from "./Statut.entity";
import { Tache } from "./Tache.entity";


@Entity()
export class StatutTache {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ nullable: true })
    dateemission: Date;

    @Column({ nullable: true })
    commentaire: string;  // Changed to string

    @ManyToOne(() => Statut, statut => statut.statutTaches)
    statut: Statut;

    @ManyToOne(() => Tache, tache => tache.statutTaches)
    tache: Tache;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;

    @DeleteDateColumn({ nullable: true, default: null })
    delete_at: Date;
}
