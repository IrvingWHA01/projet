import { MigrationInterface, QueryRunner } from "typeorm";

export class NouvelleMigration1728060790810 implements MigrationInterface {
    name = 'NouvelleMigration1728060790810'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`privilege\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(255) NOT NULL, \`description\` varchar(255) NOT NULL, \`resource\` varchar(255) NOT NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delete_at\` datetime(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`role_privilege\` (\`id\` int NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delete_at\` datetime(6) NULL, \`roleId\` int NULL, \`privilegeId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`role\` (\`id\` int NOT NULL AUTO_INCREMENT, \`libelle\` varchar(255) NOT NULL DEFAULT 'Utilisateur', \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delete_at\` datetime(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`societe\` (\`id\` int NOT NULL AUTO_INCREMENT, \`denomination\` varchar(255) NOT NULL, \`email\` varchar(255) NOT NULL, \`telephone\` varchar(255) NOT NULL, \`raisonsocial\` varchar(255) NOT NULL, \`numeroifu\` varchar(255) NOT NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delete_at\` datetime(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`departement\` (\`id\` int NOT NULL AUTO_INCREMENT, \`libelle\` varchar(255) NOT NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delete_at\` datetime(6) NULL, \`societesId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`statut\` (\`id\` int NOT NULL AUTO_INCREMENT, \`libelle\` varchar(255) NOT NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delete_at\` datetime(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`statut_tache\` (\`id\` int NOT NULL AUTO_INCREMENT, \`dateemission\` datetime NULL, \`commentaire\` varchar(255) NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delete_at\` datetime(6) NULL, \`statutId\` int NULL, \`tacheId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`tache\` (\`id\` int NOT NULL AUTO_INCREMENT, \`libelle\` varchar(255) NOT NULL, \`niveau\` int NOT NULL, \`description\` varchar(255) NOT NULL, \`status\` varchar(255) NULL DEFAULT 'Pas de status', \`priorite\` varchar(255) NOT NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delete_at\` datetime(6) NULL, \`projetsId\` int NULL, \`tacheId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`utilisateur_equipe\` (\`id\` int NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delete_at\` datetime(6) NULL, \`utilisateurId\` int NULL, \`equipeId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`equipe\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(255) NOT NULL, \`nbremembres\` int NOT NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delete_at\` datetime(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`equipe_projet\` (\`id\` int NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delete_at\` datetime(6) NULL, \`projetId\` int NULL, \`equipeId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`projet\` (\`id\` int NOT NULL AUTO_INCREMENT, \`libelle\` varchar(255) NOT NULL, \`description\` varchar(255) NOT NULL, \`datedebut\` datetime NOT NULL, \`datefin\` datetime NOT NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delete_at\` datetime(6) NULL, \`projetId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`utilisateur_projet\` (\`id\` int NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delete_at\` datetime(6) NULL, \`utilisateurId\` int NULL, \`projetId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`utilisateur\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(255) NOT NULL, \`prenom\` varchar(255) NOT NULL, \`email\` varchar(255) NOT NULL, \`password\` varchar(255) NOT NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delete_at\` datetime(6) NULL, \`departementsId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`utilisateur_tache\` (\`id\` int NOT NULL AUTO_INCREMENT, \`datedebut\` datetime NULL, \`datefin\` datetime NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delete_at\` datetime(6) NULL, \`utilisateurId\` int NULL, \`tacheId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`utilisateur_roles_role\` (\`utilisateurId\` int NOT NULL, \`roleId\` int NOT NULL, INDEX \`IDX_2bd9239f1ba53859be2a185084\` (\`utilisateurId\`), INDEX \`IDX_61bb3ec769da353c4038867c94\` (\`roleId\`), PRIMARY KEY (\`utilisateurId\`, \`roleId\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`role_privilege\` ADD CONSTRAINT \`FK_9d9d22a5be417b6eb1e982fff76\` FOREIGN KEY (\`roleId\`) REFERENCES \`role\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`role_privilege\` ADD CONSTRAINT \`FK_95c7afb25b0500a411743fd1eb8\` FOREIGN KEY (\`privilegeId\`) REFERENCES \`privilege\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`departement\` ADD CONSTRAINT \`FK_58cf24186097c42c48e9f8a8060\` FOREIGN KEY (\`societesId\`) REFERENCES \`societe\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`statut_tache\` ADD CONSTRAINT \`FK_2331c82839ae33d17f1dd89f92d\` FOREIGN KEY (\`statutId\`) REFERENCES \`statut\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`statut_tache\` ADD CONSTRAINT \`FK_86f753a44650028bc6effcf9170\` FOREIGN KEY (\`tacheId\`) REFERENCES \`tache\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`tache\` ADD CONSTRAINT \`FK_3083c391c5972703ffe8d6bc7e3\` FOREIGN KEY (\`projetsId\`) REFERENCES \`projet\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`tache\` ADD CONSTRAINT \`FK_3be054cff6c5164e20cfc8f44db\` FOREIGN KEY (\`tacheId\`) REFERENCES \`tache\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`utilisateur_equipe\` ADD CONSTRAINT \`FK_cd4bf73e913e2648c5daba0f9c2\` FOREIGN KEY (\`utilisateurId\`) REFERENCES \`utilisateur\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`utilisateur_equipe\` ADD CONSTRAINT \`FK_e44e24c53c3dde6864365f9cd54\` FOREIGN KEY (\`equipeId\`) REFERENCES \`equipe\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`equipe_projet\` ADD CONSTRAINT \`FK_f71b717d475385c078d2b80c29b\` FOREIGN KEY (\`projetId\`) REFERENCES \`projet\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`equipe_projet\` ADD CONSTRAINT \`FK_861bb3f469c41d504f9905d58af\` FOREIGN KEY (\`equipeId\`) REFERENCES \`equipe\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`projet\` ADD CONSTRAINT \`FK_7a0397661cff20c04ae65392d3e\` FOREIGN KEY (\`projetId\`) REFERENCES \`projet\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`utilisateur_projet\` ADD CONSTRAINT \`FK_c573502e2ecda8f160ec268936c\` FOREIGN KEY (\`utilisateurId\`) REFERENCES \`utilisateur\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`utilisateur_projet\` ADD CONSTRAINT \`FK_54ec04e44d79b0d5ba873d8e8b7\` FOREIGN KEY (\`projetId\`) REFERENCES \`projet\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`utilisateur\` ADD CONSTRAINT \`FK_cdbdb6d3b7e0de40d07eb7794fe\` FOREIGN KEY (\`departementsId\`) REFERENCES \`departement\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`utilisateur_tache\` ADD CONSTRAINT \`FK_ac0a5450fdc370c7b8131d4e380\` FOREIGN KEY (\`utilisateurId\`) REFERENCES \`utilisateur\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`utilisateur_tache\` ADD CONSTRAINT \`FK_5081151c0ff80849d9b1b4a865e\` FOREIGN KEY (\`tacheId\`) REFERENCES \`tache\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`utilisateur_roles_role\` ADD CONSTRAINT \`FK_2bd9239f1ba53859be2a1850849\` FOREIGN KEY (\`utilisateurId\`) REFERENCES \`utilisateur\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE \`utilisateur_roles_role\` ADD CONSTRAINT \`FK_61bb3ec769da353c4038867c948\` FOREIGN KEY (\`roleId\`) REFERENCES \`role\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`utilisateur_roles_role\` DROP FOREIGN KEY \`FK_61bb3ec769da353c4038867c948\``);
        await queryRunner.query(`ALTER TABLE \`utilisateur_roles_role\` DROP FOREIGN KEY \`FK_2bd9239f1ba53859be2a1850849\``);
        await queryRunner.query(`ALTER TABLE \`utilisateur_tache\` DROP FOREIGN KEY \`FK_5081151c0ff80849d9b1b4a865e\``);
        await queryRunner.query(`ALTER TABLE \`utilisateur_tache\` DROP FOREIGN KEY \`FK_ac0a5450fdc370c7b8131d4e380\``);
        await queryRunner.query(`ALTER TABLE \`utilisateur\` DROP FOREIGN KEY \`FK_cdbdb6d3b7e0de40d07eb7794fe\``);
        await queryRunner.query(`ALTER TABLE \`utilisateur_projet\` DROP FOREIGN KEY \`FK_54ec04e44d79b0d5ba873d8e8b7\``);
        await queryRunner.query(`ALTER TABLE \`utilisateur_projet\` DROP FOREIGN KEY \`FK_c573502e2ecda8f160ec268936c\``);
        await queryRunner.query(`ALTER TABLE \`projet\` DROP FOREIGN KEY \`FK_7a0397661cff20c04ae65392d3e\``);
        await queryRunner.query(`ALTER TABLE \`equipe_projet\` DROP FOREIGN KEY \`FK_861bb3f469c41d504f9905d58af\``);
        await queryRunner.query(`ALTER TABLE \`equipe_projet\` DROP FOREIGN KEY \`FK_f71b717d475385c078d2b80c29b\``);
        await queryRunner.query(`ALTER TABLE \`utilisateur_equipe\` DROP FOREIGN KEY \`FK_e44e24c53c3dde6864365f9cd54\``);
        await queryRunner.query(`ALTER TABLE \`utilisateur_equipe\` DROP FOREIGN KEY \`FK_cd4bf73e913e2648c5daba0f9c2\``);
        await queryRunner.query(`ALTER TABLE \`tache\` DROP FOREIGN KEY \`FK_3be054cff6c5164e20cfc8f44db\``);
        await queryRunner.query(`ALTER TABLE \`tache\` DROP FOREIGN KEY \`FK_3083c391c5972703ffe8d6bc7e3\``);
        await queryRunner.query(`ALTER TABLE \`statut_tache\` DROP FOREIGN KEY \`FK_86f753a44650028bc6effcf9170\``);
        await queryRunner.query(`ALTER TABLE \`statut_tache\` DROP FOREIGN KEY \`FK_2331c82839ae33d17f1dd89f92d\``);
        await queryRunner.query(`ALTER TABLE \`departement\` DROP FOREIGN KEY \`FK_58cf24186097c42c48e9f8a8060\``);
        await queryRunner.query(`ALTER TABLE \`role_privilege\` DROP FOREIGN KEY \`FK_95c7afb25b0500a411743fd1eb8\``);
        await queryRunner.query(`ALTER TABLE \`role_privilege\` DROP FOREIGN KEY \`FK_9d9d22a5be417b6eb1e982fff76\``);
        await queryRunner.query(`DROP INDEX \`IDX_61bb3ec769da353c4038867c94\` ON \`utilisateur_roles_role\``);
        await queryRunner.query(`DROP INDEX \`IDX_2bd9239f1ba53859be2a185084\` ON \`utilisateur_roles_role\``);
        await queryRunner.query(`DROP TABLE \`utilisateur_roles_role\``);
        await queryRunner.query(`DROP TABLE \`utilisateur_tache\``);
        await queryRunner.query(`DROP TABLE \`utilisateur\``);
        await queryRunner.query(`DROP TABLE \`utilisateur_projet\``);
        await queryRunner.query(`DROP TABLE \`projet\``);
        await queryRunner.query(`DROP TABLE \`equipe_projet\``);
        await queryRunner.query(`DROP TABLE \`equipe\``);
        await queryRunner.query(`DROP TABLE \`utilisateur_equipe\``);
        await queryRunner.query(`DROP TABLE \`tache\``);
        await queryRunner.query(`DROP TABLE \`statut_tache\``);
        await queryRunner.query(`DROP TABLE \`statut\``);
        await queryRunner.query(`DROP TABLE \`departement\``);
        await queryRunner.query(`DROP TABLE \`societe\``);
        await queryRunner.query(`DROP TABLE \`role\``);
        await queryRunner.query(`DROP TABLE \`role_privilege\``);
        await queryRunner.query(`DROP TABLE \`privilege\``);
    }

}
