import { In } from "typeorm";
import type { Card, UpdateCardInput } from "../../domain/entities/card.ts";
import type { Repository } from "typeorm";
import type { CardRepository } from "../../domain/repositories/CardRepository.ts";
import type { CardEntity } from "./entities/CardEntity.ts";

// TypeORMのCardEntityをdomainの型に変換する
function toDomain(entity: CardEntity): Card {
  return {
    id: entity.id,
    title: entity.title,
    description: entity.description,
    position: entity.position,
    completed: entity.completed,
    dueDate: entity.dueDate,
    listId: entity.listId,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
  };
}

// Repositoryの実装
export class TypeOrmCardRepository implements CardRepository {
  private readonly repository: Repository<CardEntity>;

  constructor(repository: Repository<CardEntity>) {
    this.repository = repository;
  }

  async findAllOrderByPosition(): Promise<Card[]> {
    const entities = await this.repository.find({
      order: { position: "ASC" },
    });
    return entities.map(toDomain);
  }

  async findManyByIds(ids: number[]): Promise<Card[]> {
    const entities = await this.repository.findBy({
      id: In(ids),
    });
    return entities.map(toDomain);
  }

  async findMaxPositionByListId(listId: number): Promise<number | null> {
    const [maxPositionCard] = await this.repository.find({
      where: { listId },
      order: { position: "DESC" },
      take: 1,
    });

    return maxPositionCard?.position ?? null;
  }

  async findOneById(id: number): Promise<Card | null> {
    const entity = await this.repository.findOne({
      where: { id },
    });

    return entity === null ? null : toDomain(entity);
  }

  async create(input: {
    title: string;
    listId: number;
    position: number;
  }): Promise<Card> {
    const entity = await this.repository.save({
      title: input.title,
      listId: input.listId,
      position: input.position,
    });
    return toDomain(entity);
  }

  async updateMany(inputs: UpdateCardInput[]): Promise<void> {
    await this.repository.save(inputs);
  }

  async deleteOneById(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}
