import { type Request, type Response } from "express";
import { In } from "typeorm";
import { CardEntity } from "../../infrastructure/typeorm/entities/CardEntity.ts";
import { AppDataSource } from "../../datasource.ts";

const cardRepository = AppDataSource.getRepository(CardEntity);

export class CardController {
  constructor() {}

  async listCards(req: Request, res: Response): Promise<void> {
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
  }
  async createCard(req: Request, res: Response): Promise<void> {
    try {
      const { title, listId } = req.body;

      // 登録するリスト内のカードのnextPositionを決定する業務ロジック
      const maxPositionCardArray: CardEntity[] = await cardRepository.find({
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
  }
  async updateCards(req: Request, res: Response): Promise<void> {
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
  }
  async deleteCardByCardId(req: Request, res: Response): Promise<void> {
    try {
      const idParam = req.params.id;
      if (Array.isArray(idParam) || idParam === undefined) {
        res.status(400).json({
          status: 400,
          title: "IDが不適切です。",
          detail: "IDには数値を指定してください。",
          instance: `cards/${idParam}`,
          message: "IDには数値を指定してください。",
        });
        return;
      }
      const id = parseInt(idParam);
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
  }
}
