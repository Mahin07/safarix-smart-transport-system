import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { isLocalConductorDemoBuild } from "./src/utils/localConductorDemoGate.js";
import { assertProductionApiBaseUrl } from "./src/utils/apiBaseUrlGuard.js";

export default defineConfig(({ command, mode }) => {
  const envDir = process.env.SAFARIX_SAFE_ENV_DIR || process.cwd();
  assertProductionApiBaseUrl({
    command,
    mode,
    value: loadEnv(mode, envDir, "VITE_").VITE_API_BASE_URL,
  });

  return {
    envDir,
    plugins: [react()],
    define: {
      __LOCAL_CONDUCTOR_DEMO_ENABLED__: JSON.stringify(isLocalConductorDemoBuild({ command, mode })),
    },
    server: {
      port: 5173,
      open: true,
    },
  };
});
