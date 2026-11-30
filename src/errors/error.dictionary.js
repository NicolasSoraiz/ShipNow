const ERROR_DICTIONARY = Object.freeze({
    USER_NOT_FOUND: {
        message: "Usuario no encontrado",
        statusCode: 404
    },
    PRODUCT_NOT_FOUND: {
        message: "Producto no encontrado",
        statusCode: 404
    },
    ORDER_NOT_FOUND: {
        message: "Pedido no encontrado",
        statusCode: 404
    },
    DELIVERY_NOT_FOUND: {
        message: "Entrega no encontrada",
        statusCode: 404
    },
    INVALID_MOCK_QUANTITY: {
        message: "La cantidad de mocks debe ser un número entero mayor que 0",
        statusCode: 400
    },
    MOCK_SEED_ERROR: {
        message: "No se pudieron cargar los datos de prueba",
        statusCode: 500
    },
    INVALID_DATA: {
        message: "Los datos enviados no son válidos",
        statusCode: 400
    },
    FILE_REQUIRED: {
        message: "Debe enviar un archivo",
        statusCode: 400
    },
    INVALID_FILE_TYPE: {
        message: "El tipo de archivo no está permitido. Formatos aceptados: PDF, JPG y PNG",
        statusCode: 400
    },
    FILE_TOO_LARGE: {
        message: "El archivo supera el tamaño máximo permitido de 5 MB",
        statusCode: 400
    },
    INVALID_DOCUMENT_TYPE: {
        message: "El tipo de documento no es válido. Valores permitidos: DNI, LICENSE y OTHER",
        statusCode: 400
    },
    FILE_UPLOAD_ERROR: {
        message: "No se pudo guardar el archivo",
        statusCode: 500
    },
    DELIVERY_ALREADY_EXISTS: {
        message: "El pedido ya tiene una entrega asignada",
        statusCode: 409
    },
    DRIVER_NOT_FOUND: {
        message: "Conductor no encontrado",
        statusCode: 404
    },
    INVALID_DRIVER: {
        message: "El usuario seleccionado no tiene el rol de conductor",
        statusCode: 400
    },
    INVALID_ORDER_STATUS: {
        message: "El pedido no se encuentra en un estado válido para asignar una entrega",
        statusCode: 400
    },
    INVALID_ORDER_STATUS_TRANSITION: {
        message: "La transición de estado del pedido no está permitida",
        statusCode: 400
    },
    INVALID_DELIVERY_STATUS_TRANSITION: {
        message: "La transición de estado de la entrega no está permitida",
        statusCode: 400
    },
    INVALID_USER_ROLE: {
        message: "El rol del usuario no es válido",
        statusCode: 400
    },
    INVALID_ORDER_PRIORITY: {
        message: "La prioridad del pedido no es válida",
        statusCode: 400
    },
    INVALID_ORDER_ITEMS: {
        message: "El pedido debe contener al menos un producto",
        statusCode: 400
    },
    INVALID_ORDER_QUANTITY: {
        message: "La cantidad debe ser un número entero mayor que 0",
        statusCode: 400
    },
    INSUFFICIENT_STOCK: {
        message: "Stock insuficiente para el producto solicitado",
        statusCode: 400
    },
    INVALID_DELIVERY_STATUS: {
        message: "El estado de entrega enviado no es válido",
        statusCode: 400
    },
    PAYLOAD_TOO_LARGE: {
        message: "El cuerpo de la solicitud supera el tamaño máximo permitido",
        statusCode: 413
    }
});

module.exports = ERROR_DICTIONARY;