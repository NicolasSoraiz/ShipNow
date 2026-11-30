const { expect } = require("chai");
const request = require("supertest");
const app = require("../../src/app");
const fs = require("fs/promises");
const path = require("path");

describe("Pruebas funcionales - Entregas", function () {
    let userId;
    let driverId;
    let productId;
    let orderId;
    let deliveryId;

    before(async function () {
        const userResponse = await request(app)
            .post("/api/users")
            .send({
                name: "Usuario para entregas",
                email: "usuario.entregas@shipnow.com"
            });

        expect(userResponse.status).to.equal(201);
        userId = userResponse.body._id;

        const driverResponse = await request(app)
            .post("/api/users")
            .send({
                name: "Conductor para entregas",
                email: "conductor.entregas@shipnow.com",
                role: "DRIVER"
            });

        expect(driverResponse.status).to.equal(201);
        driverId = driverResponse.body._id;

        const productResponse = await request(app)
            .post("/api/products")
            .send({
                name: "Producto para entregas",
                description: "Producto de prueba",
                price: 2000,
                stock: 10
            });

        expect(productResponse.status).to.equal(201);
        productId = productResponse.body._id;

        const orderResponse = await request(app)
            .post("/api/orders")
            .send({
                user: userId,
                items: [
                    {
                        product: productId,
                        quantity: 2
                    }
                ]
            });

        expect(orderResponse.status).to.equal(201);
        orderId = orderResponse.body._id;
    });

    describe("POST /api/deliveries", function () {
        it("Debe crear una entrega y asignarle un conductor", async function () {
            const response = await request(app)
                .post("/api/deliveries")
                .send({
                    order: orderId,
                    driver: driverId
                });

            expect(response.status).to.equal(201);
            expect(response.body).to.have.property("_id");
            expect(response.body.status).to.equal("ASSIGNED");

            deliveryId = response.body._id;
        });

        it("Debe rechazar una entrega sin conductor", async function () {
            const response = await request(app)
                .post("/api/deliveries")
                .send({
                    order: orderId,
                    driver: userId
                });

            expect(response.status).to.equal(400);
            expect(response.body).to.have.property("status", "error");
        });

        it("Debe rechazar una segunda entrega para el mismo pedido", async function () {
            const response = await request(app)
                .post("/api/deliveries")
                .send({
                    order: orderId,
                    driver: driverId
                });

            expect(response.status).to.equal(409);
            expect(response.body).to.have.property("status", "error");
        });
    });

    describe("GET /api/deliveries", function () {
        it("Debe obtener la lista de entregas", async function () {
            const response = await request(app)
                .get("/api/deliveries");

            expect(response.status).to.equal(200);
            expect(response.body).to.have.property("status", "success");
            expect(response.body).to.have.property("deliveries");
            expect(response.body.deliveries).to.be.an("array");
        });
    });

    describe("GET /api/deliveries/:id", function () {
        it("Debe obtener una entrega por su ID", async function () {
            const response = await request(app)
                .get(`/api/deliveries/${deliveryId}`);

            expect(response.status).to.equal(200);
            expect(response.body).to.have.property("status", "success");
            expect(response.body.data).to.have.property("_id", deliveryId);
        });

        it("Debe devolver error para una entrega inexistente", async function () {
            const response = await request(app)
                .get("/api/deliveries/671a8b2c3d4e5f60718293a4");

            expect(response.status).to.equal(404);
            expect(response.body).to.have.property("code", "DELIVERY_NOT_FOUND");
        });
    });

    describe("PATCH /api/deliveries/:id/status", function () {
        it("Debe cambiar el estado de ASSIGNED a IN_TRANSIT", async function () {
            const response = await request(app)
                .patch(`/api/deliveries/${deliveryId}/status`)
                .send({ status: "IN_TRANSIT" });

            expect(response.status).to.equal(200);
            expect(response.body.data.status).to.equal("IN_TRANSIT");
        });

        it("Debe cambiar el estado de IN_TRANSIT a DELIVERED", async function () {
            const response = await request(app)
                .patch(`/api/deliveries/${deliveryId}/status`)
                .send({ status: "DELIVERED" });

            expect(response.status).to.equal(200);
            expect(response.body.data.status).to.equal("DELIVERED");
            expect(response.body.data.deliveredAt).to.exist;
        });

        it("Debe rechazar una transición de estado inválida", async function () {
            const response = await request(app)
                .patch(`/api/deliveries/${deliveryId}/status`)
                .send({ status: "ASSIGNED" });

            expect(response.status).to.equal(400);
            expect(response.body).to.have.property("status", "error");
        });
    });

    describe("POST /api/deliveries/:id/receipts", function () {
        it("Debe cargar un comprobante PDF correctamente", async function () {
            const response = await request(app)
                .post(`/api/deliveries/${deliveryId}/receipts`)
                .attach(
                    "receipt",
                    Buffer.from("%PDF-1.4\nComprobante de prueba"),
                    {
                        filename: "comprobante.pdf",
                        contentType: "application/pdf"
                    }
                );

            expect(response.status).to.equal(200);
            expect(response.body).to.have.property("status", "success");
            expect(response.body.data).to.have.property("receipts");
            expect(response.body.data.receipts).to.be.an("array");
            expect(response.body.data.receipts).to.have.lengthOf(1);

            const receipt = response.body.data.receipts[0];

            expect(receipt.originalName).to.equal("comprobante.pdf");
            expect(receipt.mimetype).to.equal("application/pdf");
            expect(receipt.filename).to.be.a("string");
            expect(receipt.size).to.be.greaterThan(0);

            await fs.unlink(
                path.join(
                    process.cwd(),
                    "uploads",
                    "receipts",
                    receipt.filename
                )
            );
        });

        it("Debe rechazar un comprobante con formato no permitido", async function () {
            const response = await request(app)
                .post(`/api/deliveries/${deliveryId}/receipts`)
                .attach(
                    "receipt",
                    Buffer.from("Archivo de texto no permitido"),
                    {
                        filename: "comprobante.txt",
                        contentType: "text/plain"
                    }
                );

            expect(response.status).to.equal(400);
            expect(response.body).to.have.property("status", "error");
            expect(response.body).to.have.property(
                "code",
                "INVALID_FILE_TYPE"
            );
        });

        it("Debe rechazar un comprobante que supere los 5 MB", async function () {
            const response = await request(app)
                .post(`/api/deliveries/${deliveryId}/receipts`)
                .attach(
                    "receipt",
                    Buffer.alloc(5 * 1024 * 1024 + 1),
                    {
                        filename: "comprobante.pdf",
                        contentType: "application/pdf"
                    }
                );

            expect(response.status).to.equal(400);
            expect(response.body).to.have.property("status", "error");
            expect(response.body).to.have.property(
                "code",
                "FILE_TOO_LARGE"
            );
        });
    });
});