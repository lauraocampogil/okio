// Lets Metro bundle Okio's Rive file (assets/okio/okio.riv).
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('riv');

module.exports = config;
