import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { User } from "./User";
import { Booking } from "./Booking";

@Entity("guests_info")
export class GuestInfo {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    fullName!: string;

    @Column({ nullable: true })
    phone?: string;

    @Column({ nullable: true })
    email?: string;

    @Column({ default: "Aadhaar Card" })
    idType!: string;

    @Column({ default: "" })
    idNumber!: string;

    @ManyToOne(() => User, (user) => user.guests, { onDelete: "CASCADE" })
    user!: User;

    @ManyToOne(() => Booking, (booking) => booking.additionalGuests, { nullable: true, onDelete: "CASCADE" })
    booking?: Booking;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
