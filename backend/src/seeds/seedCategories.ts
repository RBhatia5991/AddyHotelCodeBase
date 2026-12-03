import { AppDataSource } from "../data-source";
import { RoomCategory } from "../entities/RoomCategory";
import { Room } from "../entities/Room";
import { User } from "../entities/User";
import { Booking } from "../entities/Booking";

const categoriesData = [
    {
        id: 1,
        name: "ac",
        description: "Climate-controlled rooms with modern split AC, plush bedding, and premium amenities",
        capacity: 2,
        baseRate: 2200.00,
        amenities: ["Split AC", "Free Wi-Fi", "Attached Bath", "24/7 Hot Water", "LED TV"],
        images: [
            "/images/guest_house/img_8481.jpg",
            "/images/guest_house/img_8482.jpg"
        ]
    },
    {
        id: 2,
        name: "non-ac",
        description: "Clean, airy, and budget-friendly rooms with personal air coolers and high-speed ceiling fans",
        capacity: 2,
        baseRate: 1200.00,
        amenities: ["Air Cooler & Fan", "Attached Bath", "Free Wi-Fi", "Daily Housekeeping", "24/7 Water"],
        images: [
            "/images/guest_house/img_8483.jpg",
            "/images/guest_house/img_8484.jpg"
        ]
    },
    {
        id: 3,
        name: "hall",
        description: "Spacious community halls & dormitories ideal for yatris, pilgrimage groups, and large family stays",
        capacity: 15,
        baseRate: 500.00,
        amenities: ["Individual Bedding", "Locker Facility", "Multiple Washrooms", "24/7 Water Supply", "High-Speed Wi-Fi", "CCTV Security"],
        images: [
            "/images/guest_house/img_8486.jpg",
            "/images/guest_house/img_8487.jpg"
        ]
    }
];

const sampleRooms = [
    // AC Rooms
    { roomNumber: "101", categoryName: "ac", status: "available" as const },
    { roomNumber: "102", categoryName: "ac", status: "available" as const },
    { roomNumber: "103", categoryName: "ac", status: "booked" as const },
    { roomNumber: "104", categoryName: "ac", status: "available" as const },

    // Non AC Rooms
    { roomNumber: "201", categoryName: "non-ac", status: "available" as const },
    { roomNumber: "202", categoryName: "non-ac", status: "available" as const },
    { roomNumber: "203", categoryName: "non-ac", status: "maintenance" as const },
    { roomNumber: "204", categoryName: "non-ac", status: "available" as const },

    // Hall
    { roomNumber: "Hall A - Ground Floor", categoryName: "hall", status: "available" as const },
    { roomNumber: "Hall B - First Floor", categoryName: "hall", status: "available" as const }
];

async function seedData() {
    try {
        await AppDataSource.initialize();
        const categoryRepo = AppDataSource.getRepository(RoomCategory);
        const roomRepo = AppDataSource.getRepository(Room);
        const userRepo = AppDataSource.getRepository(User);
        const bookingRepo = AppDataSource.getRepository(Booking);

        // 1. Seed Categories
        const categoryMap = new Map<string, RoomCategory>();
        for (const data of categoriesData) {
            let category = await categoryRepo.findOne({ where: { name: data.name } });
            if (!category) {
                category = categoryRepo.create(data);
                category = await categoryRepo.save(category);
                console.log(`Created room category: ${data.name}`);
            } else {
                console.log(`Room category already exists: ${data.name}`);
            }
            categoryMap.set(data.name, category);
        }

        // 2. Seed Rooms
        const roomMap = new Map<string, Room>();
        for (const r of sampleRooms) {
            const category = categoryMap.get(r.categoryName);
            if (!category) continue;

            let room = await roomRepo.findOne({ where: { roomNumber: r.roomNumber } });
            if (!room) {
                room = roomRepo.create({
                    roomNumber: r.roomNumber,
                    status: r.status,
                    category: category
                });
                room = await roomRepo.save(room);
                console.log(`Created room: ${r.roomNumber} (${r.categoryName})`);
            } else {
                console.log(`Room already exists: ${r.roomNumber}`);
            }
            roomMap.set(r.roomNumber, room);
        }

        // 3. Seed Admin and Guest Users
        let adminUser = await userRepo.findOne({ where: { email: "admin@addyhotel.com" } });
        if (!adminUser) {
            adminUser = userRepo.create({
                firstName: "Hotel",
                lastName: "Admin",
                email: "admin@addyhotel.com",
                phone: "+919876543210",
                role: "admin"
            });
            adminUser = await userRepo.save(adminUser);
            console.log("Created Admin User: admin@addyhotel.com (role: admin)");
        }

        let guestUser = await userRepo.findOne({ where: { email: "guest@example.com" } });
        if (!guestUser) {
            guestUser = userRepo.create({
                firstName: "Rahul",
                lastName: "Sharma",
                email: "guest@example.com",
                phone: "+919876543211",
                role: "guest"
            });
            guestUser = await userRepo.save(guestUser);
            console.log("Created Guest User: guest@example.com (role: guest)");
        }

        // 4. Seed Sample Bookings
        const existingBooking = await bookingRepo.findOne({ where: { bookingReference: "BKG-1710001" } });
        if (!existingBooking) {
            const room103 = roomMap.get("103") || (await roomRepo.findOne({ where: { roomNumber: "103" } }));
            if (room103 && guestUser) {
                const booking1 = bookingRepo.create({
                    bookingReference: "BKG-1710001",
                    user: guestUser,
                    room: room103,
                    checkInDate: "2026-11-01",
                    checkOutDate: "2026-11-03",
                    guests: 2,
                    totalAmount: 4400.00,
                    paymentStatus: "paid",
                    razorpayOrderId: "order_mock_001",
                    razorpayPaymentId: "pay_mock_001"
                });
                await bookingRepo.save(booking1);
                console.log("Created sample booking: BKG-1710001");
            }

            const room201 = roomMap.get("201") || (await roomRepo.findOne({ where: { roomNumber: "201" } }));
            if (room201 && guestUser) {
                const booking2 = bookingRepo.create({
                    bookingReference: "BKG-1710002",
                    user: guestUser,
                    room: room201,
                    checkInDate: "2026-11-05",
                    checkOutDate: "2026-11-07",
                    guests: 2,
                    totalAmount: 2400.00,
                    paymentStatus: "pending",
                    razorpayOrderId: "order_mock_002"
                });
                await bookingRepo.save(booking2);
                console.log("Created sample booking: BKG-1710002");
            }
        }

        console.log("All seeding completed successfully.");
        await AppDataSource.destroy();
        process.exit(0);
    } catch (error) {
        console.error("Error during seeding:", error);
        process.exit(1);
    }
}

seedData();
