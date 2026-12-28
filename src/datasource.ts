import { DataSource } from "typeorm";
import { CardEntity } from "./infrastructure/typeorm/entities/CardEntity.ts";
import { ListEntity } from "./infrastructure/typeorm/entities/ListEntity.ts";

export const AppDataSource = new DataSource({
  type: "better-sqlite3",
  database: "trello-clone.sqlite",
  synchronize: true,
  logging: false,
  entities: [CardEntity, ListEntity],
  migrations: [],
  subscribers: [],
});
