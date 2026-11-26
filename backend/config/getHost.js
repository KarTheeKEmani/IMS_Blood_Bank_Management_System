const { execSync } = require("child_process");

let cachedHost = null;

function getDatabaseHost() {
  if (process.env.DB_HOST && process.env.DB_HOST !== "localhost" && process.env.DB_HOST !== "127.0.0.1") {
    return process.env.DB_HOST;
  }
  if (cachedHost) return cachedHost;

  if (process.platform === "win32") {
    try {
      const output = execSync("wsl -e hostname -I", { encoding: "utf8", timeout: 3000 });
      const wslIp = output.trim().split(/\s+/)[0];
      if (wslIp && /^\d+\.\d+\.\d+\.\d+$/.test(wslIp)) {
        cachedHost = wslIp;
        return wslIp;
      }
    } catch (e) {
      // ignore and fallback
    }
  }

  cachedHost = "127.0.0.1";
  return cachedHost;
}

module.exports = { getDatabaseHost };
