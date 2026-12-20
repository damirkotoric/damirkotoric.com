import type { ServiceKey } from "./services";

export const overviewFiles = {
  general: "Damir-Kotoric.pdf",
  product: "Damir-Kotoric-Product-redesign.pdf",
  mvp: "Damir-Kotoric-MVP-development.pdf",
  ai: "Damir-Kotoric-AI-integration.pdf",
  data: "Damir-Kotoric-Data-visualization.pdf",
  automation: "Damir-Kotoric-Business-process-automation.pdf",
} satisfies Record<ServiceKey | "general", string>;
