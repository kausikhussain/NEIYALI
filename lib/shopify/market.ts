import { cookies } from "next/headers";

export async function getRequestMarketCountry(): Promise<string> {
  try {
    const store = await cookies();
    const raw = store.get("neiyali_country")?.value?.trim().toUpperCase() || "";
    return /^[A-Z]{2}$/.test(raw) ? raw : "IN";
  } catch {
    return "IN";
  }
}
