import { getAvailability } from "./api.js";
import Modal from "./Modal.js";
import Toolbar from "./Toolbar.js";
import { getWeekNames, getMonthName } from "./Helpers.js";
import { loadCache, saveCache } from "./Cache.js";

export default class Calendar {
  constructor(container) {
    this.container = container;

    this.date = new Date();

    this.resource = window.OPEN_RESOURCE || "particular";

    this.availability = null;

    this.cache = {};

    this.modal = new Modal(container);

    this.toolbar = new Toolbar(this);

    this.load().then(() => {
      this.preload();
    });
  }

  saveCache(key, data) {
    this.cache[key] = data;

    try {
      sessionStorage.setItem("openslots_" + key, JSON.stringify(data));
    } catch (e) {
      console.warn("No se pudo guardar cache", e);
    }
  }

  loadCache(key) {
    if (this.cache[key]) {
      return this.cache[key];
    }

    try {
      const saved = sessionStorage.getItem("openslots_" + key);

      if (!saved) return null;

      const data = JSON.parse(saved);

      this.cache[key] = data;

      return data;
    } catch (e) {
      return null;
    }
  }

  get monthTitle() {
    return getMonthName(this.date, "es");
  }

  open(resource) {
    this.resource = resource;

    this.date = new Date();

    this.load();
  }

  render() {
    console.time("RENDER");
    this.modal.render(`

        ${this.toolbar.render()}

        <div class="os-content">

            <div class="os-calendar">

                ${this.renderWeek()}

                ${this.renderDays()}

            </div>

            <div class="os-panel">

              <div class="os-panel-title">
                  Seleccioná día a consultar
              </div>

              <div class="os-panel-message" style="color:#64748B;line-height:1.7;">
                  
              </div>

          </div>

        </div>

    `);

    this.eventsToolbar();

    this.events();

    console.timeEnd("RENDER");
  }

  renderWeek() {
    return `

      <div class="os-week">

        ${getWeekNames()
          .map((day) => `<div>${day}</div>`)
          .join("")}

      </div>

    `;
  }

  renderPanel() {
    return `

      <div class="os-panel">

        Seleccione un día

      </div>

    `;
  }

  eventsToolbar() {
    const prev = this.modal.container.querySelector("#os-prev");
    const next = this.modal.container.querySelector("#os-next");
    const today = this.modal.container.querySelector("#os-today");

    if (prev) {
      prev.onclick = () => {
        this.date.setMonth(this.date.getMonth() - 1);
        this.load();
      };
    }

    if (next) {
      next.onclick = () => {
        this.date.setMonth(this.date.getMonth() + 1);
        this.load();
      };
    }

    if (today) {
      today.onclick = () => {
        this.date = new Date();
        this.load();
      };
    }
  }

  renderDays() {
    if (!this.availability || !this.availability.days) {
      return `
        <div class="os-loading">
          Cargando calendario...
        </div>
      `;
    }

    const year = this.date.getFullYear();
    const month = this.date.getMonth();

    const first = new Date(year, month, 1);

    // Convierte Domingo=0 a Lunes=0
    let start = first.getDay() - 1;

    if (start < 0) start = 6;

    let html = `<div class="os-grid">`;

    // Espacios del mes anterior
    for (let i = 0; i < start; i++) {
      html += `<div class="os-day other"></div>`;
    }

    // Días del mes
    this.availability.days.forEach((day) => {
      html += this.dayCard(day);
    });

    // Completar grilla hasta 42 celdas
    let total = start + this.availability.days.length;

    while (total < 42) {
      html += `<div class="os-day other"></div>`;
      total++;
    }

    html += `</div>`;

    return html;
  }

  async load() {
    console.time("LOAD");

    const key = this.getCacheKey();

    const cached = this.loadCache(key);
    console.log("CACHE", key, cached ? "HIT" : "MISS");

    if (cached) {
      this.availability = cached;

      this.render();

      console.timeEnd("LOAD");

      return;
    }

    this.modal.render(`

<div class="os-loading">

    <div class="os-spinner"></div>

    <div class="os-loading-title">

        Consultando agenda

    </div>

    <div class="os-loading-subtitle">

        Obteniendo disponibilidad...

    </div>

</div>

`);

    this.availability = await getAvailability(
      this.resource,

      this.date.getFullYear(),

      this.date.getMonth() + 1,
    );

    this.saveCache(key, this.availability);

    this.render();

    console.timeEnd("LOAD");
  }

