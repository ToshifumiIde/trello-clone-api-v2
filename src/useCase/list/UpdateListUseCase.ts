import type { UpdateListInput } from "../../domain/entities/list.ts";
import { NotFoundError } from "../../domain/errors/NotFoundError.ts";
import type { ListRepository } from "../../domain/repositories/ListRepository.ts";
import type { List } from "../../domain/entities/list.ts";

export class UpdateListUseCase {
  private readonly listRepository: ListRepository;

  constructor(listRepository: ListRepository) {
    this.listRepository = listRepository;
  }

  async execute(inputs: UpdateListInput[]): Promise<List[]> {
    const ids = inputs.map((input) => input.id);
    const existingIds = new Set(
      (await this.listRepository.findManyByIds(ids)).map((list) => list.id),
    );
    const missingIds = ids.filter((id) => !existingIds.has(id));
    if (missingIds.length > 0) {
      throw new NotFoundError(
        `ID:${missingIds.join(", ")} のリストが見つかりません。`,
      );
    }
    await this.listRepository.updateMany(inputs);
    return await this.listRepository.findManyByIds(ids);
  }
}
