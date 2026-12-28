export default {
  multipass: true,
  floatPrecision: 3,
  plugins: [
    {
      name: "preset-default",
      params: {
        overrides: {
          cleanupIds: true,
          mergePaths: false,
          convertPathData: { floatPrecision: 3 },
          convertTransform: { floatPrecision: 4, transformPrecision: 6 },
          removeUnknownsAndDefaults: { keepDataAttrs: true },
        },
      },
    },
    {
      name: "prefixIds",
      params: { prefix: (n, i) => i.path.split("/").pop().replace(".svg", ""), delim: "-" },
    },
  ],
}
