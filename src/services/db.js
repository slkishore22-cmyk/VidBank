const DB_NAME = 'VidBankDB';
const DB_VERSION = 1;
const STORE_NAME = 'bank_entries';

let dbInstance = null;

export function initDB() {
  return new Promise((resolve, reject) => {
    if (dbInstance) {
      resolve(dbInstance);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => {
      console.error('IndexedDB error:', event.target.error);
      reject(event.target.error);
    };

    request.onsuccess = (event) => {
      dbInstance = event.target.result;
      resolve(dbInstance);
    };

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('category', 'category', { unique: false });
        store.createIndex('created_at', 'created_at', { unique: false });
      }
    };
  });
}

export async function addEntry(entry) {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    if (!['title', 'thumbnail'].includes(entry.category)) {
      reject(new Error("Category must be strictly 'title' or 'thumbnail'"));
      return;
    }

    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    // Ensure peer_videos is an array of objects
    const peerVideosList = Array.isArray(entry.peer_videos) && entry.peer_videos.length > 0
      ? entry.peer_videos
      : [{
          peer_video_id: entry.peer_video_id || '',
          peer_title: entry.peer_title || '',
          peer_thumbnail_url: entry.peer_thumbnail_url || '',
          peer_url: entry.peer_url || '',
        }];

    const record = {
      category: entry.category,
      notes: entry.notes || '',
      original_video_id: entry.original_video_id,
      original_title: entry.original_title,
      original_thumbnail_url: entry.original_thumbnail_url,
      original_url: entry.original_url,
      peer_videos: peerVideosList,
      // Retain legacy fields for fallback
      peer_video_id: peerVideosList[0].peer_video_id,
      peer_title: peerVideosList[0].peer_title,
      peer_thumbnail_url: peerVideosList[0].peer_thumbnail_url,
      peer_url: peerVideosList[0].peer_url,
      created_at: entry.created_at || new Date().toISOString(),
    };

    const request = store.add(record);

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };
  });
}

export async function getEntriesByCategory(category) {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    if (!['title', 'thumbnail'].includes(category)) {
      reject(new Error("Invalid category specified"));
      return;
    }

    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('category');
    const request = index.getAll(category);

    request.onsuccess = () => {
      const results = request.result || [];
      // Normalize peer_videos and notes for each entry
      const normalized = results.map((item) => {
        const peerList = Array.isArray(item.peer_videos) && item.peer_videos.length > 0
          ? item.peer_videos
          : [{
              peer_video_id: item.peer_video_id || '',
              peer_title: item.peer_title || 'Untitled Reference',
              peer_thumbnail_url: item.peer_thumbnail_url || '',
              peer_url: item.peer_url || '',
            }];
        return {
          ...item,
          notes: item.notes || '',
          peer_videos: peerList,
        };
      });
      // Sort newest first by created_at timestamp
      normalized.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      resolve(normalized);
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };
  });
}

export async function deleteEntry(id) {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => {
      resolve(true);
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };
  });
}

export async function getCategoryCounts() {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const all = request.result || [];
      const counts = {
        title: all.filter((e) => e.category === 'title').length,
        thumbnail: all.filter((e) => e.category === 'thumbnail').length,
      };
      resolve(counts);
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };
  });
}
