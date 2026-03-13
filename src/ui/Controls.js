/**
 * UI Controls Handler - Manages user inputs and view updates
 */
export class Controls {
    constructor(engine, renderer) {
        this.engine = engine;
        this.renderer = renderer;

        this.elements = {
            throttle: document.getElementById('throttle'),
            throttleDisplay: document.getElementById('throttle-display'),
            startBtn: document.getElementById('startBtn'),
            stopBtn: document.getElementById('stopBtn'),
            viewToggleBtn: document.getElementById('viewToggleBtn'),
            status: document.getElementById('engine-status'),
            viewMode: document.getElementById('view-mode'),
            thrust: document.getElementById('thrust-val'),
            t3: document.getElementById('t3-val'),
            t4: document.getElementById('t4-val'),
            fuel: document.getElementById('fuel-val')
        };

        this.initListeners();
        this.updateViewUI(this.renderer.viewMode);
    }

    initListeners() {
        this.elements.throttle.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            this.engine.throttle = val / 100;
            this.elements.throttleDisplay.innerText = `${val}%`;
        });

        this.elements.startBtn.addEventListener('click', () => {
            this.engine.isRunning = true;
            this.updateStatusUI('运行中', '#28a745');
        });

        this.elements.stopBtn.addEventListener('click', () => {
            this.engine.isRunning = false;
            this.updateStatusUI('正在关闭', '#ff4d4d');
        });

        this.elements.viewToggleBtn.addEventListener('click', () => {
            const mode = this.renderer.toggleViewMode();
            this.updateViewUI(mode);
        });
    }

    updateStatusUI(text, color) {
        this.elements.status.innerText = text;
        this.elements.status.style.color = color;
    }

    updateViewUI(mode) {
        const isExterior = mode === 'exterior';
        this.elements.viewMode.innerText = isExterior ? '发动机外观' : '内部结构';
        this.elements.viewMode.style.color = isExterior ? '#ffd166' : '#00d4ff';
        this.elements.viewToggleBtn.innerText = isExterior ? '显示内部结构' : '显示外观';
    }

    updateTelemetry() {
        this.elements.thrust.innerText = (this.engine.thrust / 1000).toFixed(2);
        this.elements.t3.innerText = Math.round(this.engine.t3);
        this.elements.t4.innerText = Math.round(this.engine.t4);
        this.elements.fuel.innerText = this.engine.fuelFlow.toFixed(3);

        if (this.engine.rpm <= 0 && !this.engine.isRunning) {
            this.updateStatusUI('离线', '#666');
        }
    }
}
