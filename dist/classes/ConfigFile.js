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
Object.defineProperty(exports, "__esModule", { value: true });
exports.configFile = exports.ConfigFile = void 0;
const spinal_core_connectorjs_1 = require("spinal-core-connectorjs");
const path_1 = require("path");
const ConfigFileModel_1 = require("../models/ConfigFileModel");
class ConfigFile {
    constructor() { }
    static getInstance() {
        if (!this.instance)
            this.instance = new ConfigFile();
        return this.instance;
    }
    async init(connect, fileName, type, serverName, port) {
        if (!fileName) {
            console.log("Monitoring file name was not provided, therefore this program will not be monitored");
            return;
        }
        return this._loadOrMakeConfigFile(connect, fileName, type, serverName, port).then((file) => {
            this.file = file;
            this.file.genericOrganData.bootTimestamp.set(Date.now());
            this.setHubData(connect, this.file);
            this._listenHubDataGetter();
            this._sendConfigData();
            this._scheduleReInit();
            return file;
        });
    }
    _loadOrMakeConfigFile(connect, fileName, type, serverName, port) {
        return new Promise((resolve, reject) => {
            spinal_core_connectorjs_1.spinalCore.load(connect, (0, path_1.resolve)(`/etc/Organs/Monitoring/${fileName}`), (file) => resolve(file), () => connect.load_or_make_dir("/etc/Organs/Monitoring", (directory) => {
                resolve(this._createFile(directory, fileName, type, serverName, port));
            }));
        });
    }
    _createFile(directory, fileName, type, serverName, port) {
        const file = new ConfigFileModel_1.ConfigFileModel(fileName, type, serverName, port);
        directory.force_add_file(fileName, file, { model_type: "ConfigFile" });
        return file;
    }
    _scheduleReInit() {
        setInterval(() => {
            this._reInitializeFileConfig();
            this._sendConfigData();
        }, 60000);
    }
    _reInitializeFileConfig() {
        this.file.updateRamUsage();
        this.file.genericOrganData.lastHealthTime.set(Date.now());
    }
    getConfig() {
        return this.file.loadConfigModel();
    }
    setConfig(obj) {
        return this.file.setConfigModel(obj);
    }
    bindState(callback) {
        this.file.specificOrganData.state.bind(() => {
            callback(this.file.specificOrganData.state.get());
        });
    }
    setState(state) {
        this.file.specificOrganData.state.set(state);
    }
    pushLog(message) {
        this.file.genericOrganData.logList.push({
            timeStamp: Date.now(),
            message: message,
        });
    }
    pushLastAction(message) {
        this.file.specificOrganData.lastAction.date.set(Date.now());
        this.file.specificOrganData.lastAction.message.set(message);
    }
    _sendConfigData() {
        var _a;
        // Send the current configuration data to the parent process if available.
        if (typeof process !== "undefined" && typeof process.send === "function") {
            const data = { type: "process:config_data_change", data: ((_a = this.file) === null || _a === void 0 ? void 0 : _a.get()) || {} };
            process.send(data);
            this._sendHubData();
        }
    }
    _listenHubDataGetter() {
        process.on("message", (message) => {
            if ((message === null || message === void 0 ? void 0 : message.type) === "process:get_hub_data")
                this._sendHubData();
        });
    }
    _sendHubData() {
        const hubData = process.env.spinalHubData ? JSON.parse(process.env.spinalHubData) : null;
        if (typeof process.send === "function") {
            process.send({ type: "process:hub_data_response", data: hubData });
        }
    }
    setHubData(connect, file) {
        var _a;
        const hubData = {
            port: connect._port,
            url: this._formatIp(connect._url),
            protocol: this._formatProtocol(connect._protocol),
        };
        // Store the hub data in the environment variables for access by monitoring agents.
        if (process && process.env) {
            process.env.spinalHubData = JSON.stringify(hubData);
        }
        if ((_a = file.specificOrganData) === null || _a === void 0 ? void 0 : _a.hubData) {
            file.specificOrganData.hubData.set(hubData);
        }
        file.specificOrganData.add_attr("hubData", hubData);
    }
    _formatIp(url) {
        if (this._isLocalhost(url)) {
            url = this._getMachineIp();
            console.log(`Localhost URL detected. Replacing with machine IP: ${url}`);
        }
        return url;
    }
    _isLocalhost(url) {
        return url.includes("localhost") || url.includes("127.0.0.1");
    }
    _getMachineIp() {
        const os = require("os");
        const networkInterfaces = os.networkInterfaces();
        for (const interfaceName in networkInterfaces) {
            const interfaces = networkInterfaces[interfaceName];
            if (interfaces) {
                for (const iface of interfaces) {
                    if (iface.family === "IPv4" && !iface.internal) {
                        return iface.address;
                    }
                }
            }
        }
        return "127.0.0.1";
    }
    _formatProtocol(protocol) {
        if (protocol && protocol.endsWith(":")) {
            protocol = protocol.slice(0, -1);
        }
        return protocol;
    }
}
exports.ConfigFile = ConfigFile;
exports.configFile = ConfigFile.getInstance();
exports.default = exports.configFile;
//# sourceMappingURL=ConfigFile.js.map