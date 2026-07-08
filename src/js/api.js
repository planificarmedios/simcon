const API_URL =
  "https://script.google.com/macros/s/AKfycbyJeaEMqIZEy9_UiI9ypVVWxlUgc4VBxVFE1n3OlKbb84Habg9BkOFys4HaCrcu59iW/exec";

export async function getAvailability(resource, year, month) {
  const url =
    `${API_URL}?action=availability` +
    `&resource=${resource}` +
    `&year=${year}` +
    `&month=${month}`;

  const response = await fetch(url);

  if (!response.ok) throw new Error("No se pudo conectar con OpenSlots");

  return await response.json();
}
