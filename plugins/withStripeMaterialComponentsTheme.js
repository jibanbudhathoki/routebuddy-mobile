const { withAndroidStyles } = require("@expo/config-plugins");

const MATERIAL_COMPONENTS_THEME =
  "Theme.MaterialComponents.DayNight.NoActionBar";

module.exports = function withStripeMaterialComponentsTheme(config) {
  return withAndroidStyles(config, (config) => {
    const appTheme = config.modResults.resources.style?.find(
      ({ $ }) => $.name === "AppTheme",
    );

    if (!appTheme) {
      throw new Error("Could not find the Android AppTheme style for Stripe.");
    }

    appTheme.$ = {
      ...appTheme.$,
      parent: MATERIAL_COMPONENTS_THEME,
    };

    return config;
  });
};
