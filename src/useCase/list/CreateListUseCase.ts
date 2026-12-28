import type { List } from "../../domain/entities/list.ts";
import type { ListRepository } from "../../domain/repositories/ListRepository.ts";

export class CreateListUseCase {
  private readonly listRepository: ListRepository;

  constructor(listRepository: ListRepository) {
    this.listRepository = listRepository;
  }

  async execute(title: string): Promise<List> {
    const maxPosition = await this.listRepository.findMaxPosition();
    const nextPosition = maxPosition === null ? 0 : maxPosition + 1;
    return this.listRepository.create({
      title,
      position: nextPosition,
    });
  }
}
