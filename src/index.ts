import express from "express";
import { In } from "typeorm";
import cors from "cors";
import { AppDataSource } from "./datasource.ts";
import { List } from "./entities/list.entity.ts";
import { Card } from "./entities/card.entity.ts";

const app = express();
// JSON形式のデータを解析して使えるようにする
app.use(express.json());
// CORSの設定（本番では、叩けるフロントのURIを指定する必要がある）
app.use(cors());
const PORT = 8888;

// Repository
const cardRepository = AppDataSource.getRepository(Card);
const listRepository = AppDataSource.getRepository(List);

app.get("/", (req, res) => {
  res.send("Hello World");
});

app.post("/lists", async (req, res) => {
  try {
    const { title } = req.body;

    const maxPositionListArray: List[] = await listRepository.find({
      order: { position: "DESC" },
      take: 1,
    });
    const maxPositionList = maxPositionListArray[0];
    const nextPosition =
      maxPositionList != null ? maxPositionList.position + 1 : 0;

    const createdList = await listRepository.save({
      title,
      position: nextPosition,
    });

    res.status(201).json(createdList);
  } catch (error) {
    console.error("リスト作成エラー: ", error);
    res.status(500).json({
      status: 500,
      title: "サーバーエラーが発生しました。",
      detail: "リストの作成に失敗しました。",
      instance: "/lists",
      message: "サーバーエラーが発生しました。",
    });
  }
});

app.get("/lists", async (req, res) => {
  try {
    const lists = await listRepository.find({
      order: { position: "ASC" },
    });
    res.status(200).json(lists);
  } catch (error) {
    console.error("リスト取得エラー: ", error);
    res.status(500).json({
      status: 500,
      title: "サーバーエラーが発生しました。",
      detail: "リストの取得に失敗しました。",
      instance: "/lists",
      message: "サーバーエラーが発生しました。",
    });
  }
});

app.delete("/lists/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const existingList = await listRepository.findOne({ where: { id } });

    if (!existingList) {
      res.status(404).json({
        status: 404,
        title: "リソースが見つかりません。",
        detail: `ID:${id} のリストが見つかりません。`,
        instance: `lists/${id}`,
        message: `ID:${id} のリストが見つかりません。`,
      });
      return;
    }

    await listRepository.delete(id);

    res.status(200).json({
      status: 200,
      message: `ID:${id} のリストを削除しました。`,
    });
  } catch (error) {
    console.error("リスト削除エラー: ", error);
    res.status(500).json({
      status: 500,
      title: "サーバーエラーが発生しました。",
      detail: "リストの削除に失敗しました。",
      instance: "/lists/:id",
      message: "サーバーエラーが発生しました。",
    });
  }
});

app.put("/lists", async (req, res) => {
  try {
    const { lists } = req.body;

    const listArray = Array.isArray(lists) ? lists : [lists];

    for await (const list of listArray) {
      await listRepository.save(list);
    }

    const updatedLists = await listRepository.findBy({
      id: In(listArray.map((list) => list.id)),
    });

    res.status(200).json(updatedLists);
  } catch (error) {
    console.error("リスト更新エラー: ", error);
    res.status(500).json({
      status: 500,
      title: "サーバーエラーが発生しました。",
      detail: "リストの更新に失敗しました。",
      instance: "/lists",
      message: "サーバーエラーが発生しました。",
    });
  }
});

app.post("/cards", async (req, res) => {
  try {
    const { title, listId } = req.body;

    // 登録するリスト内のカードのnextPositionを決定する業務ロジック
    const maxPositionCardArray: Card[] = await cardRepository.find({
      where: { listId },
      order: { position: "DESC" },
      take: 1,
    });
    const maxPositionCard = maxPositionCardArray[0];
    const nextPosition =
      maxPositionCard != null ? maxPositionCard.position + 1 : 0;

    const createdCard = await cardRepository.save({
      title,
      listId,
      position: nextPosition,
    });

    res.status(201).json(createdCard);
  } catch (error) {
    console.error("カード作成エラー: ", error);
    res.status(500).json({
      status: 500,
      title: "サーバーエラーが発生しました。",
      detail: "カードの作成に失敗しました。",
      instance: "/cards",
      message: "サーバーエラーが発生しました。",
    });
  }
});

app.get("/cards", async (req, res) => {
  try {
    const cards = await cardRepository.find({
      order: { position: "ASC" },
    });

    res.status(200).json(cards);
  } catch (error) {
    console.error("カード取得エラー: ", error);
    res.status(500).json({
      status: 500,
      title: "サーバーエラーが発生しました。",
      detail: "カードの取得に失敗しました。",
      instance: "/cards",
      message: "サーバーエラーが発生しました。",
    });
  }
});

app.put("/cards", async (req, res) => {
  try {
    const { cards } = req.body;

    const cardArray = Array.isArray(cards) ? cards : [cards];

    for await (const card of cardArray) {
      await cardRepository.save(card);
    }

    const updatedCards = await cardRepository.findBy({
      id: In(cardArray.map((card) => card.id)),
    });

    res.status(200).json(updatedCards);
  } catch (error) {
    console.error("カード更新エラー: ", error);
    res.status(500).json({
      status: 500,
      title: "サーバーエラーが発生しました。",
      detail: "カードの更新に失敗しました。",
      instance: "/cards",
      message: "サーバーエラーが発生しました。",
    });
  }
});

app.delete("/cards/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const existingCard = await cardRepository.findOne({ where: { id } });

    if (!existingCard) {
      res.status(404).json({
        status: 404,
        title: "リソースが見つかりません。",
        detail: `ID:${id} のカードが見つかりません。`,
        instance: `cards/${id}`,
        message: `ID:${id} のカードが見つかりません。`,
      });
      return;
    }

    await cardRepository.delete(id);

    res.status(200).json({
      status: 200,
      message: `ID:${id} のカードを削除しました。`,
    });
  } catch (error) {
    console.error("カード削除エラー: ", error);
    res.status(500).json({
      status: 500,
      title: "サーバーエラーが発生しました。",
      detail: "カードの削除に失敗しました。",
      instance: "/cards/:id",
      message: "サーバーエラーが発生しました。",
    });
  }
});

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
