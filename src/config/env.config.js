const dotenv = require("dotenv");

const requestedEnvironment = process.env.NODE_ENV || "development";
const envFile = requestedEnvironment === "test" ? ".env.test" : ".env";

dotenv.config({ path: envFile });

const nodeEnv = process.env.NODE_ENV || "development";

const validEnvironments = ["development", "test", "production"];

if (!validEnvironments.includes(nodeEnv)) {
    throw new Error(`NODE_ENV inválido: ${nodeEnv}`);
}

const requiredEnvVariables = ["PORT", "MONGODB_URI"];

for (const variable of requiredEnvVariables) {
    if (!process.env[variable]) {
        throw new Error(`Falta la variable de entorno: ${variable}`);
    }
}

const port = Number(process.env.PORT);

if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error("PORT debe ser un número entero entre 1 y 65535");
}

const mongodbUri = process.env.MONGODB_URI;

if (!/^mongodb(\+srv)?:\/\//.test(mongodbUri)) {
    throw new Error("MONGODB_URI debe ser una URI válida de MongoDB");
}

const validLogLevels = [
    "debug",
    "http",
    "info",
    "warning",
    "error",
    "fatal"
];

const defaultLogLevel = nodeEnv === "development" ? "debug" : "info";
const logLevel = process.env.LOG_LEVEL || defaultLogLevel;

if (!validLogLevels.includes(logLevel)) {
    throw new Error(`LOG_LEVEL inválido: ${logLevel}`);
}

const env = Object.freeze({
    port,
    mongodbUri,
    nodeEnv,
    logLevel
});

module.exports = env;