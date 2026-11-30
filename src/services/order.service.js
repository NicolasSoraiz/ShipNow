const orderRepository = require("../repositories/order.repository");
const userRepository = require("../repositories/user.repository");
const productRepository = require("../repositories/product.repository");
const CustomError = require("../errors/custom.error");
const ERROR_DICTIONARY = require("../errors/error.dictionary");
const { ORDER_STATUS, ORDER_PRIORITY } = require("../constants");
const logger = require("../config/logger");
const fs = require("fs/promises");

class OrderService {
    async getAll(page = 1, limit = 10) {
        return orderRepository.getAll(page, limit);
    }

    async getById(id) {
        const order = await orderRepository.getById(id);

        if (!order) {
            const error = ERROR_DICTIONARY.ORDER_NOT_FOUND;

            throw new CustomError(
                error.message,
                "ORDER_NOT_FOUND",
                error.statusCode
            );
        }

        return order;
    }

    async create(data) {
        const user = await userRepository.getById(data.user);

        if (!user) {
            const error = ERROR_DICTIONARY.USER_NOT_FOUND;

            throw new CustomError(
                error.message,
                "USER_NOT_FOUND",
                error.statusCode
            );
        }

        if (!Array.isArray(data.items) || data.items.length === 0) {
            const error = ERROR_DICTIONARY.INVALID_ORDER_ITEMS;

            throw new CustomError(
                error.message,
                "INVALID_ORDER_ITEMS",
                error.statusCode
            );
        }

        let total = 0;

        const productQuantities = new Map();

        for (const item of data.items) {
            if (!Number.isInteger(item.quantity) || item.quantity < 1) {
                const error = ERROR_DICTIONARY.INVALID_ORDER_QUANTITY;

                throw new CustomError(
                    error.message,
                    "INVALID_ORDER_QUANTITY",
                    error.statusCode
                );
            }

            const productId = item.product.toString();

            const currentQuantity = productQuantities.get(productId) || 0;

            productQuantities.set(
                productId,
                currentQuantity + item.quantity
            );
        }

        for (const [productId, quantity] of productQuantities) {
            const product = await productRepository.getById(productId);

            if (!product) {
                const error = ERROR_DICTIONARY.PRODUCT_NOT_FOUND;

                throw new CustomError(
                    error.message,
                    "PRODUCT_NOT_FOUND",
                    error.statusCode
                );
            }

            if (product.stock < quantity) {
                const error = ERROR_DICTIONARY.INSUFFICIENT_STOCK;

                throw new CustomError(
                    error.message,
                    "INSUFFICIENT_STOCK",
                    error.statusCode
                );
            }

            total += product.price * quantity;
        }

        const priority = data.priority || ORDER_PRIORITY.MEDIUM;

        if (!Object.values(ORDER_PRIORITY).includes(priority)) {
            const error = ERROR_DICTIONARY.INVALID_ORDER_PRIORITY;

            throw new CustomError(
                error.message,
                "INVALID_ORDER_PRIORITY",
                error.statusCode
            );
        }

        const orderData = {
            ...data,
            total,
            status: ORDER_STATUS.PENDING,
            priority
        };

        return orderRepository.create(orderData);
    }

    async updateStatus(orderId, newStatus) {
        const order = await this.getById(orderId);

        if (!Object.values(ORDER_STATUS).includes(newStatus)) {
            const error = ERROR_DICTIONARY.INVALID_ORDER_STATUS;

            throw new CustomError(
                error.message,
                "INVALID_ORDER_STATUS",
                error.statusCode
            );
        }

        const allowedTransitions = {
            [ORDER_STATUS.PENDING]: [
                ORDER_STATUS.CONFIRMED,
                ORDER_STATUS.CANCELLED
            ],
            [ORDER_STATUS.CONFIRMED]: [
                ORDER_STATUS.IN_TRANSIT,
                ORDER_STATUS.CANCELLED
            ],
            [ORDER_STATUS.IN_TRANSIT]: [
                ORDER_STATUS.DELIVERED
            ]
        };

        const allowedStatuses = allowedTransitions[order.status] || [];

        if (!allowedStatuses.includes(newStatus)) {
            const error = ERROR_DICTIONARY.INVALID_ORDER_STATUS_TRANSITION;

            throw new CustomError(
                error.message,
                "INVALID_ORDER_STATUS_TRANSITION",
                error.statusCode
            );
        }

        return orderRepository.updateStatus(orderId, newStatus);
    }

    async addReceipt(orderId, file) {
        try {
            if (!file) {
                const error = ERROR_DICTIONARY.FILE_REQUIRED;

                throw new CustomError(
                    error.message,
                    "FILE_REQUIRED",
                    error.statusCode
                );
            }

            await this.getById(orderId);

            const receiptData = {
                originalName: file.originalname,
                filename: file.filename,
                path: `uploads/receipts/${file.filename}`,
                mimetype: file.mimetype,
                size: file.size,
                uploadedAt: new Date()
            };

            const order = await orderRepository.addReceipt(
                orderId,
                receiptData
            );

            if (!order) {
                throw new CustomError(
                    "Pedido no encontrado",
                    "ORDER_NOT_FOUND",
                    404
                );
            }

            logger.info(
                `[UPLOAD] Comprobante asociado correctamente al pedido ${orderId}`
            );

            return order;

        } catch (error) {
            if (file?.path) {
                try {
                    await fs.unlink(file.path);
                } catch (cleanupError) {
                    if (cleanupError.code !== "ENOENT") {
                        logger.error(
                            `[UPLOAD] Error al eliminar archivo temporal: ${cleanupError.message}`
                        );
                    }
                }
            }

            throw error;
        }
    }
}

module.exports = new OrderService();