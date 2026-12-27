import { DataSource } from "typeorm";
import { Card } from "./entities/card.entity.ts";
import { List } from "./entities/list.entity.ts";

export const AppDataSource = new DataSource({
  type: "better-sqlite3",
  database: "trello-clone.sqlite",
  synchronize: true,
  logging: false,
  entities: [Card, List],
  migrations: [],
  subscribers: [],
});
