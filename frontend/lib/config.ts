const isProd = process.env.NODE_ENV === 'production';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || (isProd
    ? "https://paydence.onrender.com"
    : "http://localhost:8000");
