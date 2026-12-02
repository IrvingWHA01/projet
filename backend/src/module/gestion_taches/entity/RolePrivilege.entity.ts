import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";
import { Role } from "./Role.entity";
import { Privilege } from "./Privilege.entity";

@Entity()
export class RolePrivilege {

    @PrimaryGeneratedColumn()
    id: number;


    @ManyToOne(() =>
        Role,
        role => role.rolePrivileges)
    role: Role;

    @ManyToOne(() =>
        Privilege,
        privilege => privilege.rolePrivileges)
    privilege: Privilege;

    @CreateDateColumn()
    created_at: Date

    @UpdateDateColumn()
    updated_at: Date

    @DeleteDateColumn({ nullable: true, default: null })
    delete_at: Date;
}
