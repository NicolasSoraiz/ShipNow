const express = require("express");
const deliveryController = require("../controllers/delivery.controller");
const { upload } = require("../config/upload.config");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Deliveries
 *   description: Gestión y seguimiento de entregas
 */

/**
 * @swagger
 * /api/deliveries:
 *   get:
 *     summary: Obtener todas las entregas
 *     description: Obtiene las entregas paginadas, incluyendo los datos del pedido y del conductor.
 *     tags: [Deliveries]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Número de página.
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Cantidad máxima de entregas por página.
 *     responses:
 *       200:
 *         description: Listado de entregas obtenido correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 deliveries:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Delivery'
 *                 totalResults:
 *                   type: integer
 *                   example: 25
 *                 page:
 *                   type: integer
 *                   example: 1
 *                 limit:
 *                   type: integer
 *                   example: 10
 *                 totalPages:
 *                   type: integer
 *                   example: 3
 *       500:
 *         description: Error interno del servidor.
 *
 *   post:
 *     summary: Crear una entrega
 *     description: Asigna un pedido pendiente a un usuario con rol DRIVER. El pedido pasa automáticamente a CONFIRMED y la entrega se crea en estado ASSIGNED.
 *     tags: [Deliveries]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - order
 *               - driver
 *             properties:
 *               order:
 *                 type: string
 *                 description: ID del pedido que se asignará.
 *                 example: 65f1a2b3c4d5e6f789012345
 *               driver:
 *                 type: string
 *                 description: ID del usuario que tiene el rol DRIVER.
 *                 example: 65f1a2b3c4d5e6f789012346
 *     responses:
 *       201:
 *         description: Entrega creada correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Delivery'
 *       400:
 *         description: Datos inválidos, conductor incorrecto o estado del pedido no permitido.
 *       404:
 *         description: Pedido o conductor no encontrado.
 *       409:
 *         description: Ya existe una entrega asociada al pedido.
 *       500:
 *         description: Error interno del servidor.
 */

/**
 * @swagger
 * /api/deliveries/{id}:
 *   get:
 *     summary: Obtener una entrega por ID
 *     description: Obtiene una entrega con los datos del pedido y del conductor asociados.
 *     tags: [Deliveries]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Identificador de MongoDB de la entrega.
 *         example: 65f1a2b3c4d5e6f789012345
 *     responses:
 *       200:
 *         description: Entrega encontrada.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Delivery'
 *       404:
 *         description: Entrega no encontrada.
 *       500:
 *         description: Error interno del servidor.
 */

/**
 * @swagger
 * /api/deliveries/{id}/status:
 *   patch:
 *     summary: Actualizar el estado de una entrega
 *     description: Actualiza el estado respetando las transiciones permitidas. Al pasar a IN_TRANSIT o DELIVERED también actualiza el estado del pedido asociado.
 *     tags: [Deliveries]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Identificador de MongoDB de la entrega.
 *         example: 65f1a2b3c4d5e6f789012345
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [IN_TRANSIT, DELIVERED]
 *                 example: IN_TRANSIT
 *                 description: Nuevo estado permitido para la transición actual.
 *     responses:
 *       200:
 *         description: Estado de la entrega actualizado correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Delivery'
 *       400:
 *         description: Estado inválido o transición no permitida.
 *       404:
 *         description: Entrega no encontrada.
 *       500:
 *         description: Error interno del servidor.
 */

/**
 * @swagger
 * /api/deliveries/{id}/receipts:
 *   post:
 *     summary: Cargar un comprobante de entrega
 *     description: Adjunta un comprobante a una entrega. Admite archivos PDF, JPEG y PNG de hasta 5 MB, según la configuración de carga.
 *     tags: [Deliveries]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Identificador de MongoDB de la entrega.
 *         example: 65f1a2b3c4d5e6f789012345
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - receipt
 *             properties:
 *               receipt:
 *                 type: string
 *                 format: binary
 *                 description: Archivo PDF, JPEG o PNG de hasta 5 MB.
 *     responses:
 *       200:
 *         description: Comprobante asociado correctamente a la entrega.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Delivery'
 *       400:
 *         description: Archivo requerido, formato no permitido o tamaño excedido.
 *       404:
 *         description: Entrega no encontrada.
 *       500:
 *         description: Error interno del servidor.
 */

router.get("/", deliveryController.getAll);
router.get("/:id", deliveryController.getById);
router.post("/", deliveryController.create);
router.patch("/:id/status", deliveryController.updateStatus);
router.post(
    "/:id/receipts",
    upload.single("receipt"),
    deliveryController.addReceipt
);

module.exports = router;