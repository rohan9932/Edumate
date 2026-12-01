/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { transformSync } from '@babel/core';

const plugin = resolve('scripts/nativewind-image-background-compat.cjs');
const filename = resolve('node_modules/react-native-css-interop/dist/runtime/components.js');
const source = readFileSync(filename, 'utf8');

function transform(path: string) {
  return transformSync(source, { filename: path, configFile: false, babelrc: false, plugins: [plugin] })?.code ?? '';
}

test('removes only the deprecated NativeWind registration from its runtime module', () => {
  const result = transform(filename);
  expect(source).toContain('react_native_1.ImageBackground');
  expect(result).not.toContain('react_native_1.ImageBackground');
  expect(result).toContain('react_native_1.FlatList');
  expect(result).toContain('react_native_1.View');
});

test('does not transform other files', () => {
  expect(transform(resolve('src/components/example.js'))).toContain('react_native_1.ImageBackground');
});
