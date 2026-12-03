import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from "typeorm";
import { Booking } from "./Booking";
import { GuestInfo } from "./GuestInfo";

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    firstName!: string;

    @Column()
    lastName!: string;

    @Column({ unique: true })
    email!: string;

    @Column({ unique: true })
    phone!: string;

    @Column({ nullable: true })
    idType?: string; // Lead guest ID type e.g. 'Aadhaar Card', 'Passport'

    @Column({ nullable: true })
    idNumber?: string; // Lead guest ID number

    @Column({ type: "varchar", default: "guest" })
    role!: "admin" | "super_admin" | "sub_admin" | "guest";

    @Column({ nullable: true })
    subAdminRole?: string; // e.g. 'Manager', 'Receptionist', 'Housekeeping', 'Property Admin'

    @Column({ nullable: true })
    permissions?: string; // JSON string of permissions e.g. '["view_dashboard","change_room_status"]'

    @Column({ nullable: true })
    password?: string;

    @Column({ nullable: true })
    otpSecret?: string; // Storing hashed OTP

    @Column({ nullable: true })
    otpExpiry?: Date;

    @OneToMany(() => Booking, (booking) => booking.user)
    bookings!: Booking[];

    @OneToMany(() => GuestInfo, (guest) => guest.user, { cascade: true })
    guests!: GuestInfo[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
