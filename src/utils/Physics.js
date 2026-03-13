/**
 * Physics Utility - International Standard Atmosphere (ISA) & Thrust Dynamics
 */
export class Physics {
    static SEA_LEVEL_TEMP = 288.15; // K (15°C)
    static SEA_LEVEL_PRESSURE = 101325; // Pa
    static LAPSE_RATE = 0.0065; // K/m (Temperature drop per meter)
    static R = 287.05; // J/(kg·K) Gas constant for air

    /**
     * 根据高度计算环境参数
     * @param {number} altitude 米 (m)
     */
    static getAtmosphere(altitude) {
        const temperature = this.SEA_LEVEL_TEMP - this.LAPSE_RATE * altitude;
        // 气压计算公式 P = P0 * (1 - L*h/T0)^(g*M/R*L)
        const pressure = this.SEA_LEVEL_PRESSURE * Math.pow(1 - (this.LAPSE_RATE * altitude) / this.SEA_LEVEL_TEMP, 5.25588);
        const density = pressure / (this.R * temperature);

        return {
            temp: Math.max(temperature, 216.65), // 对流层顶限制
            press: Math.max(pressure, 22632),
            rho: density
        };
    }

    /**
     * 计算由于进气速度(马赫数)引起的压力增益
     */
    static calculateRamRecovery(mach) {
        if (mach < 0) return 1;
        return Math.pow(1 + 0.2 * mach * mach, 3.5);
    }
}