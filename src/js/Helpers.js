export function getMonthName(date, language = "es") {
  return date.toLocaleDateString(language, {
    month: "long",
    year: "numeric",
  });
}

export function getWeekNames(language = "es") {
  const monday = new Date(2024, 0, 1);

  return [...Array(7)].map((_, i) => {
    const d = new Date(monday);
    d.setDate(d.getDate() + i);

    return d
      .toLocaleDateString(language, {
        weekday: "short",
      })
      .replace(".", "");
  });
}

export function isToday(date) {
  const t = new Date();

  return (
    t.getDate() == date.getDate() &&
    t.getMonth() == date.getMonth() &&
    t.getFullYear() == date.getFullYear()
  );
}
