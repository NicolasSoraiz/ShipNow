/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       description: Usuario registrado en ShipNow.
 *       properties:
 *         _id:
 *           type: string
 *           example: 671a8b2c3d4e5f60718293a4
 *         name:
 *           type: string
 *           example: Juan Pérez
 *         email:
 *           type: string
 *           format: email
 *           example: juan@example.com
 *         role:
 *           type: string
 *           example: USER
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - _id
 *         - name
 *         - email
 *         - role
 *
 *     Product:
 *       type: object
 *       description: Producto disponible en el catálogo de ShipNow.
 *       properties:
 *         _id:
 *           type: string
 *           example: 671a8b2c3d4e5f60718293a4
 *         name:
 *           type: string
 *           example: Paquete estándar
 *         description:
 *           type: string
 *           example: Envío de paquete mediano
 *         price:
 *           type: number
 *           minimum: 0
 *           example: 1500
 *         stock:
 *           type: number
 *           minimum: 0
 *           example: 20
 *         status:
 *           type: string
 *           enum:
 *             - AVAILABLE
 *             - OUT_OF_STOCK
 *           default: AVAILABLE
 *           example: AVAILABLE
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - _id
 *         - name
 *         - description
 *         - price
 *         - stock
 *         - status
 *
 *     OrderItem:
 *       type: object
 *       description: Producto y cantidad incluidos en un pedido.
 *       properties:
 *         product:
 *           type: string
 *           description: Identificador del producto.
 *           example: 671a8b2c3d4e5f60718293a4
 *         quantity:
 *           type: integer
 *           minimum: 1
 *           example: 2
 *       required:
 *         - product
 *         - quantity
 *
 *     Order:
 *       type: object
 *       description: Pedido registrado en ShipNow.
 *       properties:
 *         _id:
 *           type: string
 *           example: 671a8b2c3d4e5f60718293a4
 *         user:
 *           type: string
 *           example: 671a8b2c3d4e5f60718293a4
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/OrderItem'
 *         status:
 *           type: string
 *           example: PENDING
 *         priority:
 *           type: string
 *           example: MEDIUM
 *         total:
 *           type: number
 *           minimum: 0
 *           example: 3000
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - _id
 *         - user
 *         - items
 *         - status
 *         - priority
 *         - total
 *
 *     DeliveryReceipt:
 *       type: object
 *       description: Comprobante adjunto a una entrega.
 *       properties:
 *         _id:
 *           type: string
 *           example: 671a8b2c3d4e5f60718293a4
 *         originalName:
 *           type: string
 *           example: comprobante.pdf
 *         filename:
 *           type: string
 *           example: 550e8400-e29b-41d4-a716-446655440000.pdf
 *         path:
 *           type: string
 *           example: uploads/receipts/comprobante.pdf
 *         mimetype:
 *           type: string
 *           example: application/pdf
 *         size:
 *           type: number
 *           example: 204800
 *         uploadedAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - originalName
 *         - filename
 *         - path
 *         - mimetype
 *         - size
 *
 *     Delivery:
 *       type: object
 *       description: Entrega asociada a un pedido y a un conductor.
 *       properties:
 *         _id:
 *           type: string
 *           example: 671a8b2c3d4e5f60718293a4
 *         order:
 *           oneOf:
 *             - type: string
 *               description: Identificador del pedido.
 *             - $ref: '#/components/schemas/Order'
 *         driver:
 *           oneOf:
 *             - type: string
 *               description: Identificador del conductor.
 *             - $ref: '#/components/schemas/User'
 *         status:
 *           type: string
 *           enum:
 *             - PENDING
 *             - ASSIGNED
 *             - IN_TRANSIT
 *             - DELIVERED
 *           example: ASSIGNED
 *         deliveredAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: null
 *         receipts:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/DeliveryReceipt'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - _id
 *         - order
 *         - driver
 *         - status
 *
 *     ErrorResponse:
 *       type: object
 *       description: Respuesta uniforme para errores de la API.
 *       properties:
 *         status:
 *           type: string
 *           example: error
 *         code:
 *           type: string
 *           example: USER_NOT_FOUND
 *         message:
 *           type: string
 *           example: Usuario no encontrado
 *       required:
 *         - status
 *         - code
 *         - message
 *
 *     SuccessResponse:
 *       type: object
 *       description: Respuesta exitosa genérica.
 *       properties:
 *         status:
 *           type: string
 *           example: success
 *         message:
 *           type: string
 *           example: Operación realizada correctamente
 */