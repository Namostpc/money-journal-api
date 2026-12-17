import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from "typeorm";
import { Users } from "./user.entity";

@Entity("categories")
@Unique(["user_id", "name", "type"])
export class Categories {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 255 })
  name: string;

  @Column({ type: "int", name: "user_id" })
  user_id: number;

  @ManyToOne(() => Users, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user: Users;

  @Column({ type: "varchar", length: 10 })
  type: 'income' | 'expense';

  @CreateDateColumn({type: 'timestamptz', name: 'created_at'})
  created_at: Date;
}
