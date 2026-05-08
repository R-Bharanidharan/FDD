/**
 * Returns the base URL for the Flask backend API.
 * - In dev mode (port 5173): points to http://127.0.0.1:5000
 * - In production (served from Flask on port 5000): uses relative URLs
 */
export const API_BASE = window.location.port === '5173' ? 'http://127.0.0.1:5000' : '';
