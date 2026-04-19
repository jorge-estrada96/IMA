export function isSameString(str1: string, str2: string) {
  return (
    String(str1 ?? "")
      .trim()
      .toLowerCase() ===
    String(str2 ?? "")
      .trim()
      .toLowerCase()
  );
}

export function parseTruthyString(value: unknown): boolean {
  if (value === undefined) return false;
  const s = String(value).toLowerCase().trim();
  return ["1", "true", "yes", "on"].includes(s);
}
