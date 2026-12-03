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
exports.SubAdminAssignment = void 0;
const typeorm_1 = require("typeorm");
const User_1 = require("./User");
const GuestHouseDetails_1 = require("./GuestHouseDetails");
let SubAdminAssignment = class SubAdminAssignment {
};
exports.SubAdminAssignment = SubAdminAssignment;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], SubAdminAssignment.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "user_id", type: "integer" }),
    __metadata("design:type", Number)
], SubAdminAssignment.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "guest_house_id", type: "integer" }),
    __metadata("design:type", Number)
], SubAdminAssignment.prototype, "guestHouseId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => User_1.User, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "user_id" }),
    __metadata("design:type", User_1.User)
], SubAdminAssignment.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => GuestHouseDetails_1.GuestHouseDetails, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "guest_house_id" }),
    __metadata("design:type", GuestHouseDetails_1.GuestHouseDetails)
], SubAdminAssignment.prototype, "guestHouse", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at" }),
    __metadata("design:type", Date)
], SubAdminAssignment.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: "updated_at" }),
    __metadata("design:type", Date)
], SubAdminAssignment.prototype, "updatedAt", void 0);
exports.SubAdminAssignment = SubAdminAssignment = __decorate([
    (0, typeorm_1.Entity)("sub_admin_assignments")
], SubAdminAssignment);
