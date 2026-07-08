export default class Toolbar {
  constructor(calendar) {
    this.calendar = calendar;
  }

  render() {
    return `

<div class="os-header">

    <div class="os-title">

        ${this.calendar.monthTitle}

    </div>

    <div class="os-toolbar">

        <button id="os-prev" class="os-nav">

            <svg viewBox="0 0 24 24" width="18" height="18">

                <path fill="currentColor" d="M15.5 19L8.5 12L15.5 5"/>

            </svg>

        </button>

        <button id="os-today">

            Hoy

        </button>

        <button id="os-next" class="os-nav">

            <svg viewBox="0 0 24 24" width="18" height="18">

                <path fill="currentColor" d="M8.5 5L15.5 12L8.5 19"/>

            </svg>

        </button>

    </div>

</div>

`;
  }
}
