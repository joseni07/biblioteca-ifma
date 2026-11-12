// Faz o Metro (bundler do Expo) ignorar a pasta da API em Python,
// principalmente o .venv, que tem milhares de arquivos.
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const pastaDaApi = path.join(__dirname, "api").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

config.resolver.blockList = [new RegExp(`${pastaDaApi}[/\\\\].*`)];

module.exports = config;
