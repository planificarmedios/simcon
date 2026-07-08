const PREFIX = "openslots_";

export function getCacheKey(resource, year, month) {
  return `${PREFIX}${resource}_${year}_${month}`;
}

export function loadCache(resource, year, month) {
  const key = getCacheKey(resource, year, month);

  const data = sessionStorage.getItem(key);

  return data ? JSON.parse(data) : null;
}

export function saveCache(resource, year, month, data) {
  const key = getCacheKey(resource, year, month);

  sessionStorage.setItem(key, JSON.stringify(data));
}
