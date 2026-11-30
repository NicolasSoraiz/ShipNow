const express = require("express");
const mongoose = require("mongoose");
const swaggerUi = require("swagger-ui-express");

const env = require("./config/env.config");
const swaggerSpec = require("./config/swagger");

const productRoutes = require("./routes/product.routes");
const userRoutes = require("./routes/user.routes");
const orderRoutes = require("./routes/order.routes");
const deliveryRoutes = require("./routes/delivery.routes");
const mockRoutes = require("./routes/mock.routes");
const loggerRoutes = require("./routes/logger.routes");

const errorMiddleware = require("./middlewares/error.middlewares");
const CustomError = require("./errors/custom.error");

const app = express();

app.use(express.json({ limit: "100kb" }));

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Verificar el estado de la API y MongoDB
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API y base de datos funcionando correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: ShipNow API funcionando correctamente
 *                 environment:
 *                   type: string
 *                   example: production
 *                 database:
 *                   type: string
 *                   example: connected
 *                 uptime:
 *                   type: number
 *                   example: 125.45
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       503:
 *         description: La conexión con MongoDB no está disponible
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 message:
 *                   type: string
 *                   example: La conexión con MongoDB no está disponible
 *                 environment:
 *                   type: string
 *                   example: production
 *                 database:
 *                   type: string
 *                   example: disconnected
 *                 uptime:
 *                   type: number
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 */

app.get("/health", (req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1;

    return res.status(databaseConnected ? 200 : 503).json({
        status: databaseConnected ? "success" : "error",
        message: databaseConnected
            ? "ShipNow API funcionando correctamente"
            : "La conexión con MongoDB no está disponible",
        environment: env.nodeEnv,
        database: databaseConnected ? "connected" : "disconnected",
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

app.use(
    "/api/docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec)
);

app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/deliveries", deliveryRoutes);

if (env.nodeEnv !== "production") {
    app.use("/api/mocks", mockRoutes);
    app.use("/api/logger", loggerRoutes);
}

app.use((req, res, next) => {
    next(
        new CustomError(
            "Ruta no encontrada",
            "ROUTE_NOT_FOUND",
            404
        )
    );
});

app.use(errorMiddleware);

module.exports = app;