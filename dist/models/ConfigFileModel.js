"use strict";
/*
 * Copyright 2023 SpinalCom - www.spinalcom.com
 *
 * This file is part of SpinalCore.
 *
 * Please read all of the following terms and conditions
 * of the Free Software license Agreement ("Agreement")
 * carefully.
 *
 * This Agreement is a legally binding contract between
 * the Licensee (as defined below) and SpinalCom that
 * sets forth the terms and conditions that govern your
 * use of the Program. By installing and/or using the
 * Program, you agree to abide by all the terms and
 * conditions stated or referenced herein.
 *
 * If you do not agree to abide by these terms and
 * conditions, do not demonstrate your acceptance and do
 * not install or use the Program.
 * You should have received a copy of the license along
 * with this file. If not, see
 * <http://resources.spinalcom.com/licenses.pdf>.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigFileModel = void 0;
const spinal_core_connectorjs_1 = require("spinal-core-connectorjs");
const generate_password_1 = __importDefault(require("generate-password"));
const getmac_1 = __importDefault(require("getmac"));
class ConfigFileModel extends spinal_core_connectorjs_1.Model {
    constructor(name, type, serverName, port) {
        super();
        if (spinal_core_connectorjs_1.FileSystem._sig_server === false)
            return;
        this.add_attr({
            genericOrganData: {
                id: generate_password_1.default.generate({ length: 20, numbers: true }),
                name: name,
                type: type,
                bootTimestamp: Date.now(),
                lastHealthTime: Date.now(),
                macAdress: (0, getmac_1.default)(),
                ramRssUsed: '',
                serverName: serverName,
                version: '',
                logList: [],
            },
            specificOrganData: {
                port: port,
                lastAction: {
                    message: 'connected',
                    date: Date.now(),
                },
            },
        });
        this.updateRamUsage();
    }
    addToConfigFileModel() {
        var fileLst = new spinal_core_connectorjs_1.Lst();
        this.data.add_attr(fileLst);
        return fileLst;
    }
    updateIPandMacAdress() {
        console.log((0, getmac_1.default)());
    }
    updateRamUsage() {
        var _a, _b;
        const used = process.memoryUsage();
        const value = `${Math.round((used.rss / 1024 / 1024) * 100) / 100} MB`;
        (_b = (_a = this.genericOrganData) === null || _a === void 0 ? void 0 : _a.ramRssUsed) === null || _b === void 0 ? void 0 : _b.set(value);
    }
    loadConfigModel() {
        if (typeof this.specificOrganConfig === 'undefined') {
            return undefined;
        }
        else {
            return this.specificOrganConfig.load();
        }
    }
    setConfigModel(model) {
        this.add_attr('specificOrganConfig', new spinal_core_connectorjs_1.Ptr(model));
    }
}
exports.ConfigFileModel = ConfigFileModel;
spinal_core_connectorjs_1.spinalCore.register_models(ConfigFileModel, 'ConfigFileModel');
//# sourceMappingURL=ConfigFileModel.js.map