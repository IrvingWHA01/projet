import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, JoinTable, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";
import { Role } from "./Role.entity";
import { Departement } from "./Departement.entity";
import { Equipe } from "./Equipe.entity";
import { Tache } from "./Tache.entity";
import { Projet } from "./Projet.entity";
import { UtilisateurProjet } from "./UtilisateurProjet.entity";
import { UtilisateurTache } from "./UtilisateurTache.entity";
import { UtilisateurEquipe } from "./UtilisateurEquipe.entity";

@Entity()
export class Utilisateur {
     @PrimaryGeneratedColumn()
     id: number;

     @Column()
     nom: string;

     @Column()
     prenom: string;

     @Column()
     email: string;

     @Column()
     password: string;

     //ManyToOne de la relation Utilisateur-Departement
     @ManyToOne(() =>
          Departement,
          departement => departement.utilisateurs)
     departements: Departement;

     //OneToMany de la relation Utilisateur-Role
     //@OneToMany(() =>
     //    Role,
     //    role => role.utilisateurs)
     //  roles: Role[];



     //One To Many de la relation Utilisateur Projet
     @OneToMany(() =>
          UtilisateurProjet,
          utilisateurProjet => utilisateurProjet.utilisateur)
     utilisateurProjets: UtilisateurProjet[];

     //One To Many de la relation Utilisateur Tache
     @OneToMany(() =>
          UtilisateurTache,
          utilisateurTache => utilisateurTache.utilisateur)
     utilisateurTaches: UtilisateurTache[];

     //One To Many de la relation Utilisateur Equipe
     @OneToMany(() =>
          UtilisateurEquipe,
          utilisateurEquipe => utilisateurEquipe.utilisateur)
     utilisateurEquipes: UtilisateurEquipe[];

     // Relation Many-to-Many avec Role
     @ManyToMany(() => Role, role => role.utilisateurs)
     @JoinTable()  // Nécessaire sur un côté pour créer la table de jointure
     roles: Role[];

     @CreateDateColumn()
     created_at: Date

     @UpdateDateColumn()
     updated_at: Date

     @DeleteDateColumn({ nullable: true, default: null })
     delete_at: Date;
}
