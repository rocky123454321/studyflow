const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.assetExts.push('lottie');

// Block @lottiefiles/dotlottie-react on native (Android/iOS)
// Also block @expo/cli on native to avoid bundling Node-only code that may contain JS private fields (#foo)
// which can crash the device JS runtime/transform.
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
