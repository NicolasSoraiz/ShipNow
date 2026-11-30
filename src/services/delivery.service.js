const deliveryRepository = require("../repositories/delivery.repository");
const orderService = require("./order.service");
const userRepository = require("../repositories/user.repository");
const CustomError = require("../errors/custom.error");
const ERROR_DICTIONARY = require("../errors/error.dictionary");
const { ROLES, ORDER_STATUS, DELIVERY_STATUS } = require("../constants");
const logger = require("../config/logger");
const fs = require("fs/promises");

class DeliveryService {
    async getAll(page = 1, limit = 10) {
        return deliveryRepository.getAll(page, limit);
    }

    async getById(id) {
        const delivery = await deliveryRepository.getById(id);

        if (!delivery) {
            const error = ERROR_DICTIONARY.DELIVERY_NOT_FOUND;

            throw new CustomError(
                error.message,
                "DELIVERY_NOT_FOUND",
                error.statusCode
            );
        }

        return delivery;
    }

    async create(data) {
        const order = await orderService.getById(data.order);

        const driver = await userRepository.getById(data.driver);

        if (!driver) {
            const error = ERROR_DICTIONARY.DRIVER_NOT_FOUND;

            throw new CustomError(
                error.message,
                "DRIVER_NOT_FOUND",
                error.statusCode
            );
        }

        if (driver.role !== ROLES.DRIVER) {
            const error = ERROR_DICTIONARY.INVALID_DRIVER;

            throw new CustomError(
                error.message,
                "INVALID_DRIVER",
                error.statusCode
            );
        }

        const existingDelivery = await deliveryRepository.getByOrder(data.order);

        if (existingDelivery) {
            const error = ERROR_DICTIONARY.DELIVERY_ALREADY_EXISTS;

            throw new CustomError(
                error.message,
                "DELIVERY_ALREADY_EXISTS",
                error.statusCode
            );
        }

        if (order.status !== ORDER_STATUS.PENDING) {
            const error = ERROR_DICTIONARY.INVALID_ORDER_STATUS;

            throw new CustomError(
                error.message,
                "INVALID_ORDER_STATUS",
                error.statusCode
            );
        }

        const delivery = await deliveryRepository.create({
            order: data.order,
            driver: data.driver,
            status: DELIVERY_STATUS.ASSIGNED
        });

        await orderService.updateStatus(data.order, ORDER_STATUS.CONFIRMED);

        logger.info(`[DELIVERY] Entrega asignada al pedido ${data.order}`);

        return delivery;
    }

    async updateStatus(deliveryId, newStatus) {
        const delivery = await this.getById(deliveryId);

        if (!Object.values(DELIVERY_STATUS).includes(newStatus)) {
            const error = ERROR_DICTIONARY.INVALID_DELIVERY_STATUS;

            throw new CustomError(
                error.message,
                "INVALID_DELIVERY_STATUS",
                error.statusCode
            );
        }

        const allowedTransitions = {
            [DELIVERY_STATUS.ASSIGNED]: [
                DELIVERY_STATUS.IN_TRANSIT
            ],
            [DELIVERY_STATUS.IN_TRANSIT]: [
                DELIVERY_STATUS.DELIVERED
            ]
        };

        const allowedStatuses = allowedTransitions[delivery.status] || [];

        if (!allowedStatuses.includes(newStatus)) {
            const error = ERROR_DICTIONARY.INVALID_DELIVERY_STATUS_TRANSITION;

            throw new CustomError(
                error.message,
                "INVALID_DELIVERY_STATUS_TRANSITION",
                error.statusCode
            );
        }

        if (newStatus === DELIVERY_STATUS.IN_TRANSIT) {
            await orderService.updateStatus(
                delivery.order._id,
                ORDER_STATUS.IN_TRANSIT
            );
        }

        if (newStatus === DELIVERY_STATUS.DELIVERED) {
            await orderService.updateStatus(
                delivery.order._id,
                ORDER_STATUS.DELIVERED
            );
        }

        const updatedDelivery = await deliveryRepository.update(deliveryId, {
            status: newStatus,
            deliveredAt: newStatus === DELIVERY_STATUS.DELIVERED
                ? new Date()
                : null
        });

        if (!updatedDelivery) {
            const error = ERROR_DICTIONARY.DELIVERY_NOT_FOUND;

            throw new CustomError(
                error.message,
                "DELIVERY_NOT_FOUND",
                error.statusCode
            );
        }

        logger.info(
            `[DELIVERY] Entrega ${deliveryId} actualizada a ${newStatus}`
        );

        return updatedDelivery;
    }

    async addReceipt(deliveryId, file) {
        try {
            if (!file) {
                const error = ERROR_DICTIONARY.FILE_REQUIRED;

                throw new CustomError(
                    error.message,
                    "FILE_REQUIRED",
                    error.statusCode
                );
            }

            await this.getById(deliveryId);

            const receiptData = {
                originalName: file.originalname,
                filename: file.filename,
                path: `uploads/receipts/${file.filename}`,
                mimetype: file.mimetype,
                size: file.size,
                uploadedAt: new Date()
            };

            const delivery = await deliveryRepository.addReceipt(
                deliveryId,
                receiptData
            );

            if (!delivery) {
                const error = ERROR_DICTIONARY.DELIVERY_NOT_FOUND;

                throw new CustomError(
                    error.message,
                    "DELIVERY_NOT_FOUND",
                    error.statusCode
                );
            }

            logger.info(
                `[DELIVERY] Comprobante asociado a la entrega ${deliveryId}`
            );

            return delivery;
        } catch (error) {
            if (file?.path) {
                try {
                    await fs.unlink(file.path);
                } catch (cleanupError) {
                    if (cleanupError.code !== "ENOENT") {
                        logger.error(
                            `[DELIVERY] Error al eliminar archivo: ${cleanupError.message}`
                        );
                    }
                }
            }

            throw error;
        }
    }
}

module.exports = new DeliveryService();