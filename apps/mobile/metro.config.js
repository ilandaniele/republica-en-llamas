const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const workspaceRoot = path.resolve(__dirname, '../..');
const config = getDefaultConfig(__dirname);

config.watchFolders = [
  path.join(workspaceRoot, 'node_modules'),
  path.join(workspaceRoot, 'packages/game-engine'),
];
config.resolver.nodeModulesPaths = [
  path.join(__dirname, 'node_modules'),
  path.join(workspaceRoot, 'node_modules'),
];

// npm resolves these `*` / `>=` peers to releases made for newer Expo SDKs, which SDK 51 cannot bundle.
// Drop each entry once the package is pinned to its SDK 51 release (expo-linking ~6.3.1, react-native-svg 15.2.0).
const sdkMismatches = {
  'expo-linking': { type: 'sourceFile', filePath: path.join(__dirname, 'src/shims/expo-linking.ts') },
  // Only PostHog surveys draw with it, and the app does not use surveys.
  'react-native-svg': { type: 'empty' },
};

const isWorkspaceSource = (file) => file.startsWith(workspaceRoot) && !file.includes('node_modules');

// TypeScript sources import siblings as `./file.js`; Metro only finds the `.ts` file without the extension.
function toSourceName(originModulePath, moduleName) {
  const isRelativeJs = moduleName.startsWith('.') && moduleName.endsWith('.js');
  return isRelativeJs && isWorkspaceSource(originModulePath) ? moduleName.slice(0, -'.js'.length) : moduleName;
}

config.resolver.resolveRequest = (context, moduleName, platform) =>
  sdkMismatches[moduleName] ??
  context.resolveRequest(context, toSourceName(context.originModulePath, moduleName), platform);

module.exports = config;
