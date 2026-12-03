import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { User } from "./User";
import { GuestHouseDetails } from "./GuestHouseDetails";

@Entity("sub_admin_assignments")
export class SubAdminAssignment {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ name: "user_id", type: "integer" })
    userId!: number;

    @Column({ name: "guest_house_id", type: "integer" })
    guestHouseId!: number;

    @ManyToOne(() => User, { onDelete: "CASCADE" })
    @JoinColumn({ name: "user_id" })
    user!: User;

    @ManyToOne(() => GuestHouseDetails, { onDelete: "CASCADE" })
    @JoinColumn({ name: "guest_house_id" })
    guestHouse!: GuestHouseDetails;

    @CreateDateColumn({ name: "created_at" })
    createdAt!: Date;

    @UpdateDateColumn({ name: "updated_at" })
    updatedAt!: Date;
}
