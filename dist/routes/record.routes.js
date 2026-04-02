"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const record_controller_1 = require("../controllers/record.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const record_schema_1 = require("../schemas/record.schema");
const router = (0, express_1.Router)();
// Everyone authenticated can view
router.use(auth_middleware_1.authenticate);
// List and get by ID are allowed for Admin and Analyst
router.get('/', (0, auth_middleware_1.requireRole)(['Admin', 'Analyst']), (0, validate_middleware_1.validate)(record_schema_1.getRecordsQuerySchema), record_controller_1.getRecords);
router.get('/:id', (0, auth_middleware_1.requireRole)(['Admin', 'Analyst']), record_controller_1.getRecordById);
// Create, Update, Delete are only for Admin
router.post('/', (0, auth_middleware_1.requireRole)(['Admin']), (0, validate_middleware_1.validate)(record_schema_1.createRecordSchema), record_controller_1.createRecord);
router.patch('/:id', (0, auth_middleware_1.requireRole)(['Admin']), (0, validate_middleware_1.validate)(record_schema_1.updateRecordSchema), record_controller_1.updateRecord);
router.delete('/:id', (0, auth_middleware_1.requireRole)(['Admin']), record_controller_1.deleteRecord);
exports.default = router;
