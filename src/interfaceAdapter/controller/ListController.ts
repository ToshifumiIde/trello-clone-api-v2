import type { Request, Response } from "express";
import type { UpdateListInput } from "../../domain/entities/list.ts";
import { NotFoundError } from "../../domain/errors/NotFoundError.ts";
import { ListListsUseCase } from "../../useCase/list/ListListsUseCase.ts";
import { CreateListUseCase } from "../../useCase/list/CreateListUseCase.ts";
import { DeleteListUseCase } from "../../useCase/list/DeleteListUseCase.ts";
import { UpdateListUseCase } from "../../useCase/list/UpdateListUseCase.ts";

export class ListController {
  private readonly listListsUseCase: ListListsUseCase;
  private readonly createListUseCase: CreateListUseCase;
  private readonly deleteListUseCase: DeleteListUseCase;
  private readonly updateListUseCase: UpdateListUseCase;

  constructor(
    listListsUseCase: ListListsUseCase,
    createListUseCase: CreateListUseCase,
    deleteListUseCase: DeleteListUseCase,
    updateListUseCase: UpdateListUseCase,
  ) {
    this.listListsUseCase = listListsUseCase;
    this.createListUseCase = createListUseCase;
    this.deleteListUseCase = deleteListUseCase;
    this.updateListUseCase = updateListUseCase;
  }

  /**
   * リスト一覧を取得する
   * @param req Request
   * @param res Response
   */
  async listLists(req: Request, res: Response): Promise<void> {
    try {
      const lists = await this.listListsUseCase.execute();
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
  }

  /**
   * リストを1件作成する
   * @param req Request
   * @param res Response
   */
  async createList(req: Request, res: Response): Promise<void> {
    try {
      const { title } = req.body;
      const createdList = await this.createListUseCase.execute(title);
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
  }

  /**
   * リストを全件更新する
   * @param req Request
   * @param res Response
   */
  async updateLists(req: Request, res: Response): Promise<void> {
    try {
      const { lists } = req.body;
      const listArray = Array.isArray(lists) ? lists : [lists];
      const hasInvalidId = listArray.some(
        (list) => !Number.isInteger(list?.id) || list.id <= 0,
      );
      if (hasInvalidId) {
        res.status(400).json({
          status: 400,
          title: "IDが不正です。",
          detail: "すべてのリストにIDを指定してください。",
          instance: "/lists",
          message: "すべてのリストにIDを指定してください。",
        });
        return;
      }
      const inputs: UpdateListInput[] = listArray.map((list) => ({
        id: list.id,
        title: list.title,
        position: list.position,
      }));

      const updatedLists = await this.updateListUseCase.execute(inputs);

      res.status(200).json(updatedLists);
    } catch (error) {
      if (error instanceof NotFoundError) {
        res.status(404).json({
          status: 404,
          title: "リソースが見つかりません。",
          detail: error.message,
          instance: `lists`,
          message: error.message,
        });
        return;
      }
      console.error("リスト更新エラー: ", error);
      res.status(500).json({
        status: 500,
        title: "サーバーエラーが発生しました。",
        detail: "リストの更新に失敗しました。",
        instance: "/lists",
        message: "サーバーエラーが発生しました。",
      });
    }
  }

  /**
   * 指定したIDのリストを1件削除する
   * @param req Request
   * @param res Response
   * @returns
   */
  async deleteListByListId(req: Request, res: Response): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({
          status: 400,
          title: "IDが不正です。",
          detail: `IDには自然数を入力してください`,
          instance: `/lists/${req.params.id}`,
          message: `IDには自然数を入力してください。`,
        });
        return;
      }

      await this.deleteListUseCase.execute(id);

      res.status(200).json({
        status: 200,
        message: `ID:${id} のリストを削除しました。`,
      });
    } catch (error) {
      if (error instanceof NotFoundError) {
        res.status(404).json({
          status: 404,
          title: "リソースが見つかりません。",
          detail: error.message,
          instance: `/lists/${req.params.id}`,
          message: error.message,
        });
        return;
      }
      console.error("リスト削除エラー: ", error);
      res.status(500).json({
        status: 500,
        title: "サーバーエラーが発生しました。",
        detail: "リストの削除に失敗しました。",
        instance: `/lists/${req.params.id}`,
        message: "サーバーエラーが発生しました。",
      });
    }
  }
}
