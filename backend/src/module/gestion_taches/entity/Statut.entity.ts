import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToMany, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";

import { Tache } from "./Tache.entity";

import { StatutTache } from "./StatutTache.entity";


@Entity()
export class Statut{
     @PrimaryGeneratedColumn()
     id: number;

     @Column()
     libelle: string;

     @OneToMany(() =>
          StatutTache,
        statutTache => statutTache.statut)
     statutTaches: StatutTache[];

     @CreateDateColumn()
     created_at: Date

     @UpdateDateColumn()
     updated_at: Date

     @DeleteDateColumn({ nullable: true, default: null })
     delete_at: Date;
}
