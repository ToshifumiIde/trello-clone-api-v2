import { type Request, type Response } from "express";
import { type UpdateCardInput } from "../../domain/entities/card.ts";
import { NotFoundError } from "../../domain/errors/NotFoundError.ts";
import { ValidationError } from "../../domain/errors/ValidationError.ts";
import { CreateCardUseCase } from "../../useCase/card/CreateCardUseCase.ts";
import { ListCardUseCase } from "../../useCase/card/ListCardUseCase.ts";
import { DeleteCardUseCase } from "../../useCase/card/DeleteCardUseCase.ts";
import { UpdateCardUseCase } from "../../useCase/card/UpdateCardUseCase.ts";

function toDueDate(value: unknown): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  return new Date(value as string);
}

export class CardController {
  private readonly listCardUseCase: ListCardUseCase;
  private readonly createCardUseCase: CreateCardUseCase;
  private readonly deleteCardUseCase: DeleteCardUseCase;
  private readonly updateCardUseCase: UpdateCardUseCase;
  constructor(
    listCardUseCase: ListCardUseCase,
    createCardUseCase: CreateCardUseCase,
    deleteCardUseCase: DeleteCardUseCase,
    updateCardUseCase: UpdateCardUseCase,
  ) {
    this.listCardUseCase = listCardUseCase;
    this.createCardUseCase = createCardUseCase;
    this.deleteCardUseCase = deleteCardUseCase;
    this.updateCardUseCase = updateCardUseCase;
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
      const hasInvalidInput = cardArray.some(
        (card) =>
          !Number.isInteger(card?.id) ||
          card.id <= 0 ||
          (card.listId !== undefined &&
            (!Number.isInteger(card.listId) || card.listId <= 0)) ||
          (card.title !== undefined && typeof card.title !== "string"),
      );
      if (hasInvalidInput) {
        res.status(400).json({
          status: 400,
          title: `入力値が不正です。`,
          detail: `入力値が不正です。`,
          instance: "/cards",
          message: `入力値が不正です。`,
        });
        return;
      }
      for (const card of cardArray) {
        const dueDate = toDueDate(card.dueDate);
        if (dueDate instanceof Date && Number.isNaN(dueDate.getTime())) {
          res.status(400).json({
            status: 400,
            title: "入力値が不正です。",
            detail: `日付の入力が不正です: ${dueDate}`,
            instance: "/cards",
            message: `日付の入力が不正です: ${dueDate}`,
          });
          return;
        }
        card.dueDate = dueDate;
      }

      const inputs: UpdateCardInput[] = cardArray.map((card) => ({
        id: card.id,
        title: card.title,
        description: card.description,
        position: card.position,
        completed: card.completed,
        dueDate: card.dueDate,
        listId: card.listId,
      }));

      const updatedCards = await this.updateCardUseCase.execute(inputs);
      res.status(200).json(updatedCards);
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          status: 400,
          title: "入力値が不正です。",
          detail: error.message,
          instance: "/cards",
          message: error.message,
        });
        return;
      }
      if (error instanceof NotFoundError) {
        res.status(404).json({
          status: 404,
          title: "リソースが見つかりません。",
          detail: error.message,
          instance: "/cards",
          message: error.message,
        });
        return;
      }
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
