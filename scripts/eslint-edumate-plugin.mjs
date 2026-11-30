import path from 'node:path';

const SHARED_COMPONENT_DIRS = new Set(['ui', 'common', 'layout']);

function normalizePath(filePath) {
  return filePath.split(path.sep).join('/');
}

function resolveImportPath(currentFile, source) {
  if (source.startsWith('@/')) {
    return `src/${source.slice(2)}`;
  }
  if (source.startsWith('./') || source.startsWith('../')) {
    const resolved = path.resolve(path.dirname(currentFile), source);
    const rel = path.relative(process.cwd(), resolved);
    return normalizePath(rel);
  }
  return source;
}

function getComponentFolder(relPath) {
  const match = /^src\/components\/([^/]+)\//.exec(relPath);
  return match ? match[1] : null;
}

const appRouteBoundary = {
  meta: {
    type: 'problem',
    docs: { description: 'Enforce thin routes in src/app/ without DB, hook, or service imports.' },
    schema: [],
  },
  create(context) {
    const relFile = normalizePath(path.relative(process.cwd(), context.filename));
    if (!relFile.startsWith('src/app/') || relFile.endsWith('/_layout.tsx') || relFile === 'src/app/_layout.tsx') {
      return {};
    }

    return {
      ImportDeclaration(node) {
        if (node.importKind === 'type') return;
        const source = node.source.value;
        const resolved = resolveImportPath(context.filename, source);
        const isAllowedComponent = resolved.startsWith('src/components/');
        const isAllowedFramework = source === 'react' || source === 'expo-router';
        if (!isAllowedComponent && !isAllowedFramework) {
          context.report({
            node,
            message: `Thin-route rule: "${source}" is not allowed in src/app/ routes. Render one screen component from src/components/.`,
          });
        }
      },
    };
  },
};

const noDbClientInComponents = {
  meta: {
    type: 'problem',
    docs: { description: 'Prevent components from importing src/db/client or repositories directly.' },
    schema: [],
  },
  create(context) {
    const relFile = normalizePath(path.relative(process.cwd(), context.filename));
    if (!relFile.startsWith('src/components/')) {
      return {};
    }

    return {
      ImportDeclaration(node) {
        if (node.importKind === 'type') return;
        const resolved = resolveImportPath(context.filename, node.source.value);
        if (resolved.startsWith('src/db/client') || resolved.startsWith('src/db/repositories') || node.source.value === 'expo-sqlite') {
          context.report({
            node,
            message: `Layering rule: components must not import "${node.source.value}". Use hooks in src/hooks/ instead.`,
          });
        }
      },
    };
  },
};

const noCrossFeatureImports = {
  meta: {
    type: 'problem',
    docs: { description: 'Prevent feature folders under src/components/ from importing each other.' },
    schema: [],
  },
  create(context) {
    const relFile = normalizePath(path.relative(process.cwd(), context.filename));
    const currentFolder = getComponentFolder(relFile);
    if (!currentFolder || SHARED_COMPONENT_DIRS.has(currentFolder)) {
      return {};
    }

    return {
      ImportDeclaration(node) {
        if (node.importKind === 'type') return;
        const resolved = resolveImportPath(context.filename, node.source.value);
        const targetFolder = getComponentFolder(resolved);
        if (
          targetFolder &&
          targetFolder !== currentFolder &&
          !SHARED_COMPONENT_DIRS.has(targetFolder)
        ) {
          context.report({
            node,
            message: `Feature isolation rule: "${currentFolder}" must not import from "${targetFolder}". Move shared code to common/, hooks/, or lib/.`,
          });
        }
      },
    };
  },
};

export const edumatePlugin = {
  rules: {
    'app-route-boundary': appRouteBoundary,
    'no-db-client-in-components': noDbClientInComponents,
    'no-cross-feature-imports': noCrossFeatureImports,
  },
};
