"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const data_source_1 = require("../data-source");
const RoomCategory_1 = require("../entities/RoomCategory");
const Room_1 = require("../entities/Room");
const User_1 = require("../entities/User");
const Booking_1 = require("../entities/Booking");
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
    { roomNumber: "101", categoryName: "ac", status: "available" },
    { roomNumber: "102", categoryName: "ac", status: "available" },
    { roomNumber: "103", categoryName: "ac", status: "booked" },
    { roomNumber: "104", categoryName: "ac", status: "available" },
    // Non AC Rooms
    { roomNumber: "201", categoryName: "non-ac", status: "available" },
    { roomNumber: "202", categoryName: "non-ac", status: "available" },
    { roomNumber: "203", categoryName: "non-ac", status: "maintenance" },
    { roomNumber: "204", categoryName: "non-ac", status: "available" },
    // Hall
    { roomNumber: "Hall A - Ground Floor", categoryName: "hall", status: "available" },
    { roomNumber: "Hall B - First Floor", categoryName: "hall", status: "available" }
];
function seedData() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            yield data_source_1.AppDataSource.initialize();
            const categoryRepo = data_source_1.AppDataSource.getRepository(RoomCategory_1.RoomCategory);
            const roomRepo = data_source_1.AppDataSource.getRepository(Room_1.Room);
            const userRepo = data_source_1.AppDataSource.getRepository(User_1.User);
            const bookingRepo = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
            // 1. Seed Categories
            const categoryMap = new Map();
            for (const data of categoriesData) {
                let category = yield categoryRepo.findOne({ where: { name: data.name } });
                if (!category) {
                    category = categoryRepo.create(data);
                    category = yield categoryRepo.save(category);
                    console.log(`Created room category: ${data.name}`);
                }
                else {
                    console.log(`Room category already exists: ${data.name}`);
                }
                categoryMap.set(data.name, category);
            }
            // 2. Seed Rooms
            const roomMap = new Map();
            for (const r of sampleRooms) {
                const category = categoryMap.get(r.categoryName);
                if (!category)
                    continue;
                let room = yield roomRepo.findOne({ where: { roomNumber: r.roomNumber } });
                if (!room) {
                    room = roomRepo.create({
                        roomNumber: r.roomNumber,
                        status: r.status,
                        category: category
                    });
                    room = yield roomRepo.save(room);
                    console.log(`Created room: ${r.roomNumber} (${r.categoryName})`);
                }
                else {
                    console.log(`Room already exists: ${r.roomNumber}`);
                }
                roomMap.set(r.roomNumber, room);
            }
            // 3. Seed Admin and Guest Users
            let adminUser = yield userRepo.findOne({ where: { email: "admin@addyhotel.com" } });
            if (!adminUser) {
                adminUser = userRepo.create({
                    firstName: "Hotel",
                    lastName: "Admin",
                    email: "admin@addyhotel.com",
                    phone: "+919876543210",
                    role: "admin"
                });
                adminUser = yield userRepo.save(adminUser);
                console.log("Created Admin User: admin@addyhotel.com (role: admin)");
            }
            let guestUser = yield userRepo.findOne({ where: { email: "guest@example.com" } });
            if (!guestUser) {
                guestUser = userRepo.create({
                    firstName: "Rahul",
                    lastName: "Sharma",
                    email: "guest@example.com",
                    phone: "+919876543211",
                    role: "guest"
                });
                guestUser = yield userRepo.save(guestUser);
                console.log("Created Guest User: guest@example.com (role: guest)");
            }
            // 4. Seed Sample Bookings
            const existingBooking = yield bookingRepo.findOne({ where: { bookingReference: "BKG-1710001" } });
            if (!existingBooking) {
                const room103 = roomMap.get("103") || (yield roomRepo.findOne({ where: { roomNumber: "103" } }));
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
                    yield bookingRepo.save(booking1);
                    console.log("Created sample booking: BKG-1710001");
                }
                const room201 = roomMap.get("201") || (yield roomRepo.findOne({ where: { roomNumber: "201" } }));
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
                    yield bookingRepo.save(booking2);
                    console.log("Created sample booking: BKG-1710002");
                }
            }
            console.log("All seeding completed successfully.");
            yield data_source_1.AppDataSource.destroy();
            process.exit(0);
        }
        catch (error) {
            console.error("Error during seeding:", error);
            process.exit(1);
        }
    });
}
seedData();
