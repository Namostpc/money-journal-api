import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Users } from "./user.entity";

@Entity("categories")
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
