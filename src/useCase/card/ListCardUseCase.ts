import type { Card } from "../../domain/entities/card.ts";
import type { CardRepository } from "../../domain/repositories/CardRepository.ts";

export class ListCardUseCase {
  private readonly cardRepository: CardRepository;

  constructor(cardRepository: CardRepository) {
    this.cardRepository = cardRepository;
  }

  async execute(): Promise<Card[]> {
    return this.cardRepository.findAllOrderByPosition();
  }
}
