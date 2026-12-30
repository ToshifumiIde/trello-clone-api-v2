import type { Card } from "../../domain/entities/card.ts";
import { NotFoundError } from "../../domain/errors/NotFoundError.ts";
import type { UpdateCardInput } from "../../domain/entities/card.ts";
import type { CardRepository } from "../../domain/repositories/CardRepository.ts";
import type { ListRepository } from "../../domain/repositories/ListRepository.ts";
import { ValidationError } from "../../domain/errors/ValidationError.ts";

export class UpdateCardUseCase {
  private readonly cardRepository: CardRepository;
  private readonly listRepository: ListRepository;

  constructor(cardRepository: CardRepository, listRepository: ListRepository) {
    this.cardRepository = cardRepository;
    this.listRepository = listRepository;
  }

  async execute(inputs: UpdateCardInput[]): Promise<Card[]> {
    if (
      inputs.some(
        (input) => input.title !== undefined && input.title.trim() === "",
      )
    ) {
      throw new ValidationError("タイトルを入力してください。");
    }

    const listIds = inputs
      .map((input) => input.listId)
      .filter((listId) => listId !== undefined);
    const existingListIds = new Set(
      (await this.listRepository.findManyByIds(listIds)).map((list) => list.id),
    );
    const missingListIds = listIds.filter(
      (listId) => !existingListIds.has(listId),
    );
    if (missingListIds.length > 0) {
      throw new NotFoundError(
        `ID:${missingListIds.join(", ")} のリストが見つかりません。`,
      );
    }

    const cardIds = inputs.map((input) => input.id);
    const existingCardIds = new Set(
      (await this.cardRepository.findManyByIds(cardIds)).map((card) => card.id),
    );
    const missingCardIds = cardIds.filter(
      (cardId) => !existingCardIds.has(cardId),
    );
    if (missingCardIds.length > 0) {
      throw new NotFoundError(
        `ID:${missingCardIds.join(", ")} のカードが見つかりません。`,
      );
    }

    await this.cardRepository.updateMany(inputs);
    return await this.cardRepository.findManyByIds(cardIds);
  }
}
