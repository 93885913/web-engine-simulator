/**
 * Procedural Engine Sound Synthesizer using Web Audio API
 */
export class SoundEngine {
    constructor() {
        this.ctx = null;
        this.isInitialized = false;
        
        // Nodes
        this.masterGain = null;
        this.whineOsc = null;
        this.whineGain = null;
        this.rumbleNode = null;
        this.rumbleGain = null;
    }

    init() {
        if (this.isInitialized) return;
        
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.3; // 全局音量控制
        this.masterGain.connect(this.ctx.destination);

        // 1. 创建高频啸叫 (Whine) - 模拟叶片转动
        this.whineOsc = this.ctx.createOscillator();
        this.whineOsc.type = 'sine';
        this.whineGain = this.ctx.createGain();
        this.whineGain.gain.value = 0;
        this.whineOsc.connect(this.whineGain);
        this.whineGain.connect(this.masterGain);
        this.whineOsc.start();

        // 2. 创建低频轰鸣 (Rumble) - 模拟气流和燃烧
        this.rumbleNode = this.createNoiseNode();
        this.rumbleFilter = this.ctx.createBiquadFilter();
        this.rumbleFilter.type = 'lowpass';
        this.rumbleFilter.frequency.value = 100;
        
        this.rumbleGain = this.ctx.createGain();
        this.rumbleGain.gain.value = 0;
        
        this.rumbleNode.connect(this.rumbleFilter);
        this.rumbleFilter.connect(this.rumbleGain);
        this.rumbleGain.connect(this.masterGain);

        this.isInitialized = true;
    }

    createNoiseNode() {
        const bufferSize = 2 * this.ctx.sampleRate;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }
        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;
        whiteNoise.start();
        return whiteNoise;
    }

    /**
     * 根据 RPM 更新声音参数
     */
    update(rpm) {
        if (!this.isInitialized || this.ctx.state === 'suspended') return;

        const normalizedRpm = rpm / 100; // 0 到 1

        // 更新啸叫频率 (200Hz 到 2000Hz)
        const whineFreq = 200 + normalizedRpm * 1800;
        this.whineOsc.frequency.setTargetAtTime(whineFreq, this.ctx.currentTime, 0.1);
        
        // 更新啸叫音量
        this.whineGain.gain.setTargetAtTime(normalizedRpm * 0.08, this.ctx.currentTime, 0.1);

        // 更新轰鸣声频率和音量
        const rumbleFreq = 50 + normalizedRpm * 300;
        this.rumbleFilter.frequency.setTargetAtTime(rumbleFreq, this.ctx.currentTime, 0.1);
        this.rumbleGain.gain.setTargetAtTime(normalizedRpm * 0.9, this.ctx.currentTime, 0.1);
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }
}
