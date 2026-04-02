"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("../controllers/user.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const user_schema_1 = require("../schemas/user.schema");
const router = (0, express_1.Router)();
// Only admin can manage users
router.use(auth_middleware_1.authenticate);
router.use((0, auth_middleware_1.requireRole)(['Admin']));
router.get('/', user_controller_1.getUsers);
router.get('/:id', user_controller_1.getUserById);
router.post('/', (0, validate_middleware_1.validate)(user_schema_1.createUserSchema), user_controller_1.createUser);
router.patch('/:id', (0, validate_middleware_1.validate)(user_schema_1.updateUserSchema), user_controller_1.updateUser);
exports.default = router;
