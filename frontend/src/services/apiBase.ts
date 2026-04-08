/** API Gateway — khớp với APIGateway (port 8080). Có thể set `VITE_API_URL` trong `.env`. */
export const API_GATEWAY = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
