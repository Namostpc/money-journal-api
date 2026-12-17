import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Users } from "./user.entity";
import { Accounts } from "./account.entity";
import { Categories } from "./category.entity";

@Entity("transactions")
export class Transactions {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  user_id: number;
  @ManyToOne(() => Users, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user: Users;

  @Column({ type: "int" })
  account_id: number;
  @ManyToOne(() => Accounts, { onDelete: "CASCADE" })
  @JoinColumn({ name: "account_id" })
  account: Accounts;

  @Column({ type: "int" })
  category_id: number;
  @ManyToOne(() => Categories, { onDelete: "CASCADE" })
  @JoinColumn({ name: "category_id" })
  category: Categories;

  @Column({
    type: "numeric",
    precision: 12,
    scale: 2,
    transformer: { to: (v: number) => v, from: (v: string) => Number(v) },
  })
  amount: number;
  @Column({ type: "date" }) date: string;
  @Column({ type: "text", nullable: true }) note: string | null;
  @Column({ type: "varchar", length: 255, nullable: true }) slip_path:
    | string
    | null;
  @CreateDateColumn({ type: "timestamptz" }) created_at: Date;
}
