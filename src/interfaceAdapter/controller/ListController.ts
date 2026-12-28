import { Request, Response } from "express";
import { In } from "typeorm";
import { List } from "../../domain/entities/list.ts";
import { AppDataSource } from "../../datasource.ts";

const listRepository = AppDataSource.getRepository(List);

export class ListController {
  constructor() {}

  /**
   * リスト一覧を取得する
   * @param req Request
   * @param res Response
   */
  async listLists(req: Request, res: Response): Promise<void> {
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
  }

  /**
   * リストを1件作成する
   * @param req Request
   * @param res Response
   */
  async createList(req: Request, res: Response): Promise<void> {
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
  }

  async updateLists(req: Request, res: Response): Promise<void> {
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
  }

  async deleteListByListId(req: Request, res: Response): Promise<void> {
    try {
      const idParam = req.params.id;
      if (Array.isArray(idParam) || idParam === undefined) {
        res.status(400).json({ message: "id must be number" });
        return;
      }
      const id = parseInt(idParam);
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
  }
}
