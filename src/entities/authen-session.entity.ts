import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { Users } from "./user.entity";

@Entity('sessions')
export class Session {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({type: "int", name: "user_id"})
  user_id:number;

  @ManyToOne(() => Users, {onDelete: "CASCADE"})
  @JoinColumn({name: "user_id"})
  user: Users;

  @Column({type: "varchar", length: 64, unique: true, name: "token"})
  token: string;

  @Column({type: "varchar", length: 255, nullable: true, name: "device_name"})
  device_name: string;

  @CreateDateColumn({type: "timestamptz", name: "created_at"})
  created_at: Date;

  @Column({type: "timestamptz", name: "expired_at"})
  expired_at: Date;
}