import type { Card } from "../../domain/entities/card.ts";
import { NotFoundError } from "../../domain/errors/NotFoundError.ts";
import type { CardRepository } from "../../domain/repositories/CardRepository.ts";
import type { ListRepository } from "../../domain/repositories/ListRepository.ts";

export class CreateCardUseCase {
  private readonly cardRepository: CardRepository;
  private readonly listRepository: ListRepository;

  constructor(cardRepository: CardRepository, listRepository: ListRepository) {
    this.cardRepository = cardRepository;
    this.listRepository = listRepository;
  }

  async execute(input: { title: string; listId: number }): Promise<Card> {
    const existingList = await this.listRepository.findOneById(input.listId);
    if (!existingList) {
      throw new NotFoundError("指定したIDのリストが存在しません。");
    }
    // 登録するリスト内のカードのnextPositionを決定する業務ロジック
    const maxPosition = await this.cardRepository.findMaxPositionByListId(
      input.listId,
    );
    const nextPosition = maxPosition !== null ? maxPosition + 1 : 0;

    return await this.cardRepository.create({
      title: input.title,
      listId: input.listId,
      position: nextPosition,
    });
  }
}
