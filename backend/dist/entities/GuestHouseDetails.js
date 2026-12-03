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
exports.GuestHouseDetails = void 0;
const typeorm_1 = require("typeorm");
const Room_1 = require("./Room");
let GuestHouseDetails = class GuestHouseDetails {
};
exports.GuestHouseDetails = GuestHouseDetails;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], GuestHouseDetails.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "hotel_name", type: "varchar", length: 255 }),
    __metadata("design:type", String)
], GuestHouseDetails.prototype, "hotel_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "property_type", type: "varchar", default: "Guest House" }),
    __metadata("design:type", String)
], GuestHouseDetails.prototype, "property_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", String)
], GuestHouseDetails.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "address_line", type: "varchar", nullable: true }),
    __metadata("design:type", String)
], GuestHouseDetails.prototype, "address_line", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 100 }),
    __metadata("design:type", String)
], GuestHouseDetails.prototype, "city", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 100 }),
    __metadata("design:type", String)
], GuestHouseDetails.prototype, "state", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 20 }),
    __metadata("design:type", String)
], GuestHouseDetails.prototype, "pincode", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "real", nullable: true }),
    __metadata("design:type", Number)
], GuestHouseDetails.prototype, "latitude", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "real", nullable: true }),
    __metadata("design:type", Number)
], GuestHouseDetails.prototype, "longitude", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "contact_phone", type: "varchar", length: 50 }),
    __metadata("design:type", String)
], GuestHouseDetails.prototype, "contact_phone", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "contact_email", type: "varchar", length: 150 }),
    __metadata("design:type", String)
], GuestHouseDetails.prototype, "contact_email", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "check_in_time", type: "varchar", default: "12:00 PM" }),
    __metadata("design:type", String)
], GuestHouseDetails.prototype, "check_in_time", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "check_out_time", type: "varchar", default: "11:00 AM" }),
    __metadata("design:type", String)
], GuestHouseDetails.prototype, "check_out_time", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "has_ac", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], GuestHouseDetails.prototype, "has_ac", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "has_parking", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], GuestHouseDetails.prototype, "has_parking", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "has_wifi", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], GuestHouseDetails.prototype, "has_wifi", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "has_breakfast", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], GuestHouseDetails.prototype, "has_breakfast", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "has_power_backup", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], GuestHouseDetails.prototype, "has_power_backup", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "has_geyser", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], GuestHouseDetails.prototype, "has_geyser", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "has_tv", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], GuestHouseDetails.prototype, "has_tv", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "has_lift", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], GuestHouseDetails.prototype, "has_lift", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "other_amenities", type: "text", nullable: true }),
    __metadata("design:type", String)
], GuestHouseDetails.prototype, "other_amenities", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", default: "Active" }),
    __metadata("design:type", String)
], GuestHouseDetails.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "cover_image_url", type: "varchar", length: 500, nullable: true }),
    __metadata("design:type", String)
], GuestHouseDetails.prototype, "cover_image_url", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "created_by", type: "integer", nullable: true }),
    __metadata("design:type", Number)
], GuestHouseDetails.prototype, "created_by", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at" }),
    __metadata("design:type", Date)
], GuestHouseDetails.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: "updated_at" }),
    __metadata("design:type", Date)
], GuestHouseDetails.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Room_1.Room, (room) => room.guestHouse, { cascade: true }),
    __metadata("design:type", Array)
], GuestHouseDetails.prototype, "rooms", void 0);
exports.GuestHouseDetails = GuestHouseDetails = __decorate([
    (0, typeorm_1.Entity)("m_guest_house_details")
], GuestHouseDetails);