  async preload() {
    const promises = [];

    const currentYear = this.date.getFullYear();
    const currentMonth = this.date.getMonth() + 1;

    const resources = ["particular", "flota"];

    for (const resource of resources) {
      for (const offset of [-1, 0, 1]) {
        const d = new Date();

        d.setMonth(d.getMonth() + offset);

        // Ya se cargó con load(), no volver a pedirlo
        if (
          resource === this.resource &&
          d.getFullYear() === currentYear &&
          d.getMonth() + 1 === currentMonth
        ) {
          continue;
        }

        const key = `${resource}-${d.getFullYear()}-${d.getMonth() + 1}`;

        if (this.loadCache(key)) continue;

        promises.push(
          getAvailability(
            resource,

            d.getFullYear(),

            d.getMonth() + 1,
          ).then((data) => {
            this.saveCache(key, data);
          }),
        );
      }
    }

    await Promise.allSettled(promises);
  }

  getCacheKey() {
    return `${this.resource}-${this.date.getFullYear()}-${this.date.getMonth() + 1}`;
  }

  async warmup() {
    const resources = ["particular", "flota"];

    for (const resource of resources) {
      for (const offset of [-1, 0, 1]) {
        const d = new Date();

        d.setMonth(d.getMonth() + offset);

        const key = `${resource}-${d.getFullYear()}-${d.getMonth() + 1}`;

        if (this.cache[key]) continue;

        try {
          this.cache[key] = await getAvailability(
            resource,
            d.getFullYear(),
            d.getMonth() + 1,
          );
        } catch (e) {
          console.log(e);
        }
      }
    }
    console.timeEnd("LOAD");
  }

  dayCard(day) {
    const number = Number(day.date.split("-")[2]);

    let state;

    if (day.type === "holiday") {
      state = "holiday";
    } else if (day.type === "exception") {
      state = day.working ? "exception" : "off";
    } else if (!day.working) {
      state = "off";
    } else {
      const total = day.slots.length;

      const busy = day.slots.filter((s) => s.status === "busy").length;

      if (busy === 0) {
        state = "available";
      } else if (busy === total) {
        state = "busy";
      } else {
        state = "partial";
      }
    }

    return `

    <div
      class="os-day"
      data-date="${day.date}"
    >

      <div class="os-day-circle ${state}">

        ${number}

      </div>

    </div>

  `;
  }

  events() {
    this.container.querySelectorAll(".os-day").forEach((card) => {
      card.onclick = () => {
        const date = card.dataset.date;

        if (!date) return;

        this.container
          .querySelectorAll(".os-day")
          .forEach((d) => d.classList.remove("selected"));

        card.classList.add("selected");

        const day = this.availability.days.find((d) => d.date === date);

        if (!day) return;

        let html = `

        <div class="os-panel-title">

          ${(() => {
            const [year, month, dayNumber] = day.date.split("-");

            return new Date(year, month - 1, dayNumber).toLocaleDateString(
              "es-AR",
              {
                weekday: "long",
                day: "numeric",
                month: "long",
              },
            );
          })()}

        </div>

      `;

        // ===========================
        // FERIADO
        // ===========================

        if (day.type === "holiday") {
          html += `

          <div class="os-slot holiday">

            <div class="os-slot-time">

              🇦🇷 ${day.label}

            </div>

            <div class="os-slot-status">

              Feriado Nacional - Día no laborable

            </div>

          </div>

        `;

          this.container.querySelector(".os-panel").innerHTML = html;

          return;
        }

        // ===========================
        // EXCEPCIÓN CERRADA
        // ===========================

        if (day.type === "exception" && !day.working) {
          html += `

          <div class="os-slot blocked">

            <div class="os-slot-time">

              🔧 ${day.label}

            </div>

            <div class="os-slot-status">

              Recurso no disponible

            </div>

          </div>

        `;

          this.container.querySelector(".os-panel").innerHTML = html;

          return;
        }

        // ===========================
        // DÍA NO LABORABLE
        // ===========================

        if (!day.working) {
          html += `

          <div class="os-slot blocked">

            <div class="os-slot-time">

              Sin actividad

            </div>

            <div class="os-slot-status">

              Día no laborable

            </div>

          </div>

        `;

          this.container.querySelector(".os-panel").innerHTML = html;

          return;
        }

        // ===========================
        // EXCEPCIÓN CON HORARIO ESPECIAL
        // ===========================

        if (day.type === "exception") {
          html += `

          <div class="os-slot exception">

            <div class="os-slot-time">

              🟠 ${day.label}

            </div>

            <div class="os-slot-status">

              Horario especial

            </div>

          </div>

        `;
        }

        // ===========================
        // HORARIOS
        // ===========================

        day.slots.forEach((slot) => {
          let text = "Disponible";

          if (slot.status === "busy") {
            text = "Reservado";
          }

          if (slot.status === "maintenance") {
            text = "Mantenimiento";
          }

          html += `

          <div class="os-slot ${slot.status}">

            <div class="os-slot-status">

              ${slot.time} - ${text}

            </div>

          </div>

        `;
        });

        this.container.querySelector(".os-panel").innerHTML = html;
      };
    });
  }
}
