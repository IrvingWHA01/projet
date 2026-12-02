import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, ManyToMany, JoinTable, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";
import { Role } from "./Role.entity";
import { RolePrivilege } from "./RolePrivilege.entity";

@Entity()
export class Privilege {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    nom: string;

    @Column()
    description: string;

    @Column()
    resource: string;

  

    //OneToMany de la relation RolePrivilege de notre table associative RolePrivilege
    @OneToMany(() =>
        RolePrivilege,
        rolePrivilege => rolePrivilege.privilege)
    rolePrivileges: RolePrivilege[];


    @CreateDateColumn()
    created_at: Date

    @UpdateDateColumn()
    updated_at: Date

    @DeleteDateColumn({ nullable: true, default: null })
    delete_at: Date;
}
