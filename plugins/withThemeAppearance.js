const fs = require('node:fs');
const path = require('node:path');
const {
  withAndroidManifest,
  withDangerousMod,
  withMainActivity,
  withMainApplication,
} = require('expo/config-plugins');

const THEME_MODULE_KT = `package com.edumate.app

import android.content.ComponentName
import android.content.Context
import android.content.pm.PackageManager
import androidx.appcompat.app.AppCompatDelegate
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.UiThreadUtil

class ThemeAppearanceModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = "ThemeAppearance"

  @ReactMethod
  fun setThemeAppearance(preference: String, resolvedTheme: String) {
    val context = reactApplicationContext
    context
      .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
      .edit()
      .putString(KEY_PREFERENCE, preference)
      .apply()

    val nightMode = when (preference) {
      "light" -> AppCompatDelegate.MODE_NIGHT_NO
      "dark" -> AppCompatDelegate.MODE_NIGHT_YES
      else -> AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM
    }

    UiThreadUtil.runOnUiThread {
      if (AppCompatDelegate.getDefaultNightMode() != nightMode) {
        AppCompatDelegate.setDefaultNightMode(nightMode)
      }
    }

    val useDarkIcon = resolvedTheme == "dark"
    val pm = context.packageManager
    val lightComponent = ComponentName(context.packageName, "\${context.packageName}.MainActivityLight")
    val darkComponent = ComponentName(context.packageName, "\${context.packageName}.MainActivityDark")

    val targetLightState = if (useDarkIcon) {
      PackageManager.COMPONENT_ENABLED_STATE_DISABLED
    } else {
      PackageManager.COMPONENT_ENABLED_STATE_ENABLED
    }
    val targetDarkState = if (useDarkIcon) {
      PackageManager.COMPONENT_ENABLED_STATE_ENABLED
    } else {
      PackageManager.COMPONENT_ENABLED_STATE_DISABLED
    }

    if (pm.getComponentEnabledSetting(lightComponent) != targetLightState) {
      pm.setComponentEnabledSetting(lightComponent, targetLightState, PackageManager.DONT_KILL_APP)
    }
    if (pm.getComponentEnabledSetting(darkComponent) != targetDarkState) {
      pm.setComponentEnabledSetting(darkComponent, targetDarkState, PackageManager.DONT_KILL_APP)
    }
  }

  companion object {
    const val PREFS_NAME = "edumate_theme_prefs"
    const val KEY_PREFERENCE = "theme_preference"
  }
}
`;

const THEME_PACKAGE_KT = `package com.edumate.app

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class ThemeAppearancePackage : ReactPackage {
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
    listOf(ThemeAppearanceModule(reactContext))

  override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> =
    emptyList()
}
`;

function withThemeAppearanceAssets(config) {
  return withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const root = modConfig.modRequest.projectRoot;
      const pkg = modConfig.android?.package || 'com.edumate.app';
      const pkgPath = pkg.split('.').join(path.sep);

      const drawableDir = path.join(root, 'android', 'app', 'src', 'main', 'res', 'drawable-nodpi');
      fs.mkdirSync(drawableDir, { recursive: true });
      const darkIconSrc = path.join(root, 'edumate-icon', 'icon-dark.png');
      if (fs.existsSync(darkIconSrc)) {
        fs.copyFileSync(darkIconSrc, path.join(drawableDir, 'ic_launcher_dark.png'));
      }

      const javaDir = path.join(root, 'android', 'app', 'src', 'main', 'java', pkgPath);
      fs.mkdirSync(javaDir, { recursive: true });
      fs.writeFileSync(path.join(javaDir, 'ThemeAppearanceModule.kt'), THEME_MODULE_KT);
      fs.writeFileSync(path.join(javaDir, 'ThemeAppearancePackage.kt'), THEME_PACKAGE_KT);

      return modConfig;
    },
  ]);
}

