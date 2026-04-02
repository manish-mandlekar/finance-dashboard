"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dashboardSummarySchema = void 0;
const zod_1 = require("zod");
exports.dashboardSummarySchema = zod_1.z.object({
    query: zod_1.z.object({
        startDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD").optional(),
        endDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD").optional(),
    }),
});
