const fs = require('node:fs');
const path = require('node:path');
const {
  withDangerousMod,
  withMainActivity,
  withMainApplication,
} = require('expo/config-plugins');

const THEME_MODULE_KT = `package com.edumate.app

import android.content.Context
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class ThemeAppearanceModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = "ThemeAppearance"

  @ReactMethod
  fun setThemeAppearance(preference: String, resolvedTheme: String) {
    reactApplicationContext
      .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
      .edit()
      .putString(KEY_PREFERENCE, preference)
      .apply()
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

function withThemeAppearanceModules(config) {
  return withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const root = modConfig.modRequest.projectRoot;
      const pkg = modConfig.android?.package || 'com.edumate.app';
      const pkgPath = pkg.split('.').join(path.sep);

      const javaDir = path.join(root, 'android', 'app', 'src', 'main', 'java', pkgPath);
      fs.mkdirSync(javaDir, { recursive: true });
      fs.writeFileSync(path.join(javaDir, 'ThemeAppearanceModule.kt'), THEME_MODULE_KT);
      fs.writeFileSync(path.join(javaDir, 'ThemeAppearancePackage.kt'), THEME_PACKAGE_KT);

      return modConfig;
    },
  ]);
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
    if (!contents.includes('import androidx.appcompat.app.AppCompatDelegate')) {
      contents = contents.replace(
        'import android.app.Application',
        'import android.app.Application\nimport android.content.Context\nimport androidx.appcompat.app.AppCompatDelegate'
      );
    }
    if (!contents.includes('add(ThemeAppearancePackage())')) {
      contents = contents.replace(
        '// add(MyReactNativePackage())',
        '// add(MyReactNativePackage())\n          add(ThemeAppearancePackage())'
      );
    }
    const appNightModeSnippet = `    val savedTheme = getSharedPreferences(ThemeAppearanceModule.PREFS_NAME, Context.MODE_PRIVATE)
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
        'super.onCreate()',
        `super.onCreate()\n${appNightModeSnippet}`
      );
    }
    modConfig.modResults.contents = contents;
    return modConfig;
  });
}

module.exports = function withThemeAppearance(config) {
  config = withThemeAppearanceModules(config);
  config = withThemeAppearanceMainActivity(config);
  config = withThemeAppearanceMainApplication(config);
  return config;
};
