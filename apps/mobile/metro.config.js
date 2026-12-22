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

const isWorkspaceSource = (file) => file.startsWith(workspaceRoot) && !file.includes('node_modules');

// TypeScript sources import siblings as `./file.js`; Metro only finds the `.ts` file without the extension.
function toSourceName(originModulePath, moduleName) {
  const isRelativeJs = moduleName.startsWith('.') && moduleName.endsWith('.js');
  return isRelativeJs && isWorkspaceSource(originModulePath) ? moduleName.slice(0, -'.js'.length) : moduleName;
}

config.resolver.resolveRequest = (context, moduleName, platform) =>
  context.resolveRequest(context, toSourceName(context.originModulePath, moduleName), platform);

module.exports = config;
