const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Enable package.json "exports" field resolution for ESM packages (e.g. pitchy)
config.resolver.unstable_enablePackageExports = true;

module.exports = config;
