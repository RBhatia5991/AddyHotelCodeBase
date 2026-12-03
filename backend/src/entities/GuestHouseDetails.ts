import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from "typeorm";
import { Room } from "./Room";

@Entity("m_guest_house_details")
export class GuestHouseDetails {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ name: "hotel_name", type: "varchar", length: 255 })
    hotel_name!: string;

    @Column({ name: "property_type", type: "varchar", default: "Guest House" })
    property_type!: "Guest House" | "Hotel";

    @Column({ type: "text", nullable: true })
    description?: string;

    @Column({ name: "address_line", type: "varchar", nullable: true })
    address_line?: string;

    @Column({ type: "varchar", length: 100 })
    city!: string;

    @Column({ type: "varchar", length: 100 })
    state!: string;

    @Column({ type: "varchar", length: 20 })
    pincode!: string;

    @Column({ type: "real", nullable: true })
    latitude?: number;

    @Column({ type: "real", nullable: true })
    longitude?: number;

    @Column({ name: "contact_phone", type: "varchar", length: 50 })
    contact_phone!: string;

    @Column({ name: "contact_email", type: "varchar", length: 150 })
    contact_email!: string;

    @Column({ name: "check_in_time", type: "varchar", default: "12:00 PM" })
    check_in_time!: string;

    @Column({ name: "check_out_time", type: "varchar", default: "11:00 AM" })
    check_out_time!: string;

    @Column({ name: "has_ac", type: "boolean", default: false })
    has_ac!: boolean;

    @Column({ name: "has_parking", type: "boolean", default: false })
    has_parking!: boolean;

    @Column({ name: "has_wifi", type: "boolean", default: false })
    has_wifi!: boolean;

    @Column({ name: "has_breakfast", type: "boolean", default: false })
    has_breakfast!: boolean;

    @Column({ name: "has_power_backup", type: "boolean", default: false })
    has_power_backup!: boolean;

    @Column({ name: "has_geyser", type: "boolean", default: false })
    has_geyser!: boolean;

    @Column({ name: "has_tv", type: "boolean", default: false })
    has_tv!: boolean;

    @Column({ name: "has_lift", type: "boolean", default: false })
    has_lift!: boolean;

    @Column({ name: "other_amenities", type: "text", nullable: true })
    other_amenities?: string;

    @Column({ type: "varchar", default: "Active" })
    status!: "Active" | "Inactive" | "Under Maintenance";

    @Column({ name: "cover_image_url", type: "varchar", length: 500, nullable: true })
    cover_image_url?: string;

    @Column({ name: "created_by", type: "integer", nullable: true })
    created_by?: number;

    @CreateDateColumn({ name: "created_at" })
    created_at!: Date;

    @UpdateDateColumn({ name: "updated_at" })
    updated_at!: Date;

    @OneToMany(() => Room, (room) => room.guestHouse, { cascade: true })
    rooms!: Room[];
}
