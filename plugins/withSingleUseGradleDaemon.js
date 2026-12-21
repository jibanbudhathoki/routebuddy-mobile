const { AndroidConfig, withGradleProperties } = require("expo/config-plugins");

module.exports = function withSingleUseGradleDaemon(config) {
  return withGradleProperties(config, (config) => {
    // Release process-owned cache locks even when a build fails on a full disk.
    AndroidConfig.BuildProperties.updateAndroidBuildProperty(
      config.modResults,
      "org.gradle.daemon",
      "false",
    );
    return config;
  });
};
