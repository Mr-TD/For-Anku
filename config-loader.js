// Shared config and session storage helpers for index.html and surprise.html.
window.ForAnkuConfig = (() => {
  const STORY_UNLOCK_KEY = "anku-story-unlocked";
  const SURPRISE_UNLOCK_KEY = "anku-surprise-unlocked";

  function getSavedFlag(key) {
    try {
      return window.sessionStorage.getItem(key) === "yes";
    } catch (_) {
      return false;
    }
  }

  function saveFlag(key) {
    try {
      window.sessionStorage.setItem(key, "yes");
    } catch (_) {
      // Ignore storage errors in restricted browsing contexts.
    }
  }

  function parseEnvMap(envText) {
    const vars = {};
    for (const line of envText.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const value = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
      vars[key] = value;
    }
    return vars;
  }

  function getInlineAppConfig() {
    const cfg = window.APP_CONFIG && typeof window.APP_CONFIG === "object" ? window.APP_CONFIG : {};
    return {
      sitePassword: typeof cfg.sitePassword === "string" ? cfg.sitePassword.trim() : "",
      surprisePassword: typeof cfg.surprisePassword === "string" ? cfg.surprisePassword.trim() : "",
    };
  }

  let cachedConfigPromise = null;
  function loadAppConfig() {
    if (cachedConfigPromise) return cachedConfigPromise;

    cachedConfigPromise = (async () => {
      const inlineConfig = getInlineAppConfig();

      if (window.location.protocol !== "file:") {
        try {
          const envRes = await fetch(".env", { cache: "no-store" });
          if (envRes.ok) {
            const envVars = parseEnvMap(await envRes.text());
            const sitePassword = (envVars.SITE_PASSWORD || envVars.LOVE_KEY || envVars.PASSWORD || "").trim();
            const surprisePassword = (envVars.SURPRISE_PASSWORD || "").trim();
            if (sitePassword || surprisePassword) {
              return {
                sitePassword: sitePassword || inlineConfig.sitePassword,
                surprisePassword: surprisePassword || inlineConfig.surprisePassword,
              };
            }
          }
        } catch (_) {
          // Fall back to password-config.js when .env is not served.
        }
      }

      if (inlineConfig.sitePassword || inlineConfig.surprisePassword) {
        return inlineConfig;
      }

      if (window.location.protocol !== "file:") {
        try {
          const configRes = await fetch("password-config.json", { cache: "no-store" });
          if (configRes.ok) {
            const data = await configRes.json();
            if (data && typeof data === "object") {
              return {
                sitePassword: typeof data.sitePassword === "string" ? data.sitePassword.trim() : (typeof data.password === "string" ? data.password.trim() : ""),
                surprisePassword: typeof data.surprisePassword === "string" ? data.surprisePassword.trim() : "",
              };
            }
          }
        } catch (_) {
          // Ignore fetch errors; handled when validating submission.
        }
      }

      return { sitePassword: "", surprisePassword: "" };
    })();

    return cachedConfigPromise;
  }

  return {
    STORY_UNLOCK_KEY,
    SURPRISE_UNLOCK_KEY,
    getSavedFlag,
    saveFlag,
    loadAppConfig,
  };
})();

