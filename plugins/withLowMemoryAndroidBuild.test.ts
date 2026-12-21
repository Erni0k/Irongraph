import { version as skiaVersion } from '@shopify/react-native-skia/package.json';
import type { AndroidConfig } from 'expo/config-plugins';

import { addSkiaCompileJobLimit, setLowMemoryGradleProperties } from './withLowMemoryAndroidBuild';

const ROOT_BUILD_GRADLE = `buildscript {
  repositories {
    google()
  }
}

apply plugin: "com.facebook.react.rootproject"
`;

describe('setLowMemoryGradleProperties', () => {
  it('replaces the template architectures and caps the Gradle workers', () => {
    const properties: AndroidConfig.Properties.PropertiesItem[] = [
      { type: 'property', key: 'org.gradle.parallel', value: 'true' },
      {
        type: 'property',
        key: 'reactNativeArchitectures',
        value: 'armeabi-v7a,arm64-v8a,x86,x86_64',
      },
    ];

    expect(setLowMemoryGradleProperties(properties)).toEqual([
      { type: 'property', key: 'org.gradle.parallel', value: 'true' },
      { type: 'property', key: 'reactNativeArchitectures', value: 'arm64-v8a' },
      { type: 'property', key: 'org.gradle.workers.max', value: '1' },
    ]);
  });
});

describe('addSkiaCompileJobLimit', () => {
  it('keeps the original build script and appends the Skia job pool', () => {
    const result = addSkiaCompileJobLimit(ROOT_BUILD_GRADLE);

    expect(result.startsWith(ROOT_BUILD_GRADLE.trimEnd())).toBe(true);
    expect(result).toContain("project(':shopify_react-native-skia')");
    expect(result).toContain("'-DCMAKE_JOB_POOLS=compile=2'");
    expect(result).toContain("'-DCMAKE_JOB_POOL_COMPILE=compile'");
  });

  it('does not add the snippet twice', () => {
    const once = addSkiaCompileJobLimit(ROOT_BUILD_GRADLE);

    expect(addSkiaCompileJobLimit(once)).toBe(once);
  });

  it('targets the Skia version it was written for', () => {
    // A Skia upgrade may ship the upstream compile-memory fix: re-check whether the cap is still needed.
    expect(skiaVersion).toBe('2.14.0');
  });
});
