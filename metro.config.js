const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('lottie');
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const isNative = platform !== 'web';
  if (
    isNative &&
    (moduleName === '@lottiefiles/dotlottie-react' ||
      moduleName === '@expo/cli' ||
      moduleName.startsWith('@expo/cli/') ||
      moduleName === '@egjs/hammerjs')
  ) {
    return { type: 'empty' };
  }
  return context.resolveRequest(context, moduleName, platform);
};
module.exports = config;
