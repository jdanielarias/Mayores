import api from './axios';
import {
  cachePersonas, cachePersona, buscarPersonasLocal,
  cacheMayores, getMayoresLocal,
  enqueueOperation,
} from '../lib/offlineDB';

export async function getMayores() {
  if (!navigator.onLine) {
    return getMayoresLocal();
  }
  const { data } = await api.get('/usuarios/mayores');
  await cacheMayores(data);
  return data;
}

export async function buscarPersonas(termino) {
  if (!navigator.onLine) {
    return buscarPersonasLocal(termino);
  }
  const { data } = await api.get('/personas', { params: { search: termino } });
  // Aprovechar para actualizar el caché con los resultados frescos
  await cachePersonas(data);
  return data;
}

export async function crearPersona(payload) {
  if (!navigator.onLine) {
    const tempId = `offline-persona-${Date.now()}`;
    const personaTemp = { ...payload, _id: tempId, _offline: true };
    await cachePersona(personaTemp);
    await enqueueOperation('POST', '/personas', payload);
    return personaTemp;
  }
  const { data } = await api.post('/personas', payload);
  await cachePersona(data);
  return data;
}
