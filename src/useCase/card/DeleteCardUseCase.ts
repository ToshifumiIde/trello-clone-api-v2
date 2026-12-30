import { NotFoundError } from "../../domain/errors/NotFoundError.ts";
import type { CardRepository } from "../../domain/repositories/CardRepository.ts";

export class DeleteCardUseCase {
  private readonly cardRepository: CardRepository;

  constructor(cardRepository: CardRepository) {
    this.cardRepository = cardRepository;
  }

  async execute(id: number): Promise<void> {
    const card = await this.cardRepository.findOneById(id);
    if (card === null) {
      throw new NotFoundError(`ID:${id} のカードが見つかりません。`);
    }

    await this.cardRepository.deleteOneById(id);
  }
}
