import { openDB } from 'idb';

const DB_NAME = 'jei-kankuamo-offline';
const DB_VERSION = 2;

export function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      if (oldVersion < 1) {
        const queue = db.createObjectStore('sync-queue', { keyPath: 'id', autoIncrement: true });
        queue.createIndex('createdAt', 'createdAt');
        const casos = db.createObjectStore('casos', { keyPath: '_id' });
        casos.createIndex('updatedAt', 'updatedAt');
      }
      if (oldVersion < 2) {
        const personas = db.createObjectStore('personas', { keyPath: '_id' });
        personas.createIndex('nombre', 'nombre');
        db.createObjectStore('mayores', { keyPath: '_id' });
      }
    },
  });
}

// Guarda un caso en el caché local (para leer sin internet)
export async function cacheCaso(caso) {
  const db = await getDB();
  await db.put('casos', caso);
}

export async function cacheCasos(lista) {
  const db = await getDB();
  const tx = db.transaction('casos', 'readwrite');
  await Promise.all(lista.map(c => tx.store.put(c)));
  await tx.done;
}

export async function getCasosLocal() {
  const db = await getDB();
  return db.getAll('casos');
}

// Encola una operación (POST/PUT/DELETE) para sincronizar cuando haya red
export async function enqueueOperation(method, url, body) {
  const db = await getDB();
  await db.add('sync-queue', { method, url, body, createdAt: Date.now() });
}

export async function getPendingOperations() {
  const db = await getDB();
  return db.getAll('sync-queue');
}

export async function removePendingOperation(id) {
  const db = await getDB();
  await db.delete('sync-queue', id);
}

export async function getPendingCount() {
  const db = await getDB();
  return db.count('sync-queue');
}

// ── Personas ─────────────────────────────────────────────────────────────────

export async function cachePersonas(lista) {
  const db = await getDB();
  const tx = db.transaction('personas', 'readwrite');
  await Promise.all(lista.map(p => tx.store.put(p)));
  await tx.done;
}

export async function cachePersona(persona) {
  const db = await getDB();
  await db.put('personas', persona);
}

export async function buscarPersonasLocal(termino) {
  const db = await getDB();
  const todas = await db.getAll('personas');
  if (!termino.trim()) return todas;
  const q = termino.toLowerCase();
  return todas.filter(p =>
    p.nombre?.toLowerCase().includes(q) ||
    p.apellido?.toLowerCase().includes(q) ||
    p.cedula?.includes(q)
  );
}

// ── Mayores ───────────────────────────────────────────────────────────────────

export async function cacheMayores(lista) {
  const db = await getDB();
  const tx = db.transaction('mayores', 'readwrite');
  await Promise.all(lista.map(m => tx.store.put(m)));
  await tx.done;
}

export async function getMayoresLocal() {
  const db = await getDB();
  return db.getAll('mayores');
}
