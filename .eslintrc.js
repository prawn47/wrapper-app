module.exports = {
  root: true,
  extends: ["next", "next/core-web-vitals", "prettier"],
  parserOptions: {
    tsconfigRootDir: __dirname,
    project: ["./tsconfig.json"]
  },
  rules: {
    "@next/next/no-img-element": "off",
    "react/jsx-props-no-spreading": "off",
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            group: ["../*"],
            message: "Use alias imports (e.g. @/lib/...) instead of relative traversals"
          }
        ]
      }
    ]
  }
};
