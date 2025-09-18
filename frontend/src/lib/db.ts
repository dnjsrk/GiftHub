// src/lib/db.ts
import { openDB } from 'idb';

type GiftImage = { id: string; blob: Blob; createdAt: number };

const dbp = openDB('gifthub', 1, {
  upgrade(db) {
    if (!db.objectStoreNames.contains('images')) {
      db.createObjectStore('images', { keyPath: 'id' });
    }
  },
});

export async function saveImage(blob: Blob, id = crypto.randomUUID()) {
  const db = await dbp;
  await db.put('images', {
    id,
    blob,
    createdAt: Date.now(),
  } satisfies GiftImage);
  // 영구 보존 요청(가능한 브라우저에서만)
  await navigator.storage?.persist?.();
  return id;
}

export async function loadImageUrl(id: string) {
  const db = await dbp;
  const rec = (await db.get('images', id)) as GiftImage | undefined;
  return rec ? URL.createObjectURL(rec.blob) : null;
}
