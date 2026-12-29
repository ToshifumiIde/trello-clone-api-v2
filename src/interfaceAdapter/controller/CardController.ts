import { type Request, type Response } from "express";
import { In } from "typeorm";
import { CardEntity } from "../../infrastructure/typeorm/entities/CardEntity.ts";
import { CreateCardUseCase } from "../../useCase/card/CreateCardUseCase.ts";
import { ListCardUseCase } from "../../useCase/card/ListCardUseCase.ts";
import { DeleteCardUseCase } from "../../useCase/card/DeleteCardUseCase.ts";

import { AppDataSource } from "../../datasource.ts";
import { NotFoundError } from "../../domain/errors/NotFoundError.ts";

const cardRepository = AppDataSource.getRepository(CardEntity);

export class CardController {
  private readonly listCardUseCase: ListCardUseCase;
  private readonly createCardUseCase: CreateCardUseCase;
  private readonly deleteCardUseCase: DeleteCardUseCase;
  constructor(
    listCardUseCase: ListCardUseCase,
    createCardUseCase: CreateCardUseCase,
    deleteCardUseCase: DeleteCardUseCase,
  ) {
    this.listCardUseCase = listCardUseCase;
    this.createCardUseCase = createCardUseCase;
    this.deleteCardUseCase = deleteCardUseCase;
  }

  /**
   * カード一覧を取得する
   * @param req Request
   * @param res Response
   */
  async listCards(req: Request, res: Response): Promise<void> {
    try {
      const cards = await this.listCardUseCase.execute();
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

  /**
   * カードを1件作成する
   * @param req Request
   * @param res Response
   */
  async createCard(req: Request, res: Response): Promise<void> {
    try {
      const { title, listId } = req.body;
      if (!Number.isInteger(listId) || listId <= 0) {
        res.status(400).json({
          status: 400,
          title: "IDが不正です。",
          detail: `リストIDには自然数を入力してください`,
          instance: `/cards`,
          message: `リストIDには自然数を入力してください。`,
        });
        return;
      }
      const createdCard = await this.createCardUseCase.execute({
        title,
        listId,
      });
      res.status(201).json(createdCard);
    } catch (error) {
      if (error instanceof NotFoundError) {
        res.status(404).json({
          status: 404,
          title: "リソースが見つかりません。",
          detail: error.message,
          instance: `/cards`,
          message: error.message,
        });
        return;
      }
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

  /**
   * カードを1件更新する
   * @param req Request
   * @param res Response
   */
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

  /**
   * カードを1件削除する
   * @param req Request
   * @param res Response
   */
  async deleteCardByCardId(req: Request, res: Response): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({
          status: 400,
          title: "IDが不正です。",
          detail: `IDには自然数を入力してください`,
          instance: `/cards/${req.params.id}`,
          message: `IDには自然数を入力してください。`,
        });
        return;
      }

      await this.deleteCardUseCase.execute(id);

      res.status(200).json({
        status: 200,
        message: `ID:${id} のカードを削除しました。`,
      });
    } catch (error) {
      if (error instanceof NotFoundError) {
        res.status(404).json({
          status: 404,
          title: "リソースが見つかりません。",
          detail: error.message,
          instance: `/cards`,
          message: error.message,
        });
        return;
      }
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
