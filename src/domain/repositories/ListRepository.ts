import type { List, UpdateListInput } from "../entities/list.ts";

// ListRepositoryのInterface
// 実装はinfrastructureで対応
export interface ListRepository {
  create(input: { title: string; position: number }): Promise<List>;
  deleteOneById(id: number): Promise<void>;
  findAllOrderByPosition(): Promise<List[]>;
  findManyByIds(ids: number[]): Promise<List[]>;
  findMaxPosition(): Promise<number | null>;
  findOneById(id: number): Promise<List | null>;
  updateMany(inputs: UpdateListInput[]): Promise<void>;
}
