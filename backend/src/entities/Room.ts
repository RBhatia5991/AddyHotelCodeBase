import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn, JoinColumn } from "typeorm";
import { RoomCategory } from "./RoomCategory";
import { Booking } from "./Booking";
import { GuestHouseDetails } from "./GuestHouseDetails";

@Entity()
export class Room {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    roomNumber!: string;

    @ManyToOne(() => RoomCategory, category => category.rooms, { nullable: true })
    @JoinColumn({ name: "categoryId" })
    category?: RoomCategory;

    @Column({ name: "categoryId", type: "integer", nullable: true })
    categoryId?: number;

    @Column({ type: "varchar", default: "available" })
    status!: "available" | "maintenance" | "booked" | "occupied" | "cleaning" | "blocked";

    @ManyToOne(() => GuestHouseDetails, gh => gh.rooms, { onDelete: "CASCADE", nullable: true })
    @JoinColumn({ name: "guest_house_id" })
    guestHouse?: GuestHouseDetails;

    @Column({ name: "guest_house_id", type: "integer", nullable: true })
    guest_house_id?: number;

    @Column({ name: "room_category", type: "varchar", default: "Deluxe" })
    room_category!: "Single" | "Double" | "Deluxe" | "Suite" | "Family" | "Dormitory" | string;

    @Column({ type: "integer", default: 2 })
    capacity!: number;

    @Column({ name: "price_per_night", type: "decimal", precision: 10, scale: 2, default: 1500.00 })
    price_per_night!: number;

    @Column({ name: "has_ac", type: "boolean", default: false })
    has_ac!: boolean;

    @Column({ name: "bed_type", type: "varchar", default: "Double Bed" })
    bed_type!: string;

    @Column({ type: "integer", default: 1 })
    floor!: number;

    @Column({ name: "room_size", type: "varchar", nullable: true })
    room_size?: string;

    @Column({ name: "room_status", type: "varchar", default: "Available" })
    room_status!: "Available" | "Occupied" | "Maintenance" | "Cleaning" | "Blocked" | string;

    @Column({ type: "text", nullable: true })
    description?: string;

    @CreateDateColumn({ name: "created_at" })
    created_at!: Date;

    @UpdateDateColumn({ name: "updated_at" })
    updated_at!: Date;

    @OneToMany(() => Booking, (booking) => booking.room)
    bookings!: Booking[];
}
