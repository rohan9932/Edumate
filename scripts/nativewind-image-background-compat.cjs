/** Remove NativeWind 4's unused deprecated React Native ImageBackground registration. */
module.exports = function nativewindImageBackgroundCompat({ types: t }) {
  return {
    name: 'nativewind-image-background-compat',
    visitor: {
      ExpressionStatement(path, state) {
        const filename = (state.filename || '').replace(/\\/g, '/');
        if (!filename.endsWith('/react-native-css-interop/dist/runtime/components.js')) return;
        const call = path.node.expression;
        if (!t.isCallExpression(call) || call.arguments.length !== 2) return;
        const callee = call.callee;
        const target = call.arguments[0];
        const isRemap = t.isSequenceExpression(callee) && callee.expressions.some(
          (item) => t.isMemberExpression(item) && t.isIdentifier(item.property, { name: 'remapProps' })
        );
        if (isRemap && t.isMemberExpression(target) && t.isIdentifier(target.object, { name: 'react_native_1' }) && t.isIdentifier(target.property, { name: 'ImageBackground' })) {
          path.remove();
        }
      },
    },
  };
};
