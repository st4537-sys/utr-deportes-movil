import * as SecureStore from 'expo-secure-store';

const RAW_BASE_URL = process.env.EXPO_PUBLIC_API_URL || '';
const BASE_URL = RAW_BASE_URL.replace(/\/api\/?$/, '').replace(/\/$/, '');
const APP_TOKEN = process.env.EXPO_PUBLIC_API_APP_TOKEN;

let unauthorizedHandler = null;
let forbiddenHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

export const setForbiddenHandler = (handler) => {
  forbiddenHandler = handler;
};

export const apiFetch = async (endpoint, options = {}) => {
  const userToken = await SecureStore.getItemAsync('user_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(APP_TOKEN ? { 'x-api-token': APP_TOKEN } : {}),
    ...options.headers,
  };

  if (userToken) {
    headers['Authorization'] = `Bearer ${userToken}`;
  }

  const config = {
    ...options,
    headers,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, config);
  const data = await response.json().catch(() => null);

  // 401 Unauthorized: limpiar credenciales, resetear sesión y volver a Login
  if (response.status === 401) {
    await SecureStore.deleteItemAsync('user_token');
    await SecureStore.deleteItemAsync('user_data');
    if (typeof unauthorizedHandler === 'function') {
      unauthorizedHandler();
    }
    throw new Error(
      data?.message || 'Sesión expirada o token inválido. Inicia sesión nuevamente.'
    );
  }

  // 403 Forbidden: acceso restringido por rol o permisos
  if (response.status === 403) {
    const msg =
      data?.message || 'Acceso restringido (403): no tienes permisos para este recurso.';
    if (typeof forbiddenHandler === 'function') {
      forbiddenHandler(msg);
    }
    throw new Error(msg);
  }

  if (!response.ok) {
    if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
      const detalles = data.errors.map((e) => `${e.campo}: ${e.mensaje}`).join(' | ');
      throw new Error(detalles);
    }
    if (response.status === 404) {
      throw new Error(data?.message || 'Recurso no encontrado (404).');
    }
    if (response.status === 409) {
      throw new Error(data?.message || 'Conflicto en la operación o sin stock disponible (409).');
    }
    if (response.status === 429) {
      throw new Error('Demasiadas peticiones. Espera un momento e intenta de nuevo.');
    }
    throw new Error(data?.message || `Error del servidor (${response.status}).`);
  }

  return data;
};