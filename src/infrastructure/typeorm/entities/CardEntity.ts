import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from "typeorm";
import { ListEntity } from "./ListEntity.ts";

// テーブル名を明示し、クラス名を変えても既存のcardテーブルを使うようにする
@Entity("card")
export class CardEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  title!: string;

  @Column({ type: "text", nullable: true })
  description!: string | null;

  @Column()
  position!: number;

  @Column({ default: false })
  completed: boolean = false;

  @Column({ type: "datetime", nullable: true })
  dueDate!: Date | null;

  @Column()
  listId!: number;

  @ManyToOne(() => ListEntity, (list) => list.cards, { onDelete: "CASCADE" })
  list!: Relation<ListEntity>;

  @CreateDateColumn()
  readonly createdAt!: Date;

  @UpdateDateColumn()
  readonly updatedAt!: Date;
}
