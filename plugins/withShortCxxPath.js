const {
  withAppBuildGradle,
  withProjectBuildGradle,
} = require('expo/config-plugins');

const MARKER = '// [withShortCxxPath]';

const WINDOWS_PROJECT_CMAKE_SNIPPET = `
${MARKER} Avoid Windows 260-char MAX_PATH errors in CMake/Ninja for library subprojects.
if (System.getProperty('os.name').toLowerCase().contains('windows')) {
  subprojects { proj ->
    if (proj.name == 'app' || proj.state.executed) {
      return
    }
    proj.pluginManager.withPlugin('com.android.library') {
      proj.android {
        defaultConfig {
          externalNativeBuild {
            cmake {
              arguments '-DCMAKE_OBJECT_PATH_MAX=250'
            }
          }
        }
        externalNativeBuild {
          cmake {
            buildStagingDirectory = new File(System.getProperty('java.io.tmpdir'), "em/\${proj.name}")
          }
        }
      }
    }
  }
}
`;

const APP_DEFAULT_CONFIG_SNIPPET = `
        ${MARKER} Avoid Windows 260-char MAX_PATH errors in CMake/Ninja.
        if (System.getProperty('os.name').toLowerCase().contains('windows')) {
            externalNativeBuild {
                cmake {
                    arguments '-DCMAKE_OBJECT_PATH_MAX=250'
                }
            }
        }`;

const APP_ANDROID_SNIPPET = `
    ${MARKER} Shorten .cxx staging path on Windows.
    if (System.getProperty('os.name').toLowerCase().contains('windows')) {
        externalNativeBuild {
            cmake {
                buildStagingDirectory = new File(System.getProperty('java.io.tmpdir'), "em/\${project.name}")
            }
        }
    }`;

function withShortCxxPath(config) {
  config = withProjectBuildGradle(config, (modConfig) => {
    if (modConfig.modResults.language !== 'groovy') {
      return modConfig;
    }

    let contents = modConfig.modResults.contents;
    if (!contents.includes(MARKER)) {
      contents = `${contents.trimEnd()}\n${WINDOWS_PROJECT_CMAKE_SNIPPET}`;
      modConfig.modResults.contents = contents;
    }
    return modConfig;
  });

  config = withAppBuildGradle(config, (modConfig) => {
    if (modConfig.modResults.language !== 'groovy') {
      return modConfig;
    }

    let contents = modConfig.modResults.contents;
    if (!contents.includes(MARKER)) {
      contents = contents.replace(
        /(\n\s*defaultConfig\s*\{)/,
        `${APP_ANDROID_SNIPPET}$1\n${APP_DEFAULT_CONFIG_SNIPPET}`
      );
      modConfig.modResults.contents = contents;
    }
    return modConfig;
  });

  return config;
}

module.exports = withShortCxxPath;
