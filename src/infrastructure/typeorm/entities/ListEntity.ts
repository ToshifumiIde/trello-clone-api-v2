import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { CardEntity } from "./CardEntity.ts";

// テーブル名を明示し、クラス名を変えても既存のlistテーブルを使うようにする
@Entity("list")
export class ListEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  title!: string;

  @Column()
  position!: number;

  @OneToMany(() => CardEntity, (card) => card.list, { cascade: true })
  cards?: CardEntity[];

  @CreateDateColumn()
  readonly createdAt!: Date;

  @UpdateDateColumn()
  readonly updatedAt!: Date;
}
