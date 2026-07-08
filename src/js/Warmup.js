import { getAvailability } from "./api.js";

export async function warmup() {
  console.log("🔥 Warmup iniciado");

  const resources = ["particular", "flota"];
  const now = new Date();
  const promises = [];

  for (const resource of resources) {
    for (const offset of [-1, 0, 1]) {
      const d = new Date(now);

      d.setMonth(d.getMonth() + offset);

      const key = `${resource}-${d.getFullYear()}-${d.getMonth() + 1}`;
      const cacheKey = "openslots_" + key;

      if (sessionStorage.getItem(cacheKey)) {
        continue;
      }

      promises.push(
        getAvailability(resource, d.getFullYear(), d.getMonth() + 1).then(
          (data) => {
            sessionStorage.setItem(cacheKey, JSON.stringify(data));

            console.log("✅ Cache:", cacheKey);
          },
        ),
      );
    }
  }

  await Promise.allSettled(promises);

  console.log("✅ Warmup terminado");
}
