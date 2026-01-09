"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const config_1 = __importDefault(require("./config/config"));
app_1.default.listen(config_1.default.port, () => {
    console.log(`Server listening on port ${config_1.default.port}`);
});
app_1.default.get('/', (req, res) => {
    try {
        res.status(200).send('Welcome to the API Task Flow');
    }
    catch (error) {
        res.status(500).send(error);
    }
});
