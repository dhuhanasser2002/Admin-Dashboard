const { getDefaultConfig } = require("expo/metro-config");

// Keep Metro config minimal. The NativeWind integration is already handled
// by babel preset + tailwind config.
const config = getDefaultConfig(__dirname);

module.exports = config;
