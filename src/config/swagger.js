const swaggerJsdoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "ShipNow API",
            version: "1.0.0",
            description:
                "API REST para la gestión integral de ShipNow. Permite administrar usuarios, productos, pedidos y entregas, consultar el estado de los envíos, cargar archivos, generar datos simulados y verificar el funcionamiento del sistema."
        },
        servers: [
            {
                url: "http://localhost:3000",
                description: "Servidor local o Docker"
            }
        ],
        tags: [
            {
                name: "Health",
                description: "Verificación del estado de la API y de la conexión con MongoDB"
            },
            {
                name: "Users",
                description: "Gestión de usuarios y carga de documentación"
            },
            {
                name: "Products",
                description: "Gestión del catálogo de productos"
            },
            {
                name: "Orders",
                description: "Gestión de pedidos y comprobantes"
            },
            {
                name: "Deliveries",
                description: "Gestión y seguimiento de entregas"
            },
            {
                name: "Mocks",
                description: "Generación y carga de datos simulados para pruebas"
            },
            {
                name: "Logger",
                description: "Herramientas de validación del sistema de logging"
            }
        ]
    },
    apis: [
        "./src/app.js",
        "./src/routes/*.js",
        "./src/config/swagger/**/*.js"
    ]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;