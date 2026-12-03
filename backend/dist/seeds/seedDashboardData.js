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
exports.runDashboardSeed = void 0;
const data_source_1 = require("../data-source");
const GuestHouseDetails_1 = require("../entities/GuestHouseDetails");
const Room_1 = require("../entities/Room");
const RoomCategory_1 = require("../entities/RoomCategory");
const Booking_1 = require("../entities/Booking");
const User_1 = require("../entities/User");
const SubAdminAssignment_1 = require("../entities/SubAdminAssignment");
const bcrypt = __importStar(require("bcrypt"));
function runDashboardSeed() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log("Starting Dashboard and Role-Based RBAC database seed...");
        if (!data_source_1.AppDataSource.isInitialized) {
            yield data_source_1.AppDataSource.initialize();
        }
        const ghRepo = data_source_1.AppDataSource.getRepository(GuestHouseDetails_1.GuestHouseDetails);
        const roomRepo = data_source_1.AppDataSource.getRepository(Room_1.Room);
        const catRepo = data_source_1.AppDataSource.getRepository(RoomCategory_1.RoomCategory);
        const bookingRepo = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
        const userRepo = data_source_1.AppDataSource.getRepository(User_1.User);
        const assignRepo = data_source_1.AppDataSource.getRepository(SubAdminAssignment_1.SubAdminAssignment);
        // 1. Ensure Room Categories
        let acCategory = yield catRepo.findOneBy({ name: "AC Deluxe" });
        if (!acCategory) {
            acCategory = catRepo.create({ name: "AC Deluxe", baseRate: 2200, capacity: 2, description: "Air Conditioned Deluxe Room" });
            yield catRepo.save(acCategory);
        }
        let nonAcCategory = yield catRepo.findOneBy({ name: "Non-AC Standard" });
        if (!nonAcCategory) {
            nonAcCategory = catRepo.create({ name: "Non-AC Standard", baseRate: 1400, capacity: 2, description: "Well-ventilated Non-AC Room" });
            yield catRepo.save(nonAcCategory);
        }
        let hallCategory = yield catRepo.findOneBy({ name: "Family Hall" });
        if (!hallCategory) {
            hallCategory = catRepo.create({ name: "Family Hall", baseRate: 3500, capacity: 6, description: "Spacious Family / Group Suite Hall" });
            yield catRepo.save(hallCategory);
        }
        // 2. Ensure 3 Properties
        const propertyConfigs = [
            {
                hotel_name: "Maa Bandi Guest House - Gokul",
                property_type: "Guest House",
                description: "Peaceful riverside spiritual guest house near Gokul Chandramauli Temple with modern amenities.",
                address_line: "Main Parikrama Marg, Near Gokul Temple",
                city: "Gokul, Mathura",
                state: "Uttar Pradesh",
                pincode: "281303",
                contact_phone: "+91 98765 43210",
                contact_email: "contact@maabandiguesthouse.com",
                cover_image_url: "https://lh3.googleusercontent.com/d/1vJ74qZ8B7cK4p4qF7m3oZ9y9X9k4hZ2w",
                roomCount: 10,
                prefix: "10"
            },
            {
                hotel_name: "Radha Krishna Residency - Mathura",
                property_type: "Hotel",
                description: "Premium central hotel situated just minutes from Mathura Junction railway station and Janmabhoomi.",
                address_line: "Station Road, Cantt Area",
                city: "Mathura",
                state: "Uttar Pradesh",
                pincode: "281001",
                contact_phone: "+91 98765 43211",
                contact_email: "info@radhakrishnaresidency.com",
                cover_image_url: "https://lh3.googleusercontent.com/d/1wK85rA9C8dL5q5rG8n4pA0z0Y0l5iA3x",
                roomCount: 9,
                prefix: "20"
            },
            {
                hotel_name: "Vrindavan Heritage Suites - Vrindavan",
                property_type: "Guest House",
                description: "Exquisite heritage guest house near Prem Mandir with lush gardens and authentic Braj hospitality.",
                address_line: "Chhatikara Road, Near Prem Mandir",
                city: "Vrindavan",
                state: "Uttar Pradesh",
                pincode: "281121",
                contact_phone: "+91 98765 43212",
                contact_email: "stay@vrindavanheritage.com",
                cover_image_url: "https://lh3.googleusercontent.com/d/1xL96sB0D9eM6r6sH9o5qB1a1Z1m6jB4y",
                roomCount: 9,
                prefix: "30"
            }
        ];
        const savedProperties = [];
        const allPropertyRooms = [];
        for (const pConfig of propertyConfigs) {
            let prop = yield ghRepo.findOneBy({ hotel_name: pConfig.hotel_name });
            if (!prop) {
                prop = ghRepo.create({
                    hotel_name: pConfig.hotel_name,
                    property_type: pConfig.property_type,
                    description: pConfig.description,
                    address_line: pConfig.address_line,
                    city: pConfig.city,
                    state: pConfig.state,
                    pincode: pConfig.pincode,
                    contact_phone: pConfig.contact_phone,
                    contact_email: pConfig.contact_email,
                    cover_image_url: pConfig.cover_image_url,
                    has_wifi: true,
                    has_parking: true,
                    has_power_backup: true,
                    has_geyser: true,
                    has_breakfast: true,
                    has_tv: true,
                    status: "Active"
                });
                prop = yield ghRepo.save(prop);
            }
            savedProperties.push(prop);
            // Seed 8-10 rooms for this property if not existing
            const existingRooms = yield roomRepo.findBy({ guest_house_id: prop.id });
            if (existingRooms.length < pConfig.roomCount) {
                const roomsToCreate = pConfig.roomCount - existingRooms.length;
                for (let i = 1; i <= roomsToCreate; i++) {
                    const roomIndex = existingRooms.length + i;
                    const roomNum = `${pConfig.prefix}${roomIndex < 10 ? '0' + roomIndex : roomIndex}`;
                    let category = acCategory;
                    let price = 2200;
                    let hasAc = true;
                    let bedType = "Double Bed";
                    let cap = 2;
                    let catName = "Deluxe";
                    if (roomIndex % 3 === 0) {
                        category = hallCategory;
                        price = 3600;
                        hasAc = true;
                        bedType = "Multiple Beds";
                        cap = 6;
                        catName = "Family Hall";
                    }
                    else if (roomIndex % 2 === 0) {
                        category = nonAcCategory;
                        price = 1400;
                        hasAc = false;
                        bedType = "Queen Bed";
                        cap = 2;
                        catName = "Non-AC Standard";
                    }
                    // Initial live status distribution
                    let initialStatus = "available";
                    if (roomIndex === 1 || roomIndex === 4)
                        initialStatus = "occupied";
                    else if (roomIndex === 7)
                        initialStatus = "maintenance";
                    const newRoom = roomRepo.create({
                        roomNumber: roomNum,
                        guest_house_id: prop.id,
                        guestHouse: prop,
                        categoryId: category.id,
                        category: category,
                        room_category: catName,
                        price_per_night: price,
                        capacity: cap,
                        has_ac: hasAc,
                        bed_type: bedType,
                        status: initialStatus,
                        room_status: initialStatus.charAt(0).toUpperCase() + initialStatus.slice(1)
                    });
                    const savedR = yield roomRepo.save(newRoom);
                    allPropertyRooms.push(savedR);
                }
            }
            else {
                allPropertyRooms.push(...existingRooms);
            }
        }
        console.log(`Verified ${savedProperties.length} properties and ${allPropertyRooms.length} rooms.`);
        // 3. Seed Users & Roles: Super Admin & 2 Sub-Admins
        const defaultPasswordHash = yield bcrypt.hash("admin123", 10);
        const subAdminPasswordHash = yield bcrypt.hash("password123", 10);
        // 3a. Super Admin
        let superAdmin = yield userRepo.findOneBy({ email: "admin@addyhotel.com" });
        if (!superAdmin) {
            superAdmin = userRepo.create({
                firstName: "Super",
                lastName: "Admin",
                email: "admin@addyhotel.com",
                phone: "+91 99999 88888",
                role: "super_admin",
                password: defaultPasswordHash
            });
            yield userRepo.save(superAdmin);
        }
        else {
            superAdmin.role = "super_admin";
            superAdmin.password = defaultPasswordHash;
            yield userRepo.save(superAdmin);
        }
        // 3b. Sub-Admin 1: Assigned to Gokul (Property 1)
        const gokulProp = savedProperties[0];
        let subAdmin1 = yield userRepo.findOneBy({ email: "gokul.manager@addyhotel.com" });
        if (!subAdmin1) {
            subAdmin1 = userRepo.create({
                firstName: "Rajesh",
                lastName: "Sharma (Manager)",
                email: "gokul.manager@addyhotel.com",
                phone: "+91 98765 11111",
                role: "sub_admin",
                subAdminRole: "Manager",
                permissions: JSON.stringify(["view_dashboard", "change_room_status", "manage_bookings"]),
                password: subAdminPasswordHash
            });
            subAdmin1 = yield userRepo.save(subAdmin1);
        }
        // Assign Sub-Admin 1 to Gokul Property
        let assign1 = yield assignRepo.findOneBy({ userId: subAdmin1.id, guestHouseId: gokulProp.id });
        if (!assign1) {
            assign1 = assignRepo.create({
                userId: subAdmin1.id,
                guestHouseId: gokulProp.id
            });
            yield assignRepo.save(assign1);
        }
        // 3c. Sub-Admin 2: Assigned to Mathura (Property 2)
        const mathuraProp = savedProperties[1];
        let subAdmin2 = yield userRepo.findOneBy({ email: "mathura.staff@addyhotel.com" });
        if (!subAdmin2) {
            subAdmin2 = userRepo.create({
                firstName: "Pooja",
                lastName: "Verma (Receptionist)",
                email: "mathura.staff@addyhotel.com",
                phone: "+91 98765 22222",
                role: "sub_admin",
                subAdminRole: "Receptionist",
                permissions: JSON.stringify(["view_dashboard", "manage_bookings"]),
                password: subAdminPasswordHash
            });
            subAdmin2 = yield userRepo.save(subAdmin2);
        }
        // Assign Sub-Admin 2 to Mathura Property
        let assign2 = yield assignRepo.findOneBy({ userId: subAdmin2.id, guestHouseId: mathuraProp.id });
        if (!assign2) {
            assign2 = assignRepo.create({
                userId: subAdmin2.id,
                guestHouseId: mathuraProp.id
            });
            yield assignRepo.save(assign2);
        }
        console.log("Verified Super Admin & Sub-Admins in database:");
        console.log(`- Super Admin: admin@addyhotel.com / admin123 (All Properties)`);
        console.log(`- Sub-Admin 1: gokul.manager@addyhotel.com / password123 (Assigned: ${gokulProp.hotel_name})`);
        console.log(`- Sub-Admin 2: mathura.staff@addyhotel.com / password123 (Assigned: ${mathuraProp.hotel_name})`);
        // 4. Seed 35+ realistic bookings across several months
        const existingBookingsCount = yield bookingRepo.count();
        if (existingBookingsCount < 30) {
            console.log(`Generating realistic bookings (current count: ${existingBookingsCount})...`);
            const guestTemplates = [
                { first: "Amit", last: "Sharma", email: "amit.sharma@example.com", phone: "+91 98111 22334" },
                { first: "Priya", last: "Patel", email: "priya.p@example.com", phone: "+91 98222 33445" },
                { first: "Rohit", last: "Gupta", email: "rohit.g@example.com", phone: "+91 98333 44556" },
                { first: "Sunita", last: "Rao", email: "sunita.rao@example.com", phone: "+91 98444 55667" },
                { first: "Deepak", last: "Verma", email: "deepak.v@example.com", phone: "+91 98555 66778" },
                { first: "Vikram", last: "Singh", email: "vikram.s@example.com", phone: "+91 98666 77889" },
                { first: "Anjali", last: "Mehta", email: "anjali.m@example.com", phone: "+91 98777 88990" },
                { first: "Kavita", last: "Nair", email: "kavita.nair@example.com", phone: "+91 98888 99001" },
                { first: "Manish", last: "Trivedi", email: "manish.t@example.com", phone: "+91 98999 00112" },
                { first: "Suresh", last: "Chopra", email: "suresh.c@example.com", phone: "+91 98123 45678" }
            ];
            // Ensure lead guest users in user table
            const guestUsers = [];
            for (const t of guestTemplates) {
                let u = yield userRepo.findOneBy({ email: t.email });
                if (!u) {
                    u = userRepo.create({
                        firstName: t.first,
                        lastName: t.last,
                        email: t.email,
                        phone: t.phone,
                        role: "guest",
                        idType: "Aadhaar Card",
                        idNumber: `XXXX-XXXX-${Math.floor(1000 + Math.random() * 9000)}`
                    });
                    u = yield userRepo.save(u);
                }
                guestUsers.push(u);
            }
            // Dates distribution across months:
            // August, September, October, November 2026 (current month), December 2026
            const bookingDatePlans = [
                // August 2026 (Past)
                { inDate: "2026-08-05", outDate: "2026-08-08", propIdx: 0, pStatus: "paid", bStatus: "checked-out" },
                { inDate: "2026-08-12", outDate: "2026-08-14", propIdx: 1, pStatus: "paid", bStatus: "checked-out" },
                { inDate: "2026-08-18", outDate: "2026-08-20", propIdx: 2, pStatus: "paid", bStatus: "checked-out" },
                { inDate: "2026-08-24", outDate: "2026-08-27", propIdx: 0, pStatus: "paid", bStatus: "checked-out" },
                { inDate: "2026-08-28", outDate: "2026-08-30", propIdx: 1, pStatus: "paid", bStatus: "checked-out" },
                // September 2026 (Past)
                { inDate: "2026-09-02", outDate: "2026-09-05", propIdx: 0, pStatus: "paid", bStatus: "checked-out" },
                { inDate: "2026-09-08", outDate: "2026-09-11", propIdx: 1, pStatus: "paid", bStatus: "checked-out" },
                { inDate: "2026-09-14", outDate: "2026-09-16", propIdx: 2, pStatus: "paid", bStatus: "checked-out" },
                { inDate: "2026-09-20", outDate: "2026-09-23", propIdx: 0, pStatus: "pending", bStatus: "checked-out" },
                { inDate: "2026-09-25", outDate: "2026-09-28", propIdx: 2, pStatus: "paid", bStatus: "checked-out" },
                // October 2026 (Last month)
                { inDate: "2026-10-02", outDate: "2026-10-05", propIdx: 0, pStatus: "paid", bStatus: "checked-out" },
                { inDate: "2026-10-07", outDate: "2026-10-10", propIdx: 1, pStatus: "paid", bStatus: "checked-out" },
                { inDate: "2026-10-12", outDate: "2026-10-15", propIdx: 2, pStatus: "paid", bStatus: "checked-out" },
                { inDate: "2026-10-18", outDate: "2026-10-21", propIdx: 0, pStatus: "pending", bStatus: "checked-out" },
                { inDate: "2026-10-22", outDate: "2026-10-25", propIdx: 1, pStatus: "paid", bStatus: "checked-out" },
                { inDate: "2026-10-27", outDate: "2026-10-29", propIdx: 2, pStatus: "cancelled", bStatus: "cancelled" },
                // November 2026 (THIS MONTH - Local date is Nov 18, 2026)
                { inDate: "2026-11-01", outDate: "2026-11-04", propIdx: 0, pStatus: "paid", bStatus: "checked-out" },
                { inDate: "2026-11-03", outDate: "2026-11-06", propIdx: 1, pStatus: "paid", bStatus: "checked-out" },
                { inDate: "2026-11-05", outDate: "2026-11-08", propIdx: 2, pStatus: "paid", bStatus: "checked-out" },
                { inDate: "2026-11-09", outDate: "2026-11-12", propIdx: 0, pStatus: "pending", bStatus: "checked-out" },
                { inDate: "2026-11-11", outDate: "2026-11-14", propIdx: 1, pStatus: "paid", bStatus: "checked-out" },
                { inDate: "2026-11-14", outDate: "2026-11-17", propIdx: 2, pStatus: "paid", bStatus: "checked-out" },
                // Check-in TODAY (Nov 18, 2026)
                { inDate: "2026-11-18", outDate: "2026-11-21", propIdx: 0, pStatus: "paid", bStatus: "checked-in" },
                { inDate: "2026-11-18", outDate: "2026-11-20", propIdx: 1, pStatus: "pending", bStatus: "confirmed" },
                { inDate: "2026-11-18", outDate: "2026-11-22", propIdx: 2, pStatus: "paid", bStatus: "checked-in" },
                // Check-out TODAY (Nov 18, 2026)
                { inDate: "2026-11-15", outDate: "2026-11-18", propIdx: 0, pStatus: "paid", bStatus: "checked-out" },
                { inDate: "2026-11-16", outDate: "2026-11-18", propIdx: 1, pStatus: "pending", bStatus: "checked-out" },
                // Active ongoing stay covering today
                { inDate: "2026-11-16", outDate: "2026-11-20", propIdx: 0, pStatus: "paid", bStatus: "checked-in" },
                { inDate: "2026-11-17", outDate: "2026-11-21", propIdx: 1, pStatus: "paid", bStatus: "checked-in" },
                { inDate: "2026-11-17", outDate: "2026-11-19", propIdx: 2, pStatus: "pending", bStatus: "checked-in" },
                // Remaining November bookings (Future dates)
                { inDate: "2026-11-22", outDate: "2026-11-25", propIdx: 0, pStatus: "pending", bStatus: "confirmed" },
                { inDate: "2026-11-24", outDate: "2026-11-27", propIdx: 1, pStatus: "paid", bStatus: "confirmed" },
                { inDate: "2026-11-26", outDate: "2026-11-29", propIdx: 2, pStatus: "pending", bStatus: "confirmed" },
                { inDate: "2026-11-28", outDate: "2026-11-30", propIdx: 0, pStatus: "cancelled", bStatus: "cancelled" },
                // December 2026 (Future months)
                { inDate: "2026-12-04", outDate: "2026-12-07", propIdx: 0, pStatus: "paid", bStatus: "confirmed" },
                { inDate: "2026-12-10", outDate: "2026-12-13", propIdx: 1, pStatus: "pending", bStatus: "confirmed" },
                { inDate: "2026-12-18", outDate: "2026-12-22", propIdx: 2, pStatus: "paid", bStatus: "confirmed" },
                { inDate: "2026-12-24", outDate: "2026-12-27", propIdx: 0, pStatus: "pending", bStatus: "confirmed" },
                { inDate: "2026-12-28", outDate: "2026-12-31", propIdx: 1, pStatus: "paid", bStatus: "confirmed" }
            ];
            let createdCount = 0;
            for (let idx = 0; idx < bookingDatePlans.length; idx++) {
                const plan = bookingDatePlans[idx];
                const prop = savedProperties[plan.propIdx];
                const propRooms = allPropertyRooms.filter(r => r.guest_house_id === prop.id);
                if (propRooms.length === 0)
                    continue;
                const room = propRooms[idx % propRooms.length];
                const guestUser = guestUsers[idx % guestUsers.length];
                const nights = Math.max(1, Math.round((new Date(plan.outDate).getTime() - new Date(plan.inDate).getTime()) / (1000 * 60 * 60 * 24)));
                const amount = Number(room.price_per_night || 2000) * nights;
                const refNum = `BKG-${plan.inDate.replace(/-/g, "")}-${1000 + idx}`;
                const booking = bookingRepo.create({
                    bookingReference: refNum,
                    user: guestUser,
                    userId: guestUser.id,
                    room: room,
                    roomId: room.id,
                    guest_house_id: prop.id,
                    guestHouse: prop,
                    checkInDate: plan.inDate,
                    checkOutDate: plan.outDate,
                    guests: Math.min(room.capacity || 2, 2 + (idx % 2)),
                    totalAmount: amount,
                    paymentStatus: plan.pStatus,
                    bookingStatus: plan.bStatus,
                    payment_mode: plan.pStatus === "paid" ? (idx % 2 === 0 ? "UPI" : "Card") : undefined,
                    paid_at: plan.pStatus === "paid" ? new Date(plan.inDate) : undefined
                });
                yield bookingRepo.save(booking);
                createdCount++;
            }
            console.log(`Successfully seeded ${createdCount} realistic bookings across 3 properties.`);
        }
        else {
            console.log(`Database already contains ${existingBookingsCount} bookings.`);
        }
        console.log("Dashboard and RBAC seed completed successfully!");
    });
}
exports.runDashboardSeed = runDashboardSeed;
// Direct execution support
if (require.main === module) {
    runDashboardSeed().then(() => {
        process.exit(0);
    }).catch(err => {
        console.error("Seed execution failed:", err);
        process.exit(1);
    });
}
