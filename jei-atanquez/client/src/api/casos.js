import axios from './axios';
import { cacheCasos, cacheCaso, getCasosLocal, enqueueOperation } from '../lib/offlineDB';

export async function getCasos() {
  if (!navigator.onLine) {
    return getCasosLocal();
  }
  const { data } = await axios.get('/api/casos');
  await cacheCasos(data);
  return data;
}

export async function getCaso(id) {
  const { data } = await axios.get(`/api/casos/${id}`);
  return data;
}

export async function crearCaso(payload) {
  if (!navigator.onLine) {
    // Guarda en cola offline con ID temporal
    const tempId = `offline-${Date.now()}`;
    const casoTemp = { ...payload, _id: tempId, _offline: true, estado: 'pendiente' };
    await cacheCaso(casoTemp);
    await enqueueOperation('POST', '/casos', payload);
    return casoTemp;
  }
  const { data } = await axios.post('/api/casos', payload);
  await cacheCaso(data);
  return data;
}

export async function actualizarCaso(id, payload) {
  if (!navigator.onLine) {
    await enqueueOperation('PUT', `/api/casos/${id}`, payload);
    const casoActualizado = { ...payload, _id: id, _offline: true };
    await cacheCaso(casoActualizado);
    return casoActualizado;
  }
  const { data } = await axios.put(`/api/casos/${id}`, payload);
  await cacheCaso(data);
  return data;
}