function withThemeAppearanceManifest(config) {
  return withAndroidManifest(config, (modConfig) => {
    const app = modConfig.modResults.manifest.application?.[0];
    if (!app) return modConfig;

    const activities = app.activity ?? [];
    const mainActivity = activities.find((act) => act.$?.['android:name'] === '.MainActivity');
    if (mainActivity && Array.isArray(mainActivity['intent-filter'])) {
      mainActivity['intent-filter'] = mainActivity['intent-filter'].filter((filter) => {
        const hasLauncher = (filter.category ?? []).some(
          (c) => c.$?.['android:name'] === 'android.intent.category.LAUNCHER'
        );
        return !hasLauncher;
      });
    }

    const existingAliases = (app['activity-alias'] ?? []).filter(
      (alias) =>
        alias.$?.['android:name'] !== '.MainActivityLight' &&
        alias.$?.['android:name'] !== '.MainActivityDark'
    );

    const makeLauncherAlias = (name, enabled, icon) => ({
      $: {
        'android:name': name,
        'android:enabled': enabled ? 'true' : 'false',
        'android:exported': 'true',
        'android:targetActivity': '.MainActivity',
        'android:icon': icon,
        'android:roundIcon': icon === '@mipmap/ic_launcher' ? '@mipmap/ic_launcher_round' : icon,
        'android:label': '@string/app_name',
      },
      'intent-filter': [
        {
          action: [{ $: { 'android:name': 'android.intent.action.MAIN' } }],
          category: [{ $: { 'android:name': 'android.intent.category.LAUNCHER' } }],
        },
      ],
    });

    app['activity-alias'] = [
      ...existingAliases,
      makeLauncherAlias('.MainActivityLight', true, '@mipmap/ic_launcher'),
      makeLauncherAlias('.MainActivityDark', false, '@drawable/ic_launcher_dark'),
    ];

    return modConfig;
  });
}

function withThemeAppearanceMainActivity(config) {
  return withMainActivity(config, (modConfig) => {
    let contents = modConfig.modResults.contents;

    if (!contents.includes('import androidx.appcompat.app.AppCompatDelegate')) {
      contents = contents.replace(
        'import android.os.Bundle',
        'import android.content.Context\nimport android.os.Bundle\nimport androidx.appcompat.app.AppCompatDelegate'
      );
    }

    const nightModeSnippet = `    val savedTheme = getSharedPreferences(ThemeAppearanceModule.PREFS_NAME, Context.MODE_PRIVATE)
      .getString(ThemeAppearanceModule.KEY_PREFERENCE, "system")
    AppCompatDelegate.setDefaultNightMode(
      when (savedTheme) {
        "light" -> AppCompatDelegate.MODE_NIGHT_NO
        "dark" -> AppCompatDelegate.MODE_NIGHT_YES
        else -> AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM
      }
    )`;

    if (!contents.includes('ThemeAppearanceModule.PREFS_NAME')) {
      contents = contents.replace(
        'SplashScreenManager.registerOnActivity(this)',
        `${nightModeSnippet}\n    SplashScreenManager.registerOnActivity(this)`
      );
    }

    modConfig.modResults.contents = contents;
    return modConfig;
  });
}

function withThemeAppearanceMainApplication(config) {
  return withMainApplication(config, (modConfig) => {
    let contents = modConfig.modResults.contents;
    if (!contents.includes('add(ThemeAppearancePackage())')) {
      contents = contents.replace(
        '// add(MyReactNativePackage())',
        '// add(MyReactNativePackage())\n          add(ThemeAppearancePackage())'
      );
    }
    modConfig.modResults.contents = contents;
    return modConfig;
  });
}

module.exports = function withThemeAppearance(config) {
  config = withThemeAppearanceAssets(config);
  config = withThemeAppearanceManifest(config);
  config = withThemeAppearanceMainActivity(config);
  config = withThemeAppearanceMainApplication(config);
  return config;
};
