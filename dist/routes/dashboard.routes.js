"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dashboard_controller_1 = require("../controllers/dashboard.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const dashboard_schema_1 = require("../schemas/dashboard.schema");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticate);
// Viewers, Analysts, and Admins can see the dashboard summary
router.get('/summary', (0, auth_middleware_1.requireRole)(['Viewer', 'Analyst', 'Admin']), (0, validate_middleware_1.validate)(dashboard_schema_1.dashboardSummarySchema), dashboard_controller_1.getSummary);
exports.default = router;
