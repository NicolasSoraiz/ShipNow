const Delivery = require("../models/Delivery");

class DeliveryRepository {
    async getAll(page = 1, limit = 10) {
        const skip = (page - 1) * limit;

        const [deliveries, totalResults] = await Promise.all([
            Delivery.find()
                .populate("order")
                .populate("driver", "name email role")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Delivery.countDocuments()
        ]);

        return {
            deliveries,
            totalResults,
            page,
            limit,
            totalPages: Math.ceil(totalResults / limit)
        };
    }

    async getById(id) {
        return Delivery.findById(id)
            .populate("order")
            .populate("driver", "name email role");
    }

    async getByOrder(orderId) {
        return Delivery.findOne({ order: orderId });
    }

    async create(data) {
        return Delivery.create(data);
    }

    async update(id, data) {
        return Delivery.findByIdAndUpdate(
            id,
            { $set: data },
            {
                returnDocument: "after",
                runValidators: true
            }
        )
            .populate("order")
            .populate("driver", "name email role");
    }

    async addReceipt(deliveryId, receiptData) {
        return Delivery.findByIdAndUpdate(
            deliveryId,
            { $push: { receipts: receiptData } },
            { returnDocument: "after", runValidators: true }
        )
            .populate("order")
            .populate("driver", "name email role");
    }
}

module.exports = new DeliveryRepository();