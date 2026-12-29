import { type Card } from "../entities/card.ts";

export interface CardRepository {
  create(input: {
    title: string;
    listId: number;
    position: number;
  }): Promise<Card>;
  deleteOneById(id: number): Promise<void>;
  findAllOrderByPosition(): Promise<Card[]>;
  findMaxPositionByListId(listId: number): Promise<number | null>;
  findOneById(id: number): Promise<Card | null>;
}
