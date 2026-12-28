import express from "express";
import cors from "cors";
import routes from "./routers.ts";
import { AppDataSource } from "../../datasource.ts";

const PORT = 8888;

/**
 * APIサーバーに対し、JSON設定やルート設定を実施する。
 *
 * @returns Express 生成したサーバー情報
 */
export function createServer() {
  const app = express();
  app.use(express.json());
  app.use(cors());
  app.use("/", routes);
  return app;
}

/**
 * APIサーバーとDBの生成と起動
 */
export function startServer() {
  const app = createServer();
  AppDataSource.initialize()
    .then(() => {
      console.log("DBに接続しました。");
      app.listen(PORT, () => {
        console.log(`サーバーがポート${PORT}で起動しました。`);
      });
    })
    .catch((error: any) => {
      console.error("DB接続に失敗しました。", error);
    });
}
