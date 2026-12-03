import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity("audit_log")
export class AuditLog {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "varchar", length: 100 })
    entity!: string;

    @Column({ name: "entity_id", type: "varchar", length: 100 })
    entity_id!: string;

    @Column({ type: "varchar", length: 50 })
    action!: string;

    @Column({ name: "old_value", type: "text", nullable: true })
    old_value?: string;

    @Column({ name: "new_value", type: "text", nullable: true })
    new_value?: string;

    @Column({ name: "changed_by", type: "varchar", length: 150 })
    changed_by!: string;

    @CreateDateColumn({ name: "changed_at" })
    changed_at!: Date;
}
