export function parseIntParam(param: string | null): number | undefined {
    return parseInt(param ?? '', 10) || undefined;
}
