import { EngineCore } from './engine/Core.js';
import { Renderer } from './engine/Renderer.js';
import { Controls } from './ui/Controls.js';
import { SoundEngine } from './engine/SoundEngine.js';

class App {
    constructor() {
        console.log("App Initializing...");
        this.engine = new EngineCore();
        this.sound = new SoundEngine();
        
        this.renderer = new Renderer('engineCanvas');
        this.ui = new Controls(this.engine, this.renderer);
        
        this.lastTime = performance.now();
        
        this.initResizeHelper();
        this.initSoundTrigger();
        this.loop();
    }

    /**
     * 监听 START 按钮以初始化音频上下文 (浏览器安全要求)
     */
    initSoundTrigger() {
        const startBtn = document.getElementById('startBtn');
        startBtn.addEventListener('click', () => {
            this.sound.init();
            this.sound.resume();
        });
    }

    initResizeHelper() {
        let attempts = 0;
        const checkSize = () => {
            this.renderer.resize();
            if (this.renderer.canvas.height < 10 && attempts < 10) {
                attempts++;
                setTimeout(checkSize, 100);
            }
        };
        checkSize();
    }

    loop() {
        const currentTime = performance.now();
        const dt = (currentTime - this.lastTime) / 16.67; 
        this.lastTime = currentTime;

        const clampedDt = Math.min(dt, 5);

        // 物理更新
        this.engine.update(clampedDt);
        
        // 声音更新
        this.sound.update(this.engine.rpm);
        
        // 渲染更新
        this.renderer.draw(this.engine);
        
        // UI更新
        this.ui.updateTelemetry();

        requestAnimationFrame(() => this.loop());
    }
}

window.addEventListener('load', () => {
    window.app = new App();
});
