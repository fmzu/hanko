/** API が返した失敗の本文（`{"error": "..."}`）から理由の文を取り出す。その形でなければ本文をそのまま */
export function readErrorMessage(text: string): string {
  try {
    const body: unknown = JSON.parse(text)

    if (
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
    ) {
      return body.error
    }
  } catch {
    return text
  }

  return text
}
