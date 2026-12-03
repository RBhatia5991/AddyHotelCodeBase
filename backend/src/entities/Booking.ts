import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn, JoinColumn } from "typeorm";
import { User } from "./User";
import { Room } from "./Room";
import { GuestInfo } from "./GuestInfo";
import { GuestHouseDetails } from "./GuestHouseDetails";

@Entity()
export class Booking {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ unique: true })
    bookingReference!: string;

    @ManyToOne(() => User, (user) => user.bookings, { onDelete: "CASCADE" })
    @JoinColumn({ name: "userId" })
    user!: User;

    @Column({ name: "userId", type: "integer", nullable: true })
    userId?: number;

    @ManyToOne(() => Room, (room) => room.bookings, { onDelete: "NO ACTION" })
    @JoinColumn({ name: "roomId" })
    room!: Room;

    @Column({ name: "roomId", type: "integer", nullable: true })
    roomId?: number;

    @Column({ name: "guest_house_id", type: "integer", nullable: true })
    guest_house_id?: number;

    @ManyToOne(() => GuestHouseDetails, { nullable: true, onDelete: "SET NULL" })
    @JoinColumn({ name: "guest_house_id" })
    guestHouse?: GuestHouseDetails;

    @Column("date")
    checkInDate!: string;

    @Column("date")
    checkOutDate!: string;

    @Column()
    guests!: number;

    @Column("decimal", { precision: 10, scale: 2 })
    totalAmount!: number;

    @Column({ type: "varchar", default: "pending" })
    paymentStatus!: "pending" | "paid" | "cancelled" | "refunded";

    @Column({ type: "varchar", default: "confirmed" })
    bookingStatus!: "confirmed" | "checked-in" | "checked-out" | "cancelled";

    @Column({ name: "paid_at", type: "datetime", nullable: true })
    paid_at?: Date;

    @Column({ name: "payment_marked_by", type: "integer", nullable: true })
    payment_marked_by?: number;

    @Column({ name: "payment_mode", type: "varchar", nullable: true })
    payment_mode?: "Cash" | "UPI" | "Card" | "Bank Transfer" | string;

    @Column({ nullable: true })
    razorpayOrderId?: string;

    @Column({ nullable: true })
    razorpayPaymentId?: string;

    @OneToMany(() => GuestInfo, (guest) => guest.booking, { cascade: true })
    additionalGuests?: GuestInfo[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
