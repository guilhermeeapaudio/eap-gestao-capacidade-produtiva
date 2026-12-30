import {twinJs} from './twin-bundle.mjs';
import {flowJs,flowCss,reportsJs,excelJs} from './flow-bundle.mjs';
import { readFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(path.join(dist, "server"), { recursive: true });
mkdirSync(path.join(dist, ".openai"), { recursive: true });

const htmlTemplate = readFileSync(path.join(root, "src/index.html"), "utf8");
const css = readFileSync(path.join(root, "src/app.css"), "utf8") + "\n" + readFileSync(path.join(root, "src/premium.css"), "utf8") + "\n" + readFileSync(path.join(root, "src/auth.css"), "utf8") + "\n" + readFileSync(path.join(root, "src/appearance.css"), "utf8") + "\n" + readFileSync(path.join(root, "src/modules.css"), "utf8") + "\n" + readFileSync(path.join(root, "src/navigation.css"), "utf8") + "\n" + readFileSync(path.join(root, "src/ux-pro.css"), "utf8") + "\n" + readFileSync(path.join(root, "src/atlas-layout.css"), "utf8") + "\n" + readFileSync(path.join(root, "src/digital-twin.css"), "utf8") + "\n" + readFileSync(path.join(root, "src/responsive-fixes.css"), "utf8") + "\n" + readFileSync(path.join(root, "src/information-density.css"), "utf8") + "\n" + readFileSync(path.join(root, "src/audit-print.css"), "utf8") + "\n" + readFileSync(path.join(root, "src/theme-white.css"), "utf8") + "\n" + readFileSync(path.join(root, "src/identity-icons.css"), "utf8") + "\n" + readFileSync(path.join(root, "src/dashboard-structure-enhancements.css"), "utf8") + flowCss;
const jsTemplate = readFileSync(path.join(root, "src/app.js"), "utf8");
const manifestTemplate = readFileSync(path.join(root, "src/manifest.webmanifest"), "utf8");
const serviceWorkerTemplate = readFileSync(path.join(root, "src/sw.js"), "utf8");
const appIcon32 = readFileSync(path.join(root, "src/eap-app-icon-32.png")).toString("base64");
const appIcon64 = readFileSync(path.join(root, "src/eap-app-icon-64.png")).toString("base64");
const appIcon192 = readFileSync(path.join(root, "src/eap-app-icon-192.png")).toString("base64");
const appIcon512 = readFileSync(path.join(root, "src/eap-app-icon-512.png")).toString("base64");
const systemIcon = readFileSync(path.join(root, "src/eap-system-icon.png")).toString("base64");
const loginCosmicWaves = readFileSync(path.join(root, "src/eap-login-cosmic-waves.png")).toString("base64");
const offlineHtmlTemplate = readFileSync(path.join(root, "src/offline.html"), "utf8");
const release = createHash("sha256").update([htmlTemplate, flowJs, reportsJs, excelJs, twinJs, css, jsTemplate, manifestTemplate, serviceWorkerTemplate, appIcon32, appIcon64, appIcon192, appIcon512, systemIcon, loginCosmicWaves, offlineHtmlTemplate].join("\0")).digest("hex").slice(0, 12);
const html = htmlTemplate.replaceAll("__EAP_ASSET_VERSION__", release);
const js = jsTemplate.replaceAll("__EAP_ASSET_VERSION__", release);
const manifest = manifestTemplate.replaceAll("__EAP_ASSET_VERSION__", release);
const serviceWorker = serviceWorkerTemplate.replaceAll("__EAP_ASSET_VERSION__", release);
const offlineHtml = offlineHtmlTemplate.replaceAll("__EAP_ASSET_VERSION__", release);
const seed = JSON.parse(readFileSync(path.join(root, "src/seed.json"), "utf8"));
const nomusImport = JSON.parse(readFileSync(path.join(root, "src/nomus-import-v2.json"), "utf8"));
const consistencyPolicy = JSON.parse(readFileSync(path.join(root, "src/nomus-consistency-policy.json"), "utf8"));
const template = readFileSync(path.join(root, "worker/index.js"), "utf8");
const worker = template
  .replace("__EAP_FLOW_JS__", () => JSON.stringify(flowJs))
  .replace("__EAP_REPORTS_JS__", () => JSON.stringify(reportsJs))
  .replace("__EAP_EXCEL_JS__", () => JSON.stringify(excelJs))
  .replace("__EAP_TWIN_JS__", () => JSON.stringify(twinJs))
  .replace("__EAP_DASHBOARD_BOM__", () => readFileSync(path.join(root,"src/dashboard-bom.json"),"utf8").trim())
  .replace("__EAP_RELEASE__", () => JSON.stringify(release))
  .replace("__EAP_HTML__", () => JSON.stringify(html))
  .replace("__EAP_CSS__", () => JSON.stringify(css))
  .replace("__TWIN_LOGO__", () => JSON.stringify(readFileSync(path.join(root,"src/gemeo-digital.jpg")).toString("base64")))
  .replace("__EAP_JS__", () => JSON.stringify(js))
  .replace("__EAP_MANIFEST__", () => JSON.stringify(manifest))
  .replace("__EAP_SERVICE_WORKER__", () => JSON.stringify(serviceWorker))
  .replace("__EAP_APP_ICON_32__", () => JSON.stringify(appIcon32))
  .replace("__EAP_APP_ICON_64__", () => JSON.stringify(appIcon64))
  .replace("__EAP_APP_ICON_192__", () => JSON.stringify(appIcon192))
  .replace("__EAP_APP_ICON_512__", () => JSON.stringify(appIcon512))
  .replace("__EAP_SYSTEM_ICON__", () => JSON.stringify(systemIcon))
  .replace("__EAP_LOGIN_COSMIC_WAVES__", () => JSON.stringify(loginCosmicWaves))
  .replace("__EAP_OFFLINE_HTML__", () => JSON.stringify(offlineHtml))
  .replace("__EAP_SEED__", () => JSON.stringify(seed))
  .replace("__EAP_NOMUS_IMPORT__", () => JSON.stringify(nomusImport))
  .replace("__EAP_NOMUS_CONSISTENCY__", () => JSON.stringify(consistencyPolicy));

writeFileSync(path.join(dist, "server/index.js"), worker);
writeFileSync(path.join(dist, ".openai/hosting.json"), readFileSync(path.join(root, ".openai/hosting.json")));
console.log(`EAP Worker criado em dist/server/index.js · release ${release}`);
