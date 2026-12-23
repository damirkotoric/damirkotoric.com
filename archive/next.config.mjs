import { resolve } from "node:path";

export default {
  output: "export",
  basePath: "/old",
  images: { unoptimized: true },
  turbopack: { root: resolve("..") },
};
