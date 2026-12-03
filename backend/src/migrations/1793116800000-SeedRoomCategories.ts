import { MigrationInterface, QueryRunner } from "typeorm";

export class SeedRoomCategories1793116800000 implements MigrationInterface {
    name = 'SeedRoomCategories1793116800000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            INSERT INTO "room_category" ("id", "name", "description", "capacity", "baseRate", "amenities", "images")
            VALUES 
            (
                1,
                'ac',
                'Climate-controlled rooms with modern split AC, plush bedding, and premium amenities',
                2,
                2200.00,
                'Split AC,Free Wi-Fi,Attached Bath,24/7 Hot Water,LED TV',
                'https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=800&auto=format&fit=crop,https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=800&auto=format&fit=crop'
            ),
            (
                2,
                'non-ac',
                'Clean, airy, and budget-friendly rooms with personal air coolers and high-speed ceiling fans',
                2,
                1200.00,
                'Air Cooler & Fan,Attached Bath,Free Wi-Fi,Daily Housekeeping,24/7 Water',
                'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?q=80&w=800&auto=format&fit=crop,https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=800&auto=format&fit=crop'
            ),
            (
                3,
                'hall',
                'Spacious community halls & dormitories ideal for yatris, pilgrimage groups, and large family stays',
                15,
                500.00,
                'Individual Bedding,Locker Facility,Multiple Washrooms,24/7 Water Supply,High-Speed Wi-Fi,CCTV Security',
                'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=80&w=800&auto=format&fit=crop'
            )
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DELETE FROM "room_category" WHERE "name" IN ('ac', 'non-ac', 'hall');
        `);
    }
}
