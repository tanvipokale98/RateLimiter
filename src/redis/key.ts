
export const getKey = (ip: string, algorithm: string): string => {
    return `rate_limit:${algorithm}:${ip}`;
}
