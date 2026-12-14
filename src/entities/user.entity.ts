import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity('users')
export class Users {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({type: "varchar", length: 255, unique: true, name: "username"})
  username: string;

  @Column({type: "varchar", length: 255, unique: true, name: "email"})
  email: string;

  @Column({type: "varchar", length: 255, name: "password"})
  password: string;

  @CreateDateColumn({type: "timestamptz", name: "created_at"})
  created_at: Date;
}