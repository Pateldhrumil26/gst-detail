"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const env_1 = require("./config/env");
let currentPort = env_1.env.port;
const startServer = (port) => {
    const server = app_1.default.listen(port, () => {
        console.log(`==================================================`);
        console.log(`  GST Lookup Express Server Running`);
        console.log(`  Environment: ${env_1.env.nodeEnv}`);
        console.log(`  Port       : ${port}`);
        console.log(`  Data Mode  : ${env_1.env.gstDataMode}`);
        console.log(`  Endpoint   : http://localhost:${port}/api/gst/lookup`);
        console.log(`==================================================`);
    });
    server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.warn(`[WARN] Port ${port} is already in use. Retrying on port ${port + 1}...`);
            setTimeout(() => startServer(port + 1), 500);
        }
        else {
            console.error('Server startup error:', err);
        }
    });
};
startServer(currentPort);
