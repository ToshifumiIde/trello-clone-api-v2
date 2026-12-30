import type { List } from "../../domain/entities/list.ts";
import type { ListRepository } from "../../domain/repositories/ListRepository.ts";

export class ListListUseCase {
  private readonly listRepository: ListRepository;

  constructor(listRepository: ListRepository) {
    this.listRepository = listRepository;
  }

  async execute(): Promise<List[]> {
    return this.listRepository.findAllOrderByPosition();
  }
}
