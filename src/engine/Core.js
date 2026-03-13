import { Physics } from '../utils/Physics.js';

/**
 * Enhanced Engine Core - Integrated with Atmospheric Physics
 */
export class EngineCore {
    constructor() {
        this.altitude = 0; // 当前高度 (m)
        this.mach = 0;     // 前进速度 (Mach)
        
        // 引擎固有参数
        this.rpm = 0;
        this.throttle = 0;
        this.isRunning = false;
        
        // 输出参数
        this.t3 = 288.15;
        this.t4 = 288.15;
        this.thrust = 0;
        this.fuelFlow = 0;
    }

    update(dt) {
        // 1. 获取当前环境参数
        const { temp, press, rho } = Physics.getAtmosphere(this.altitude);
        
        // 2. 转速逻辑 (Spooling)
        const targetRpm = this.isRunning ? 20 + this.throttle * 80 : 0;
        const accelRate = this.isRunning ? 0.3 : 0.8; // 停机比启动快
        
        if (this.rpm < targetRpm) {
            this.rpm = Math.min(this.rpm + accelRate * dt, targetRpm);
        } else {
            this.rpm = Math.max(this.rpm - accelRate * dt, targetRpm);
        }

        // 3. 计算热力学循环
        if (this.rpm > 5) {
            const ramRecovery = Physics.calculateRamRecovery(this.mach);
            const inletPress = press * ramRecovery;
            
            // 压气机温升
            const compressionRatio = 1 + (this.rpm / 100) * 15;
            this.t3 = temp * Math.pow(compressionRatio, 0.285); // gamma=1.4
            
            // 燃烧室温升 (受空气密度 rho 影响)
            const combustionHeat = this.throttle * 1300 * (rho / 1.225);
            this.t4 = this.t3 + combustionHeat;

            // 推力 (受空气密度和喷管温差影响)
            const exhaustVelocity = Math.sqrt(this.t4) * 20;
            const massFlow = (this.rpm / 100) * 50 * (rho / 1.225);
            this.thrust = massFlow * exhaustVelocity;
            
            this.fuelFlow = (this.throttle * 3.0) * (this.rpm / 100) * (rho / 1.225);
        } else {
            this.t3 = temp;
            this.t4 = temp;
            this.thrust = 0;
            this.fuelFlow = 0;
        }
    }
}