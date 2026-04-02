"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUserSchema = exports.createUserSchema = void 0;
const zod_1 = require("zod");
exports.createUserSchema = zod_1.z.object({
    body: zod_1.z.object({
        username: zod_1.z.string().min(3),
        password: zod_1.z.string().min(6),
        role: zod_1.z.enum(['Viewer', 'Analyst', 'Admin']),
    }),
});
exports.updateUserSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string().regex(/^\d+$/),
    }),
    body: zod_1.z.object({
        role: zod_1.z.enum(['Viewer', 'Analyst', 'Admin']).optional(),
        status: zod_1.z.enum(['active', 'inactive']).optional(),
        password: zod_1.z.string().min(6).optional(),
    }).refine(data => Object.keys(data).length > 0, {
        message: "At least one field must be updated",
    }),
});
