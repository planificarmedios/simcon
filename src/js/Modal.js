export default class Modal {
  constructor(container) {
    this.container = container;
  }

  render(content) {
    this.container.innerHTML = `
        
        <div class="os-backdrop">

            <div class="os-modal">

                <button class="os-close">

                    ✕

                </button>

                ${content}

            </div>

        </div>

        `;

    this.container.querySelector(".os-close").onclick = () => this.close();
  }

  close() {
    this.container.innerHTML = "";
  }
}
