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
exports.resolveAllowedPropertyIds = exports.superAdminOnlyMiddleware = exports.adminMiddleware = exports.optionalAuthMiddleware = exports.authMiddleware = void 0;
const jwt = __importStar(require("jsonwebtoken"));
const data_source_1 = require("../data-source");
const User_1 = require("../entities/User");
const SubAdminAssignment_1 = require("../entities/SubAdminAssignment");
const authMiddleware = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ success: false, message: "Unauthorized: Missing authentication token" });
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "supersecretjwtkey2026");
        let assignedPropertyIds = [];
        let permissions = [];
        let subAdminRole = undefined;
        // Fetch user metadata & assignments from DB
        try {
            const userRepo = data_source_1.AppDataSource.getRepository(User_1.User);
            const dbUser = yield userRepo.findOneBy({ id: decoded.id });
            if (dbUser) {
                decoded.role = dbUser.role;
                subAdminRole = dbUser.subAdminRole;
                if (dbUser.permissions) {
                    try {
                        permissions = typeof dbUser.permissions === "string" ? JSON.parse(dbUser.permissions) : dbUser.permissions;
                    }
                    catch (_a) { }
                }
                // If sub-admin, fetch assignments from sub_admin_assignments
                if (dbUser.role === "sub_admin") {
                    const assignRepo = data_source_1.AppDataSource.getRepository(SubAdminAssignment_1.SubAdminAssignment);
                    const assignments = yield assignRepo.find({ where: { userId: dbUser.id } });
                    assignedPropertyIds = assignments.map(a => a.guestHouseId);
                }
            }
        }
        catch (dbErr) {
            console.warn("Could not enrich user assignments from DB:", dbErr);
        }
        // @ts-ignore
        req.user = {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role || "guest",
            subAdminRole,
            permissions,
            assignedPropertyIds
        };
        next();
    }
    catch (error) {
        return res.status(401).json({ success: false, message: "Invalid or expired token. Please sign in again." });
    }
});
exports.authMiddleware = authMiddleware;
const optionalAuthMiddleware = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.split(" ")[1];
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || "supersecretjwtkey2026");
            let assignedPropertyIds = [];
            try {
                if (decoded.role === "sub_admin") {
                    const assignRepo = data_source_1.AppDataSource.getRepository(SubAdminAssignment_1.SubAdminAssignment);
                    const assignments = yield assignRepo.find({ where: { userId: decoded.id } });
                    assignedPropertyIds = assignments.map(a => a.guestHouseId);
                }
            }
            catch (_b) { }
            // @ts-ignore
            req.user = {
                id: decoded.id,
                email: decoded.email,
                role: decoded.role,
                assignedPropertyIds
            };
        }
        catch (_c) {
            // Ignore invalid token on optional auth
        }
    }
    next();
});
exports.optionalAuthMiddleware = optionalAuthMiddleware;
/**
 * Allows Super Admin and Sub-Admin staff
 */
const adminMiddleware = (req, res, next) => {
    // @ts-ignore
    const user = req.user;
    if (!user || !["admin", "super_admin", "sub_admin"].includes(user.role)) {
        return res.status(403).json({ success: false, message: "Forbidden: Administrator or staff credentials required." });
    }
    next();
};
exports.adminMiddleware = adminMiddleware;
/**
 * Strictly restricted to Super Admin only
 */
const superAdminOnlyMiddleware = (req, res, next) => {
    // @ts-ignore
    const user = req.user;
    if (!user || !["admin", "super_admin"].includes(user.role)) {
        return res.status(403).json({
            success: false,
            message: "Forbidden: This action or metric breakdown is strictly restricted to Super Administrators."
        });
    }
    next();
};
exports.superAdminOnlyMiddleware = superAdminOnlyMiddleware;
/**
 * Resolves allowed property IDs for the authenticated user and validates requested propertyId.
 * Returns:
 * - null: Super Admin with "All Properties"
 * - number[]: Array of allowed property IDs
 * Throws an Error with status 403 if a sub-admin requests a property they are not assigned to.
 */
function resolveAllowedPropertyIds(req) {
    var _a;
    // @ts-ignore
    const user = req.user;
    if (!user) {
        throw { status: 401, message: "Unauthorized access" };
    }
    const rawProp = req.query.propertyId || req.params.propertyId || ((_a = req.body) === null || _a === void 0 ? void 0 : _a.propertyId);
    let requestedId = null;
    if (rawProp && rawProp !== "all" && rawProp !== "undefined") {
        const parsed = Number(String(rawProp).replace(/^prop-/, ""));
        if (!isNaN(parsed) && parsed > 0) {
            requestedId = parsed;
        }
    }
    const isSuperAdmin = ["admin", "super_admin"].includes(user.role);
    if (isSuperAdmin) {
        if (requestedId !== null) {
            return [requestedId];
        }
        return null; // All properties
    }
    // Sub-Admin role enforcement
    const assigned = user.assignedPropertyIds || [];
    if (requestedId !== null) {
        // Enforce: sub-admin CANNOT access properties outside their assigned list
        if (!assigned.includes(requestedId)) {
            const err = new Error("Forbidden: You do not have permission to view or manage this property.");
            err.status = 403;
            throw err;
        }
        return [requestedId];
    }
    // If sub-admin omitted propertyId, default to their assigned property IDs
    if (assigned.length === 0) {
        return [-1]; // No properties assigned
    }
    return assigned;
}
exports.resolveAllowedPropertyIds = resolveAllowedPropertyIds;
