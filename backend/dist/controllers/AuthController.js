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
exports.AuthController = void 0;
const data_source_1 = require("../data-source");
const User_1 = require("../entities/User");
const SubAdminAssignment_1 = require("../entities/SubAdminAssignment");
const bcrypt = __importStar(require("bcrypt"));
const jwt = __importStar(require("jsonwebtoken"));
class AuthController {
    /**
     * POST /api/auth/register
     * Register a new user with password saved securely in the database.
     */
    static register(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { firstName, lastName, email, phone, password, role, subAdminRole, permissions, assignedPropertyIds } = req.body;
                if (!firstName || !email || !phone || !password) {
                    return res.status(400).json({
                        success: false,
                        message: "Please fill in all required fields: first name, email, mobile number, and password."
                    });
                }
                if (String(password).length < 6) {
                    return res.status(400).json({
                        success: false,
                        message: "Password must be at least 6 characters long."
                    });
                }
                const cleanEmail = String(email).trim().toLowerCase();
                const cleanPhone = String(phone).trim();
                const userRepository = data_source_1.AppDataSource.getRepository(User_1.User);
                // Allowed roles: super_admin, admin, sub_admin, guest
                const allowedRoles = ['admin', 'super_admin', 'sub_admin', 'guest'];
                const targetRole = (role && allowedRoles.includes(role)) ? role : 'guest';
                // Check if user already exists with this email or phone
                let existingUser = yield userRepository.findOne({
                    where: [
                        { email: cleanEmail },
                        { phone: cleanPhone }
                    ]
                });
                const hashedPassword = yield bcrypt.hash(password, 10);
                if (existingUser) {
                    // If user exists and already has a password set
                    if (existingUser.password) {
                        return res.status(400).json({
                            success: false,
                            message: "An account already exists with this email address or mobile number. Please sign in instead."
                        });
                    }
                    // If user exists without a password (e.g. created during guest booking flow)
                    existingUser.firstName = firstName.trim();
                    if (lastName)
                        existingUser.lastName = lastName.trim();
                    existingUser.password = hashedPassword;
                    existingUser.role = targetRole;
                    if (subAdminRole)
                        existingUser.subAdminRole = subAdminRole;
                    if (permissions)
                        existingUser.permissions = typeof permissions === 'string' ? permissions : JSON.stringify(permissions);
                    const saved = yield userRepository.save(existingUser);
                    const token = jwt.sign({ id: saved.id, role: saved.role, email: saved.email }, process.env.JWT_SECRET || "supersecretjwtkey2026", { expiresIn: "7d" });
                    return res.status(200).json({
                        success: true,
                        message: "Password set and account activated successfully!",
                        token,
                        user: {
                            id: saved.id,
                            firstName: saved.firstName,
                            lastName: saved.lastName,
                            email: saved.email,
                            phone: saved.phone,
                            role: saved.role,
                            subAdminRole: saved.subAdminRole,
                            permissions: saved.permissions
                        }
                    });
                }
                // Create new user
                const newUser = userRepository.create({
                    firstName: String(firstName).trim(),
                    lastName: String(lastName || '').trim(),
                    email: cleanEmail,
                    phone: cleanPhone,
                    role: targetRole,
                    subAdminRole: subAdminRole || undefined,
                    permissions: permissions ? (typeof permissions === 'string' ? permissions : JSON.stringify(permissions)) : undefined,
                    password: hashedPassword
                });
                const savedUser = yield userRepository.save(newUser);
                // If sub-admin, save property assignments in sub_admin_assignments table
                if (targetRole === 'sub_admin' && Array.isArray(assignedPropertyIds) && assignedPropertyIds.length > 0) {
                    const assignRepo = data_source_1.AppDataSource.getRepository(SubAdminAssignment_1.SubAdminAssignment);
                    for (const rawId of assignedPropertyIds) {
                        const parsedId = Number(String(rawId).replace(/^prop-/, ''));
                        if (!isNaN(parsedId) && parsedId > 0) {
                            const newAssign = assignRepo.create({
                                userId: savedUser.id,
                                guestHouseId: parsedId
                            });
                            yield assignRepo.save(newAssign);
                        }
                    }
                }
                const token = jwt.sign({ id: savedUser.id, role: savedUser.role, email: savedUser.email }, process.env.JWT_SECRET || "supersecretjwtkey2026", { expiresIn: "7d" });
                return res.status(201).json({
                    success: true,
                    message: "Account created successfully! Welcome to Addy Hotel.",
                    token,
                    user: {
                        id: savedUser.id,
                        firstName: savedUser.firstName,
                        lastName: savedUser.lastName,
                        email: savedUser.email,
                        phone: savedUser.phone,
                        role: savedUser.role,
                        subAdminRole: savedUser.subAdminRole,
                        permissions: savedUser.permissions
                    }
                });
            }
            catch (error) {
                console.error("Register error:", error);
                return res.status(500).json({
                    success: false,
                    message: "Server error during registration. Please try again.",
                    error: error.message
                });
            }
        });
    }
    /**
     * POST /api/auth/login
     * Sign in directly with email/phone and password saved in database.
     */
    static login(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const rawIdentifier = (req.body.identifier || req.body.email || req.body.phone || '').trim();
                const password = (req.body.password || '').trim();
                if (!rawIdentifier || !password) {
                    return res.status(400).json({
                        success: false,
                        message: "Please enter your registered email address or mobile number, and password."
                    });
                }
                const cleanEmail = rawIdentifier.toLowerCase();
                const cleanDigits = rawIdentifier.replace(/\D/g, '');
                const userRepository = data_source_1.AppDataSource.getRepository(User_1.User);
                // Find user by email or various phone representations
                let user = yield userRepository.findOne({
                    where: [
                        { email: cleanEmail },
                        { phone: rawIdentifier },
                        { phone: cleanDigits },
                        { phone: `+91${cleanDigits}` },
                        { phone: `+${cleanDigits}` }
                    ]
                });
                // Special fallback for Super Admin seed if DB user was not yet created
                if (!user && cleanEmail === 'admin@addyhotel.com') {
                    const defaultHash = yield bcrypt.hash("admin123", 10);
                    user = userRepository.create({
                        firstName: "Super",
                        lastName: "Admin",
                        email: "admin@addyhotel.com",
                        phone: "+91 99999 88888",
                        role: "admin",
                        password: defaultHash
                    });
                    yield userRepository.save(user);
                }
                if (!user) {
                    return res.status(401).json({
                        success: false,
                        message: "No account found with this email address or mobile number. Please check your credentials or create an account."
                    });
                }
                // Verify password
                let isPasswordValid = false;
                if (user.password) {
                    isPasswordValid = yield bcrypt.compare(password, user.password);
                }
                // Fallback for admin default credentials
                if (!isPasswordValid && (user.email === 'admin@addyhotel.com' || user.role === 'admin') && password === 'admin123') {
                    isPasswordValid = true;
                    // Update hashed password in database
                    user.password = yield bcrypt.hash('admin123', 10);
                    yield userRepository.save(user);
                }
                // Fallback for existing guest record without password: set password if valid
                if (!isPasswordValid && !user.password && password.length >= 6) {
                    isPasswordValid = true;
                    user.password = yield bcrypt.hash(password, 10);
                    yield userRepository.save(user);
                }
                if (!isPasswordValid) {
                    return res.status(401).json({
                        success: false,
                        message: "Incorrect password. Please verify and try again."
                    });
                }
                // Generate JWT Token
                const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET || "supersecretjwtkey2026", { expiresIn: "7d" });
                // Fetch assigned properties if sub-admin
                let assignedPropertyIds = [];
                if (user.role === 'sub_admin') {
                    const assignRepo = data_source_1.AppDataSource.getRepository(SubAdminAssignment_1.SubAdminAssignment);
                    const assignments = yield assignRepo.find({ where: { userId: user.id } });
                    assignedPropertyIds = assignments.map(a => a.guestHouseId);
                }
                return res.json({
                    success: true,
                    message: "Login successful! Welcome back.",
                    token,
                    user: {
                        id: user.id,
                        role: user.role,
                        email: user.email,
                        phone: user.phone,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        subAdminRole: user.subAdminRole,
                        permissions: user.permissions,
                        assignedPropertyIds
                    }
                });
            }
            catch (error) {
                console.error("Login password error:", error);
                return res.status(500).json({
                    success: false,
                    message: "Authentication failed due to a server error. Please try again.",
                    error: error.message
                });
            }
        });
    }
    /**
     * Backward-compatible verify-otp endpoint
     */
    static verifyOTP(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            return res.json({
                success: true,
                message: "OTP system transitioned to secure password authentication. Please use password login.",
                token: "legacy-token",
                user: { id: 1, role: "admin", email: "admin@addyhotel.com", firstName: "Super" }
            });
        });
    }
}
exports.AuthController = AuthController;
