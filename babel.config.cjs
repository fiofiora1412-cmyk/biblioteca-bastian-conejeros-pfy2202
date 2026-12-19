module.exports = {
  presets: [
    [
      '@babel/preset-env',
      {
        targets: { node: 'current' },
        modules: false,
      },
    ],
    [
      '@babel/preset-react',
      {
        runtime: 'automatic',
      },
    ],
  ],

  plugins: [
    function transformViteEnvironment({ types: t }) {
      return {
        visitor: {
          MemberExpression(path) {
            const { object, property, computed } = path.node

            if (
              !computed &&
              t.isMetaProperty(object) &&
              object.meta.name === 'import' &&
              object.property.name === 'meta' &&
              t.isIdentifier(property, { name: 'env' })
            ) {
              path.replaceWith(
                t.memberExpression(
                  t.identifier('process'),
                  t.identifier('env'),
                ),
              )
            }
          },
        },
      }
    },
  ],
}