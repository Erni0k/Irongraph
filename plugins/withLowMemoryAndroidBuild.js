// @ts-check
const {
  AndroidConfig,
  withGradleProperties,
  withPlugins,
  withProjectBuildGradle,
} = require('expo/config-plugins');

// Keeps the Android build within the 16 GB of RAM of a free EAS build worker. EAS runs Gradle
// with a 4 GB heap and parallel module builds, and with the template defaults the C++ code of
// Reanimated, Worklets, Expo modules and Skia, compiled for four ABIs, exhausts the memory.
// - Native code is built for arm64-v8a only, which covers current Android phones.
// - Gradle uses one worker, so the C++ libraries compile one after another.
// - The C++ of react-native-skia 2.14.0 is compiled at most two files at a time: a few of its
//   files need 2.5 to 4.5 GB each. Upstream fixed this in 2.15.2, which is not on npm yet;
//   drop this part once a Skia release with the fix is installed.

const GRADLE_PROPERTIES = {
  reactNativeArchitectures: 'arm64-v8a',
  'org.gradle.workers.max': '1',
};

const SKIA_COMPILE_JOBS = 2;
const SKIA_MARKER =
  '// Cap parallel C++ compiles in react-native-skia (plugins/withLowMemoryAndroidBuild.js)';
const SKIA_SNIPPET = `${SKIA_MARKER}
project(':shopify_react-native-skia') { skia ->
  skia.plugins.withId('com.android.library') {
    skia.androidComponents.finalizeDsl { android ->
      android.defaultConfig.externalNativeBuild.cmake.arguments.addAll([
        '-DCMAKE_JOB_POOLS=compile=${SKIA_COMPILE_JOBS}',
        '-DCMAKE_JOB_POOL_COMPILE=compile',
      ])
    }
  }
}
`;

/**
 * Sets the low-memory Gradle properties, replacing the template values.
 * @param {AndroidConfig.Properties.PropertiesItem[]} gradleProperties
 * @returns {AndroidConfig.Properties.PropertiesItem[]}
 */
function setLowMemoryGradleProperties(gradleProperties) {
  for (const [name, value] of Object.entries(GRADLE_PROPERTIES)) {
    AndroidConfig.BuildProperties.updateAndroidBuildProperty(gradleProperties, name, value);
  }
  return gradleProperties;
}

/**
 * Appends the Skia compile cap to the root android/build.gradle. Safe to run twice.
 * @param {string} buildGradle
 * @returns {string}
 */
function addSkiaCompileJobLimit(buildGradle) {
  if (buildGradle.includes(SKIA_MARKER)) {
    return buildGradle;
  }
  return `${buildGradle.trimEnd()}\n\n${SKIA_SNIPPET}`;
}

/** @type {import('expo/config-plugins').ConfigPlugin} */
const withLowMemoryGradleProperties = (config) =>
  withGradleProperties(config, (propertiesConfig) => {
    propertiesConfig.modResults = setLowMemoryGradleProperties(propertiesConfig.modResults);
    return propertiesConfig;
  });

/** @type {import('expo/config-plugins').ConfigPlugin} */
const withSkiaCompileJobLimit = (config) =>
  withProjectBuildGradle(config, (gradleConfig) => {
    if (gradleConfig.modResults.language !== 'groovy') {
      throw new Error('withSkiaCompileJobLimit expects a Groovy android/build.gradle.');
    }
    gradleConfig.modResults.contents = addSkiaCompileJobLimit(gradleConfig.modResults.contents);
    return gradleConfig;
  });

/** @type {import('expo/config-plugins').ConfigPlugin} */
const withLowMemoryAndroidBuild = (config) =>
  withPlugins(config, [withLowMemoryGradleProperties, withSkiaCompileJobLimit]);

module.exports = withLowMemoryAndroidBuild;
module.exports.setLowMemoryGradleProperties = setLowMemoryGradleProperties;
module.exports.addSkiaCompileJobLimit = addSkiaCompileJobLimit;
