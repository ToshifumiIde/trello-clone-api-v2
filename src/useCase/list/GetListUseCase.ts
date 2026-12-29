import type { List } from "../../domain/entities/list.ts";
import type { ListRepository } from "../../domain/repositories/ListRepository.ts";

export class GetListUseCase {
  private readonly listRepository: ListRepository;

  constructor(listRepository: ListRepository) {
    this.listRepository = listRepository;
  }

  async execute(id: number): Promise<List | null> {
    return this.listRepository.findOneById(id);
  }
}
