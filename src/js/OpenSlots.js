import Calendar from "./Calendar.js";

export class OpenSlots {
  static calendar = null;

  static init(options = {}) {
    const container = document.querySelector(options.container);

    if (!container) {
      throw new Error("OpenSlots: contenedor no encontrado.");
    }

    this.calendar = new Calendar(container, options);

    return this.calendar;
  }
}

window.OpenSlots = OpenSlots;

OpenSlots.init({
  container: "#calendar",
  language: "es",
});
