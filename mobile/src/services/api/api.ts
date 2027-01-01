import axios from 'axios';

// Production backend (Render). Override for local dev with
// EXPO_PUBLIC_API_URL=http://<LAN-IP>:3000 in mobile/.env
const API_ORIGIN =
    process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ||
    'https://ecohabit-backend-kxy8.onrender.com';

export const api = axios.create({
    baseURL: `${API_ORIGIN}/api`,
    // Render Free sleeps after ~15 min idle and takes ~1 min to wake.
    timeout: 70000,
    headers: {
        "Content-Type": "application/json",
    },
});
