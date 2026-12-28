import type { Repository } from "typeorm";
import type { List } from "../../domain/entities/list.ts";
import type { ListRepository } from "../../domain/repositories/ListRepository.ts";
import type { ListEntity } from "./entities/ListEntity.ts";

// TypeORMのエンティティをdomainの型に変換する
function toDomain(entity: ListEntity): List {
  return {
    id: entity.id,
    title: entity.title,
    position: entity.position,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
  };
}

// Repositoryの実装
export class TypeOrmListRepository implements ListRepository {
  private readonly repository: Repository<ListEntity>;

  constructor(repository: Repository<ListEntity>) {
    this.repository = repository;
  }

  async create(input: { title: string; position: number }): Promise<List> {
    const entity = await this.repository.save({
      title: input.title,
      position: input.position,
    });
    return toDomain(entity);
  }

  async deleteOneById(id: number): Promise<void> {
    await this.repository.delete(id);
  }

  async findAllOrderByPosition(): Promise<List[]> {
    const entities = await this.repository.find({
      order: { position: "ASC" },
    });
    return entities.map(toDomain);
  }

  async findMaxPosition(): Promise<number | null> {
    const [maxPositionList]: ListEntity[] = await this.repository.find({
      order: { position: "DESC" },
      take: 1,
    });
    return maxPositionList?.position ?? null;
  }

  async findOneById(id: number): Promise<List | null> {
    const entity = await this.repository.findOne({
      where: { id },
    });
    const domainList = entity === null ? null : toDomain(entity);
    return domainList;
  }
}
