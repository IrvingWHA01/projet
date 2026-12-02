import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, ManyToMany, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";
import { Utilisateur } from "./Utilisateur.entity";
import { RolePrivilege } from "./RolePrivilege.entity";


@Entity()
export class Role {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ default: "Utilisateur" })
    libelle: string;

    //ManyToOne de la relation Utilisateur-Role
    // @ManyToOne(() =>
    //   Utilisateur,
    //  utilisateur => utilisateur.roles)
    // utilisateurs: Utilisateur;

    //One To Many de la relation Role Privilege
    @OneToMany(() =>
        RolePrivilege,
        rolePrivilege => rolePrivilege.role)
    rolePrivileges: RolePrivilege[];

    // Relation Many-to-Many avec Utilisateur
    @ManyToMany(() => Utilisateur, utilisateur => utilisateur.roles)
    utilisateurs: Utilisateur[];

    @CreateDateColumn()
    created_at: Date

    @UpdateDateColumn()
    updated_at: Date

    @DeleteDateColumn({ nullable: true, default: null })
    delete_at: Date;
}
