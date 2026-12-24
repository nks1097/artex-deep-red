import { t } from "@/i18n";

import packageJson from "../../package.json";

const currentYear = new Date().getFullYear();

export const APP_CONFIG = {
  name: "ARTEX DEEP RED",
  version: packageJson.version,
  copyright: `© ${currentYear}, ARTEX DEEP RED.`,
  meta: {
    title: "ARTEX DEEP RED — Console Autônomo de Pentest",
    description: t("Console for the LLM-driven autonomous penetration testing system"),
  },
};
