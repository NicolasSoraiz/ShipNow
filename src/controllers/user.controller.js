const userService = require("../services/user.service");

class UserController {
    async getAll(req, res, next) {
        try {
            const page = Math.max(1, parseInt(req.query.page, 10) || 1);
            const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));

            const result = await userService.getAll(page, limit);

            return res.status(200).json({
                status: "success",
                results: result.users.length,
                pagination: {
                    page: result.page,
                    limit: result.limit,
                    totalPages: result.totalPages,
                    totalResults: result.totalResults
                },
                data: result.users
            });
        } catch (error) {
            return next(error);
        }
    }

    async getById(req, res, next) {
        try {
            const { id } = req.params;

            const user = await userService.getUserById(id);

            return res.status(200).json(user);
        } catch (error) {
            return next(error);
        }
    }

    async create(req, res, next) {
        try {
            const user = await userService.create(req.body);

            return res.status(201).json(user);
        } catch (error) {
            return next(error);
        }
    }

    async uploadDocument(req, res, next) {
        try {
            const { id } = req.params;
            const { documentType } = req.body;

            const user = await userService.addDocument(
                id,
                req.file,
                documentType
            );

            return res.status(200).json({
                status: "success",
                message: "Documento cargado correctamente",
                user
            });
        } catch (error) {
            return next(error);
        }
    }
}

module.exports = new UserController();