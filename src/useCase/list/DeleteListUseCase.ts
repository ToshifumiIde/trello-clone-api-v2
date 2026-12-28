import { NotFoundError } from "../../domain/errors/NotFoundError.ts";
import type { ListRepository } from "../../domain/repositories/ListRepository.ts";

export class DeleteListUseCase {
  private readonly listRepository: ListRepository;

  constructor(listRepository: ListRepository) {
    this.listRepository = listRepository;
  }

  async execute(id: number): Promise<void> {
    const list = await this.listRepository.findOneById(id);
    if (list === null) {
      throw new NotFoundError(`ID:${id} のリストが見つかりません。`);
    }
    await this.listRepository.deleteOneById(id);
  }
}
