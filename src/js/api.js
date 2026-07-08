const API_URL =
  "https://script.google.com/macros/s/AKfycbyJeaEMqIZEy9_UiI9ypVVWxlUgc4VBxVFE1n3OlKbb84Habg9BkOFys4HaCrcu59iW/exec";

export async function getAvailability(resource, year, month) {
  console.log("Solicitando:", resource, year, month);
  const url =
    `${API_URL}?action=availability` +
    `&resource=${resource}` +
    `&year=${year}` +
    `&month=${month}`;

  console.time(`API ${resource}-${year}-${month}`);

  const response = await fetch(url);

  const json = await response.json();

  console.timeEnd(`API ${resource}-${year}-${month}`);

  return json;
}
