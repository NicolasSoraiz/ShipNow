const deliveryService = require("../services/delivery.service");

class DeliveryController {
    async getAll(req, res, next) {
        try {
            const page = Math.max(1, Number(req.query.page) || 1);
            const limit = Math.min(
                100,
                Math.max(1, Number(req.query.limit) || 10)
            );

            const result = await deliveryService.getAll(page, limit);

            return res.status(200).json({
                status: "success",
                ...result
            });
        } catch (error) {
            next(error);
        }
    }

    async getById(req, res, next) {
        try {
            const delivery = await deliveryService.getById(req.params.id);

            return res.status(200).json({
                status: "success",
                data: delivery
            });
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const delivery = await deliveryService.create(req.body);

            return res.status(201).json(delivery);
        } catch (error) {
            next(error);
        }
    }

    async updateStatus(req, res, next) {
        try {
            const { status } = req.body;

            const delivery = await deliveryService.updateStatus(
                req.params.id,
                status
            );

            return res.status(200).json({
                status: "success",
                data: delivery
            });
        } catch (error) {
            next(error);
        }
    }

    async addReceipt(req, res, next) {
        try {
            const delivery = await deliveryService.addReceipt(
                req.params.id,
                req.file
            );

            return res.status(200).json({
                status: "success",
                data: delivery
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new DeliveryController();