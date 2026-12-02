import "reflect-metadata"
import { DataSource } from "typeorm"
//ceci concerne le fichier .env 
import * as dotenv from "dotenv";
dotenv.config();


export const AppDataSource = new DataSource({
            type: process.env.DB_TYPE as any,
            host: process.env.DB_HOST,
            port: parseInt(process.env.DB_PORT),
            username: process.env.DB_USERNAME,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_DATABASE,
            synchronize: false,
            logging: false,
            entities: ['src/**/**/Entity/*.ts'],
            migrations: ['src/migrations/*.ts'],
            subscribers: [],
           
  
})
