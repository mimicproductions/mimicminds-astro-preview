export function imgSrc(value: unknown): string { return typeof value === "string" && value.startsWith("https://") ? value : ""; }
