import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Room } from "./Room";

@Entity()
export class RoomCategory {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string; // Deluxe, Super Deluxe, Dormitory

    @Column("text")
    description!: string;

    @Column()
    capacity!: number;

    @Column("decimal", { precision: 10, scale: 2 })
    baseRate!: number;

    @Column("simple-array", { nullable: true })
    amenities!: string[];

    @Column("simple-array", { nullable: true })
    images!: string[];

    @OneToMany(() => Room, room => room.category)
    rooms!: Room[];
}
