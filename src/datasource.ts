import { DataSource } from "typeorm";
import { Card } from "./domain/entities/card.ts";
import { List } from "./domain/entities/list.ts";

export const AppDataSource = new DataSource({
  type: "better-sqlite3",
  database: "trello-clone.sqlite",
  synchronize: true,
  logging: false,
  entities: [Card, List],
  migrations: [],
  subscribers: [],
});
