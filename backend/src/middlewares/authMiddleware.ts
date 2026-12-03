import { Request, Response, NextFunction } from "express";
import * as jwt from "jsonwebtoken";
import { AppDataSource } from "../data-source";
import { User } from "../entities/User";
import { SubAdminAssignment } from "../entities/SubAdminAssignment";

export interface AuthenticatedUserPayload {
    id: number;
    email: string;
    role: "admin" | "super_admin" | "sub_admin" | "guest" | string;
    subAdminRole?: string;
    permissions?: string[];
    assignedPropertyIds: number[]; // empty if super_admin (means all), or specific property IDs
}

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ success: false, message: "Unauthorized: Missing authentication token" });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "supersecretjwtkey2026") as any;
        
        let assignedPropertyIds: number[] = [];
        let permissions: string[] = [];
        let subAdminRole: string | undefined = undefined;

        // Fetch user metadata & assignments from DB
        try {
            const userRepo = AppDataSource.getRepository(User);
            const dbUser = await userRepo.findOneBy({ id: decoded.id });
            if (dbUser) {
                decoded.role = dbUser.role;
                subAdminRole = dbUser.subAdminRole;
                if (dbUser.permissions) {
                    try {
                        permissions = typeof dbUser.permissions === "string" ? JSON.parse(dbUser.permissions) : dbUser.permissions;
                    } catch { }
                }

                // If sub-admin, fetch assignments from sub_admin_assignments
                if (dbUser.role === "sub_admin") {
                    const assignRepo = AppDataSource.getRepository(SubAdminAssignment);
                    const assignments = await assignRepo.find({ where: { userId: dbUser.id } });
                    assignedPropertyIds = assignments.map(a => a.guestHouseId);
                }
            }
        } catch (dbErr) {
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
        } as AuthenticatedUserPayload;

        next();
    } catch (error) {
        return res.status(401).json({ success: false, message: "Invalid or expired token. Please sign in again." });
    }
};

export const optionalAuthMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.split(" ")[1];
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || "supersecretjwtkey2026") as any;
            let assignedPropertyIds: number[] = [];
            try {
                if (decoded.role === "sub_admin") {
                    const assignRepo = AppDataSource.getRepository(SubAdminAssignment);
                    const assignments = await assignRepo.find({ where: { userId: decoded.id } });
                    assignedPropertyIds = assignments.map(a => a.guestHouseId);
                }
            } catch { }

            // @ts-ignore
            req.user = {
                id: decoded.id,
                email: decoded.email,
                role: decoded.role,
                assignedPropertyIds
            };
        } catch {
            // Ignore invalid token on optional auth
        }
    }
    next();
};

/**
 * Allows Super Admin and Sub-Admin staff
 */
export const adminMiddleware = (req: Request, res: Response, next: NextFunction) => {
    // @ts-ignore
    const user = req.user as AuthenticatedUserPayload | undefined;
    if (!user || !["admin", "super_admin", "sub_admin"].includes(user.role)) {
        return res.status(403).json({ success: false, message: "Forbidden: Administrator or staff credentials required." });
    }
    next();
};

/**
 * Strictly restricted to Super Admin only
 */
export const superAdminOnlyMiddleware = (req: Request, res: Response, next: NextFunction) => {
    // @ts-ignore
    const user = req.user as AuthenticatedUserPayload | undefined;
    if (!user || !["admin", "super_admin"].includes(user.role)) {
        return res.status(403).json({ 
            success: false, 
            message: "Forbidden: This action or metric breakdown is strictly restricted to Super Administrators." 
        });
    }
    next();
};

/**
 * Resolves allowed property IDs for the authenticated user and validates requested propertyId.
 * Returns:
 * - null: Super Admin with "All Properties"
 * - number[]: Array of allowed property IDs
 * Throws an Error with status 403 if a sub-admin requests a property they are not assigned to.
 */
export function resolveAllowedPropertyIds(req: Request): number[] | null {
    // @ts-ignore
    const user = req.user as AuthenticatedUserPayload | undefined;
    if (!user) {
        throw { status: 401, message: "Unauthorized access" };
    }

    const rawProp = req.query.propertyId || req.params.propertyId || req.body?.propertyId;
    let requestedId: number | null = null;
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
            const err: any = new Error("Forbidden: You do not have permission to view or manage this property.");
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
