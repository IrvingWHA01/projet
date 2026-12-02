import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";
import { Departement } from "./Departement.entity";

@Entity()
export class Societe {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    denomination: string;

    @Column()
    email: string;

    @Column()
    telephone: string;

    @Column()
    raisonsocial: string;

    @Column()
    numeroifu: string;

    //OneToMany de la relation Department-Societe
    @OneToMany(() =>
        Departement,
        departement => departement.societes)
    departements: Departement[];
    @CreateDateColumn()
    created_at: Date

    @UpdateDateColumn()
    updated_at: Date

    @DeleteDateColumn({ nullable: true, default: null })
    delete_at: Date;
}
