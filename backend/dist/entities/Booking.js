"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Booking = void 0;
const typeorm_1 = require("typeorm");
const User_1 = require("./User");
const Room_1 = require("./Room");
const GuestInfo_1 = require("./GuestInfo");
const GuestHouseDetails_1 = require("./GuestHouseDetails");
let Booking = class Booking {
};
exports.Booking = Booking;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Booking.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true }),
    __metadata("design:type", String)
], Booking.prototype, "bookingReference", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => User_1.User, (user) => user.bookings, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "userId" }),
    __metadata("design:type", User_1.User)
], Booking.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "userId", type: "integer", nullable: true }),
    __metadata("design:type", Number)
], Booking.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Room_1.Room, (room) => room.bookings, { onDelete: "NO ACTION" }),
    (0, typeorm_1.JoinColumn)({ name: "roomId" }),
    __metadata("design:type", Room_1.Room)
], Booking.prototype, "room", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "roomId", type: "integer", nullable: true }),
    __metadata("design:type", Number)
], Booking.prototype, "roomId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "guest_house_id", type: "integer", nullable: true }),
    __metadata("design:type", Number)
], Booking.prototype, "guest_house_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => GuestHouseDetails_1.GuestHouseDetails, { nullable: true, onDelete: "SET NULL" }),
    (0, typeorm_1.JoinColumn)({ name: "guest_house_id" }),
    __metadata("design:type", GuestHouseDetails_1.GuestHouseDetails)
], Booking.prototype, "guestHouse", void 0);
__decorate([
    (0, typeorm_1.Column)("date"),
    __metadata("design:type", String)
], Booking.prototype, "checkInDate", void 0);
__decorate([
    (0, typeorm_1.Column)("date"),
    __metadata("design:type", String)
], Booking.prototype, "checkOutDate", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], Booking.prototype, "guests", void 0);
__decorate([
    (0, typeorm_1.Column)("decimal", { precision: 10, scale: 2 }),
    __metadata("design:type", Number)
], Booking.prototype, "totalAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", default: "pending" }),
    __metadata("design:type", String)
], Booking.prototype, "paymentStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", default: "confirmed" }),
    __metadata("design:type", String)
], Booking.prototype, "bookingStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "paid_at", type: "datetime", nullable: true }),
    __metadata("design:type", Date)
], Booking.prototype, "paid_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "payment_marked_by", type: "integer", nullable: true }),
    __metadata("design:type", Number)
], Booking.prototype, "payment_marked_by", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "payment_mode", type: "varchar", nullable: true }),
    __metadata("design:type", String)
], Booking.prototype, "payment_mode", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Booking.prototype, "razorpayOrderId", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Booking.prototype, "razorpayPaymentId", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => GuestInfo_1.GuestInfo, (guest) => guest.booking, { cascade: true }),
    __metadata("design:type", Array)
], Booking.prototype, "additionalGuests", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Booking.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Booking.prototype, "updatedAt", void 0);
exports.Booking = Booking = __decorate([
    (0, typeorm_1.Entity)()
], Booking);
