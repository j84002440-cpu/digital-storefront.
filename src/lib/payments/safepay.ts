import "server-only";

import Safepay from "@sfpy/node-core";

export function getSafepayConfiguration() {
  const secretKey = process.env.SAFEPAY_SECRET_KEY?.trim();
  const apiKey = process.env.SAFEPAY_API_KEY?.trim();
  const webhookSecret = process.env.SAFEPAY_HMAC_SECRET?.trim();
  const configuredEnvironment = process.env.SAFEPAY_ENVIRONMENT?.trim() || "sandbox";
  const appBaseUrl = process.env.APP_BASE_URL?.trim();

  if (!secretKey || !apiKey || !webhookSecret || !appBaseUrl) return null;
  if (configuredEnvironment !== "sandbox" && configuredEnvironment !== "live") return null;

  let baseUrl: URL;
  try {
    baseUrl = new URL(appBaseUrl);
  } catch {
    return null;
  }
  if (baseUrl.protocol !== "https:" && baseUrl.protocol !== "http:") return null;
  if (configuredEnvironment === "live" && baseUrl.protocol !== "https:") return null;

  const environment: "production" | "sandbox" = configuredEnvironment === "live" ? "production" : "sandbox";
  const host = configuredEnvironment === "live"
    ? "https://api.getsafepay.com"
    : "https://sandbox.api.getsafepay.com";

  return {
    client: new Safepay(secretKey, { authType: "secret", host }),
    host,
    apiKey,
    webhookSecret,
    environment,
    appBaseUrl: baseUrl.origin,
  };
}
