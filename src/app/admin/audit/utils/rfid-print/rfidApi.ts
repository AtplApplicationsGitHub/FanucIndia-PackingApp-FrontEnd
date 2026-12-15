/** Read an RFID API response and preserve backend validation messages. */
export async function readRfidResponse<T>(
  response: Response,
  fallback: string,
): Promise<T> {
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      body && typeof body === "object" && "message" in body
        ? body.message
        : undefined;
    throw new Error(
      Array.isArray(message)
        ? message.join(", ")
        : typeof message === "string" && message
          ? message
          : fallback,
    );
  }
  if (body === null || typeof body !== "object") {
    throw new Error(fallback);
  }
  return body as T;
}
