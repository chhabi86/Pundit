export async function readChatJson(response: Response, unavailable: string) {
  const raw = await response.text();
  const contentType = response.headers.get("content-type") ?? "";
  const looksJson = contentType.includes("application/json") || raw.trim().startsWith("{") || raw.trim().startsWith("[");
  if (!looksJson) {
    throw Object.assign(new Error(unavailable), { status: response.status });
  }
  let result: { error?: string } & Record<string, unknown>;
  try {
    result = JSON.parse(raw) as { error?: string } & Record<string, unknown>;
  } catch {
    throw Object.assign(new Error(unavailable), { status: response.status });
  }
  if (!response.ok) throw Object.assign(new Error(result.error || unavailable), { status: response.status });
  return result;
}
