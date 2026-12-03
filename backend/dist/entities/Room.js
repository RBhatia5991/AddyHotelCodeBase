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
exports.Room = void 0;
const typeorm_1 = require("typeorm");
const RoomCategory_1 = require("./RoomCategory");
const Booking_1 = require("./Booking");
const GuestHouseDetails_1 = require("./GuestHouseDetails");
let Room = class Room {
};
exports.Room = Room;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Room.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Room.prototype, "roomNumber", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => RoomCategory_1.RoomCategory, category => category.rooms, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: "categoryId" }),
    __metadata("design:type", RoomCategory_1.RoomCategory)
], Room.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "categoryId", type: "integer", nullable: true }),
    __metadata("design:type", Number)
], Room.prototype, "categoryId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", default: "available" }),
    __metadata("design:type", String)
], Room.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => GuestHouseDetails_1.GuestHouseDetails, gh => gh.rooms, { onDelete: "CASCADE", nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: "guest_house_id" }),
    __metadata("design:type", GuestHouseDetails_1.GuestHouseDetails)
], Room.prototype, "guestHouse", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "guest_house_id", type: "integer", nullable: true }),
    __metadata("design:type", Number)
], Room.prototype, "guest_house_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "room_category", type: "varchar", default: "Deluxe" }),
    __metadata("design:type", String)
], Room.prototype, "room_category", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer", default: 2 }),
    __metadata("design:type", Number)
], Room.prototype, "capacity", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "price_per_night", type: "decimal", precision: 10, scale: 2, default: 1500.00 }),
    __metadata("design:type", Number)
], Room.prototype, "price_per_night", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "has_ac", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], Room.prototype, "has_ac", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "bed_type", type: "varchar", default: "Double Bed" }),
    __metadata("design:type", String)
], Room.prototype, "bed_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer", default: 1 }),
    __metadata("design:type", Number)
], Room.prototype, "floor", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "room_size", type: "varchar", nullable: true }),
    __metadata("design:type", String)
], Room.prototype, "room_size", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "room_status", type: "varchar", default: "Available" }),
    __metadata("design:type", String)
], Room.prototype, "room_status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", String)
], Room.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at" }),
    __metadata("design:type", Date)
], Room.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: "updated_at" }),
    __metadata("design:type", Date)
], Room.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Booking_1.Booking, (booking) => booking.room),
    __metadata("design:type", Array)
], Room.prototype, "bookings", void 0);
exports.Room = Room = __decorate([
    (0, typeorm_1.Entity)()
], Room);
