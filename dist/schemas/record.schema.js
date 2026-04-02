"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRecordsQuerySchema = exports.updateRecordSchema = exports.createRecordSchema = void 0;
const zod_1 = require("zod");
exports.createRecordSchema = zod_1.z.object({
    body: zod_1.z.object({
        amount: zod_1.z.number().positive(),
        type: zod_1.z.enum(['income', 'expense']),
        category: zod_1.z.string().min(1),
        date: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
        notes: zod_1.z.string().optional(),
    }),
});
exports.updateRecordSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string().regex(/^\d+$/),
    }),
    body: zod_1.z.object({
        amount: zod_1.z.number().positive().optional(),
        type: zod_1.z.enum(['income', 'expense']).optional(),
        category: zod_1.z.string().min(1).optional(),
        date: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD").optional(),
        notes: zod_1.z.string().optional(),
    }).refine(data => Object.keys(data).length > 0, {
        message: "At least one field must be updated",
    }),
});
exports.getRecordsQuerySchema = zod_1.z.object({
    query: zod_1.z.object({
        type: zod_1.z.enum(['income', 'expense']).optional(),
        category: zod_1.z.string().optional(),
        startDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        endDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    }),
});
