const winston = require("winston");
const DailyRotateFile = require("winston-daily-rotate-file");
const path = require("path");
const env = require("./env.config");

const { combine, timestamp, printf, colorize, errors } = winston.format;

const levels = {
    debug: 5,
    http: 4,
    info: 3,
    warning: 2,
    error: 1,
    fatal: 0
};

const colors = {
    debug: "blue",
    http: "magenta",
    info: "green",
    warning: "yellow",
    error: "red",
    fatal: "red"
};

winston.addColors(colors);

const configuredLogLevel = env.logLevel;

if (!Object.prototype.hasOwnProperty.call(levels, configuredLogLevel)) {
    throw new Error(`LOG_LEVEL inválido: ${configuredLogLevel}`);
}

const logFormat = printf(({ timestamp, level, message, stack }) => {
    return `${timestamp} [${level}] ${stack || message}`;
});

const baseFormat = combine(
    errors({ stack: true }),
    timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    logFormat
);

const transports = [
    new DailyRotateFile({
        dirname: path.join(process.cwd(), "logs"),
        filename: "combined-%DATE%.log",
        datePattern: "YYYY-MM-DD",
        maxSize: "10m",
        maxFiles: "14d",
        level: configuredLogLevel
    }),

    new DailyRotateFile({
        dirname: path.join(process.cwd(), "logs"),
        filename: "error-%DATE%.log",
        datePattern: "YYYY-MM-DD",
        maxSize: "10m",
        maxFiles: "14d",
        level: "error"
    })
];

if (env.nodeEnv === "development") {
    transports.push(
        new winston.transports.Console({
            level: configuredLogLevel,
            format: combine(
                colorize(),
                timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
                errors({ stack: true }),
                logFormat
            )
        })
    );
}

const logger = winston.createLogger({
    levels,
    level: configuredLogLevel,
    format: baseFormat,
    transports
});

module.exports = logger;