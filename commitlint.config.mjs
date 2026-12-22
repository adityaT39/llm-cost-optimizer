const config = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    // Bodies explain why, and may contain long links.
    "body-max-line-length": [0],
    "footer-max-line-length": [0],
  },
};

export default config;
