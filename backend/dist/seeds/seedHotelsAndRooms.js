"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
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
exports.seedHotelsAndRooms = void 0;
const data_source_1 = require("../data-source");
const GuestHouseDetails_1 = require("../entities/GuestHouseDetails");
const Room_1 = require("../entities/Room");
const Booking_1 = require("../entities/Booking");
const User_1 = require("../entities/User");
const bcrypt = __importStar(require("bcrypt"));
function seedHotelsAndRooms() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log("🌱 Starting Hotels, Rooms & Bookings Seed...");
        if (!data_source_1.AppDataSource.isInitialized) {
            yield data_source_1.AppDataSource.initialize();
        }
        const guestHouseRepo = data_source_1.AppDataSource.getRepository(GuestHouseDetails_1.GuestHouseDetails);
        const roomRepo = data_source_1.AppDataSource.getRepository(Room_1.Room);
        const bookingRepo = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
        const userRepo = data_source_1.AppDataSource.getRepository(User_1.User);
        // Create or find default admin user
        const defaultPasswordHash = yield bcrypt.hash("admin123", 10);
        let adminUser = yield userRepo.findOne({ where: { email: "admin@addyhotel.com" } });
        if (!adminUser) {
            adminUser = userRepo.create({
                firstName: "Super",
                lastName: "Admin",
                email: "admin@addyhotel.com",
                phone: "+91 99999 88888",
                role: "admin",
                password: defaultPasswordHash
            });
            yield userRepo.save(adminUser);
        }
        else if (!adminUser.password) {
            adminUser.password = defaultPasswordHash;
            yield userRepo.save(adminUser);
        }
        // 1. Hotel definitions
        const hotelsData = [
            {
                hotel_name: "Maa Bandi Guest House - Gokul",
                property_type: "Guest House",
                description: "Peaceful spiritual guest house nestled along the sacred Yamuna ghats in Gokul, ideal for yatris and families seeking tranquility.",
                address_line: "Main Parikrama Marg, Near Gokul Temple",
                city: "Gokul, Mathura",
                state: "Uttar Pradesh",
                pincode: "281303",
                latitude: 27.4421,
                longitude: 77.7183,
                contact_phone: "+91 98765 43210",
                contact_email: "gokul@addyhotel.com",
                check_in_time: "12:00 PM",
                check_out_time: "11:00 AM",
                has_ac: true,
                has_parking: true,
                has_wifi: true,
                has_breakfast: true,
                has_power_backup: true,
                has_geyser: true,
                has_tv: true,
                has_lift: false,
                other_amenities: JSON.stringify(["Room Service", "Temple Shuttle", "Pure Veg Canteen"]),
                status: "Active",
                cover_image_url: "/images/guest_house/img_8480.jpg",
                created_by: adminUser.id,
                rooms: [
                    { roomNumber: "101", room_category: "Deluxe", capacity: 2, price_per_night: 2200, has_ac: true, bed_type: "Double", floor: 1, room_status: "Available" },
                    { roomNumber: "102", room_category: "Deluxe", capacity: 2, price_per_night: 2200, has_ac: true, bed_type: "Double", floor: 1, room_status: "Occupied" },
                    { roomNumber: "103", room_category: "Double", capacity: 2, price_per_night: 1500, has_ac: false, bed_type: "Queen", floor: 1, room_status: "Available" },
                    { roomNumber: "104", room_category: "Double", capacity: 2, price_per_night: 1500, has_ac: false, bed_type: "Queen", floor: 1, room_status: "Cleaning" },
                    { roomNumber: "105", room_category: "Single", capacity: 1, price_per_night: 1000, has_ac: false, bed_type: "Single", floor: 1, room_status: "Available" },
                    { roomNumber: "201", room_category: "Suite", capacity: 3, price_per_night: 3500, has_ac: true, bed_type: "King", floor: 2, room_status: "Available" },
                    { roomNumber: "202", room_category: "Suite", capacity: 3, price_per_night: 3500, has_ac: true, bed_type: "King", floor: 2, room_status: "Maintenance" },
                    { roomNumber: "203", room_category: "Family", capacity: 5, price_per_night: 4200, has_ac: true, bed_type: "2 Double Beds", floor: 2, room_status: "Available" },
                    { roomNumber: "204", room_category: "Dormitory", capacity: 8, price_per_night: 600, has_ac: false, bed_type: "Bunk Beds", floor: 2, room_status: "Available" },
                ]
            },
            {
                hotel_name: "Mathura Heritage Haveli",
                property_type: "Hotel",
                description: "Regal Rajasthani-style heritage hotel in the heart of Mathura with spacious air-conditioned suites and rooftop dining.",
                address_line: "Civil Lines, Near Mathura Junction",
                city: "Mathura",
                state: "Uttar Pradesh",
                pincode: "281001",
                latitude: 27.4924,
                longitude: 77.6737,
                contact_phone: "+91 98765 11223",
                contact_email: "mathura@addyhotel.com",
                check_in_time: "01:00 PM",
                check_out_time: "11:00 AM",
                has_ac: true,
                has_parking: true,
                has_wifi: true,
                has_breakfast: true,
                has_power_backup: true,
                has_geyser: true,
                has_tv: true,
                has_lift: true,
                other_amenities: JSON.stringify(["Rooftop Restaurant", "Valet Parking", "Doctor on Call"]),
                status: "Active",
                cover_image_url: "/images/guest_house/img_8485.jpg",
                created_by: adminUser.id,
                rooms: [
                    { roomNumber: "301", room_category: "Deluxe", capacity: 2, price_per_night: 2600, has_ac: true, bed_type: "King", floor: 3, room_status: "Available" },
                    { roomNumber: "302", room_category: "Deluxe", capacity: 2, price_per_night: 2600, has_ac: true, bed_type: "King", floor: 3, room_status: "Occupied" },
                    { roomNumber: "303", room_category: "Single", capacity: 1, price_per_night: 1300, has_ac: true, bed_type: "Single", floor: 3, room_status: "Available" },
                    { roomNumber: "304", room_category: "Double", capacity: 2, price_per_night: 1800, has_ac: true, bed_type: "Double", floor: 3, room_status: "Available" },
                    { roomNumber: "305", room_category: "Double", capacity: 2, price_per_night: 1800, has_ac: false, bed_type: "Double", floor: 3, room_status: "Cleaning" },
                    { roomNumber: "401", room_category: "Suite", capacity: 4, price_per_night: 4200, has_ac: true, bed_type: "King + Sofa Bed", floor: 4, room_status: "Occupied" },
                    { roomNumber: "402", room_category: "Suite", capacity: 4, price_per_night: 4200, has_ac: true, bed_type: "King + Sofa Bed", floor: 4, room_status: "Available" },
                    { roomNumber: "403", room_category: "Family", capacity: 6, price_per_night: 4800, has_ac: true, bed_type: "3 Double Beds", floor: 4, room_status: "Available" },
                    { roomNumber: "404", room_category: "Dormitory", capacity: 10, price_per_night: 750, has_ac: true, bed_type: "Bunk Beds", floor: 4, room_status: "Blocked" },
                ]
            },
            {
                hotel_name: "Vrindavan Riverside Inn",
                property_type: "Guest House",
                description: "Charming boutique riverside retreat minutes from Prem Mandir and Banke Bihari Temple, offering serene spiritual ambience.",
                address_line: "Kesi Ghat Road, Raman Reti",
                city: "Vrindavan",
                state: "Uttar Pradesh",
                pincode: "281121",
                latitude: 27.5815,
                longitude: 77.6978,
                contact_phone: "+91 98765 99887",
                contact_email: "vrindavan@addyhotel.com",
                check_in_time: "12:00 PM",
                check_out_time: "10:00 AM",
                has_ac: true,
                has_parking: true,
                has_wifi: true,
                has_breakfast: true,
                has_power_backup: true,
                has_geyser: true,
                has_tv: true,
                has_lift: false,
                other_amenities: JSON.stringify(["River View Terrace", "Satsang Hall", "Ayurvedic Kitchen"]),
                status: "Active",
                cover_image_url: "/images/guest_house/img_8490.jpg",
                created_by: adminUser.id,
                rooms: [
                    { roomNumber: "501", room_category: "Deluxe", capacity: 2, price_per_night: 2400, has_ac: true, bed_type: "Queen", floor: 1, room_status: "Available" },
                    { roomNumber: "502", room_category: "Deluxe", capacity: 2, price_per_night: 2400, has_ac: true, bed_type: "Queen", floor: 1, room_status: "Occupied" },
                    { roomNumber: "503", room_category: "Single", capacity: 1, price_per_night: 1100, has_ac: false, bed_type: "Single", floor: 1, room_status: "Available" },
                    { roomNumber: "504", room_category: "Double", capacity: 2, price_per_night: 1600, has_ac: true, bed_type: "Double", floor: 1, room_status: "Available" },
                    { roomNumber: "505", room_category: "Double", capacity: 2, price_per_night: 1600, has_ac: false, bed_type: "Double", floor: 1, room_status: "Maintenance" },
                    { roomNumber: "601", room_category: "Suite", capacity: 3, price_per_night: 3800, has_ac: true, bed_type: "King", floor: 2, room_status: "Available" },
                    { roomNumber: "602", room_category: "Suite", capacity: 3, price_per_night: 3800, has_ac: true, bed_type: "King", floor: 2, room_status: "Available" },
                    { roomNumber: "603", room_category: "Family", capacity: 5, price_per_night: 4200, has_ac: true, bed_type: "2 Double Beds", floor: 2, room_status: "Occupied" },
                    { roomNumber: "604", room_category: "Dormitory", capacity: 8, price_per_night: 650, has_ac: false, bed_type: "Bunk Beds", floor: 2, room_status: "Available" },
                ]
            }
        ];
        const seededRooms = [];
        // Save hotels & rooms inside transactions
        for (const hData of hotelsData) {
            let hotel = yield guestHouseRepo.findOne({ where: { hotel_name: hData.hotel_name, city: hData.city } });
            if (!hotel) {
                hotel = guestHouseRepo.create({
                    hotel_name: hData.hotel_name,
                    property_type: hData.property_type,
                    description: hData.description,
                    address_line: hData.address_line,
                    city: hData.city,
                    state: hData.state,
                    pincode: hData.pincode,
                    latitude: hData.latitude,
                    longitude: hData.longitude,
                    contact_phone: hData.contact_phone,
                    contact_email: hData.contact_email,
                    check_in_time: hData.check_in_time,
                    check_out_time: hData.check_out_time,
                    has_ac: hData.has_ac,
                    has_parking: hData.has_parking,
                    has_wifi: hData.has_wifi,
                    has_breakfast: hData.has_breakfast,
                    has_power_backup: hData.has_power_backup,
                    has_geyser: hData.has_geyser,
                    has_tv: hData.has_tv,
                    has_lift: hData.has_lift,
                    other_amenities: hData.other_amenities,
                    status: hData.status,
                    cover_image_url: hData.cover_image_url,
                    created_by: adminUser.id
                });
                hotel = yield guestHouseRepo.save(hotel);
                console.log(`✅ Seeded Hotel: "${hotel.hotel_name}" (ID: ${hotel.id})`);
            }
            // Rooms for this hotel
            for (const r of hData.rooms) {
                let room = yield roomRepo.findOne({ where: { roomNumber: r.roomNumber, guest_house_id: hotel.id } });
                if (!room) {
                    // Also check if room exists without guest_house_id
                    room = yield roomRepo.findOne({ where: { roomNumber: r.roomNumber } });
                }
                const targetCatId = (r.room_category === "Dormitory" || r.capacity >= 8 || r.roomNumber.toLowerCase().includes("hall")) ? 3 : (r.has_ac ? 1 : 2);
                if (!room) {
                    room = roomRepo.create({
                        roomNumber: r.roomNumber,
                        guest_house_id: hotel.id,
                        categoryId: targetCatId,
                        room_category: r.room_category,
                        capacity: r.capacity,
                        price_per_night: r.price_per_night,
                        has_ac: r.has_ac,
                        bed_type: r.bed_type,
                        floor: r.floor,
                        room_status: r.room_status,
                        status: (r.room_status.toLowerCase() === "occupied" ? "booked" : (r.room_status.toLowerCase() === "maintenance" ? "maintenance" : "available")),
                        description: `${r.room_category} room on Floor ${r.floor}`
                    });
                }
                else {
                    room.guest_house_id = hotel.id;
                    room.categoryId = targetCatId;
                    room.room_category = r.room_category;
                    room.capacity = r.capacity;
                    room.price_per_night = r.price_per_night;
                    room.has_ac = r.has_ac;
                    room.bed_type = r.bed_type;
                    room.floor = r.floor;
                    room.room_status = r.room_status;
                }
                const savedRoom = yield roomRepo.save(room);
                seededRooms.push(savedRoom);
            }
        }
        console.log(`✅ Total ${seededRooms.length} rooms linked to guest houses.`);
        // 2. Sample Guests and Bookings (Mix of Pending and Paid)
        const guestProfiles = [
            { firstName: "Ramesh", lastName: "Sharma", email: "ramesh.sharma@example.com", phone: "+91 98765 21001", idType: "Aadhaar Card", idNumber: "4521-8890-1234" },
            { firstName: "Priya", lastName: "Patel", email: "priya.patel@example.com", phone: "+91 98765 21002", idType: "PAN Card", idNumber: "ABCDE1234F" },
            { firstName: "Amit", lastName: "Verma", email: "amit.verma@example.com", phone: "+91 98765 21003", idType: "Passport", idNumber: "Z9876543" },
            { firstName: "Sunita", lastName: "Rao", email: "sunita.rao@example.com", phone: "+91 98765 21004", idType: "Driving License", idNumber: "DL-0420210099" },
            { firstName: "Vikram", lastName: "Singh", email: "vikram.singh@example.com", phone: "+91 98765 21005", idType: "Voter ID", idNumber: "UP/28/104/0029" },
            { firstName: "Neha", lastName: "Gupta", email: "neha.gupta@example.com", phone: "+91 98765 21006", idType: "Aadhaar Card", idNumber: "7812-4433-9081" }
        ];
        const today = new Date();
        const formatDate = (d) => {
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, "0");
            const day = String(d.getDate()).padStart(2, "0");
            return `${y}-${m}-${day}`;
        };
        const dToday = formatDate(today);
        const dTomorrow = formatDate(new Date(today.getTime() + 86400000));
        const dDayAfter = formatDate(new Date(today.getTime() + 2 * 86400000));
        const dYesterday = formatDate(new Date(today.getTime() - 86400000));
        const dTwoDaysAgo = formatDate(new Date(today.getTime() - 2 * 86400000));
        const dThreeDaysAgo = formatDate(new Date(today.getTime() - 3 * 86400000));
        const sampleBookingsData = [
            // 1. Paid - UPI
            {
                guestIndex: 0,
                roomNumber: "102",
                hotelName: "Maa Bandi Guest House - Gokul",
                checkInDate: dToday,
                checkOutDate: dDayAfter,
                guests: 2,
                totalAmount: 4400,
                paymentStatus: "paid",
                paid_at: new Date(today.getTime() - 86400000),
                payment_mode: "UPI",
                razorpayPaymentId: "pay_UPI_MBGH102_01"
            },
            // 2. Pending - Manual Booking
            {
                guestIndex: 1,
                roomNumber: "104",
                hotelName: "Maa Bandi Guest House - Gokul",
                checkInDate: dTomorrow,
                checkOutDate: dDayAfter,
                guests: 2,
                totalAmount: 3000,
                paymentStatus: "pending",
                paid_at: null,
                payment_mode: null,
                razorpayPaymentId: null
            },
            // 3. Pending - Manual Booking
            {
                guestIndex: 2,
                roomNumber: "302",
                hotelName: "Mathura Heritage Haveli",
                checkInDate: dToday,
                checkOutDate: dTomorrow,
                guests: 2,
                totalAmount: 5200,
                paymentStatus: "pending",
                paid_at: null,
                payment_mode: null,
                razorpayPaymentId: null
            },
            // 4. Paid - Card
            {
                guestIndex: 3,
                roomNumber: "401",
                hotelName: "Mathura Heritage Haveli",
                checkInDate: dYesterday,
                checkOutDate: dTomorrow,
                guests: 4,
                totalAmount: 8400,
                paymentStatus: "paid",
                paid_at: new Date(today.getTime() - 86400000),
                payment_mode: "Card",
                razorpayPaymentId: "pay_CARD_MHH401_88"
            },
            // 5. Pending - Manual Booking
            {
                guestIndex: 4,
                roomNumber: "502",
                hotelName: "Vrindavan Riverside Inn",
                checkInDate: dToday,
                checkOutDate: dDayAfter,
                guests: 2,
                totalAmount: 4800,
                paymentStatus: "pending",
                paid_at: null,
                payment_mode: null,
                razorpayPaymentId: null
            },
            // 6. Paid - Cash
            {
                guestIndex: 5,
                roomNumber: "603",
                hotelName: "Vrindavan Riverside Inn",
                checkInDate: dThreeDaysAgo,
                checkOutDate: dYesterday,
                guests: 4,
                totalAmount: 8400,
                paymentStatus: "paid",
                paid_at: new Date(today.getTime() - 2 * 86400000),
                payment_mode: "Cash",
                razorpayPaymentId: "REC-CASH-VRI603"
            }
        ];
        for (let i = 0; i < sampleBookingsData.length; i++) {
            const bData = sampleBookingsData[i];
            const gInfo = guestProfiles[bData.guestIndex];
            // Ensure user exists
            let user = yield userRepo.findOne({ where: { email: gInfo.email } });
            if (!user) {
                user = userRepo.create({
                    firstName: gInfo.firstName,
                    lastName: gInfo.lastName,
                    email: gInfo.email,
                    phone: gInfo.phone,
                    idType: gInfo.idType,
                    idNumber: gInfo.idNumber,
                    role: "guest"
                });
                user = yield userRepo.save(user);
            }
            const room = yield roomRepo.findOne({ where: { roomNumber: bData.roomNumber } });
            if (!room)
                continue;
            const ref = `BKG-${bData.roomNumber}-${1000 + i}`;
            let booking = yield bookingRepo.findOne({ where: { bookingReference: ref } });
            if (!booking) {
                booking = bookingRepo.create({
                    bookingReference: ref,
                    user: user,
                    room: room,
                    checkInDate: bData.checkInDate,
                    checkOutDate: bData.checkOutDate,
                    guests: bData.guests,
                    totalAmount: bData.totalAmount,
                    paymentStatus: bData.paymentStatus,
                    paid_at: bData.paid_at || undefined,
                    payment_mode: bData.payment_mode || undefined,
                    payment_marked_by: bData.paymentStatus === "paid" ? adminUser.id : undefined,
                    razorpayPaymentId: bData.razorpayPaymentId || undefined,
                    razorpayOrderId: `order_seed_${1000 + i}`
                });
                yield bookingRepo.save(booking);
                console.log(`✅ Seeded Booking: ${ref} (${bData.paymentStatus.toUpperCase()}, ₹${bData.totalAmount})`);
            }
        }
        console.log("🎉 Seed finished successfully!");
    });
}
exports.seedHotelsAndRooms = seedHotelsAndRooms;
// Self-execute if run directly
if (require.main === module) {
    seedHotelsAndRooms().then(() => {
        process.exit(0);
    }).catch(err => {
        console.error("Seed error:", err);
        process.exit(1);
    });
}
