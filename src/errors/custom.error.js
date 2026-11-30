class CustomError extends Error {
    constructor(message, code, statusCode) {
        super(message);

        this.name = "CustomError";
        this.code = code;
        this.statusCode = statusCode;

        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = CustomError;