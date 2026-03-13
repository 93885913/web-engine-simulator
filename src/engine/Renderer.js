/**
 * 2D Canvas Engine Renderer - Ultra-High Fidelity with Curved Airfoil Blades
 */
export class Renderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) {
            console.error("Renderer Error: Canvas not found");
            return;
        }
        this.ctx = this.canvas.getContext('2d');

        this.exhaustParticles = [];
        this.intakeParticles = [];
        this.internalFlow = [];
        this.viewMode = 'internal';

        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
    }

    setViewMode(mode) {
        this.viewMode = mode === 'exterior' ? 'exterior' : 'internal';
        return this.viewMode;
    }

    toggleViewMode() {
        return this.setViewMode(this.viewMode === 'internal' ? 'exterior' : 'internal');
    }

    draw(engine) {
        const { ctx, canvas } = this;
        if (!ctx || canvas.width === 0) return;

        ctx.fillStyle = "#0a0a0a";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        if (this.viewMode === 'exterior') {
            this.drawExteriorView(ctx, centerX, centerY, engine);
        } else {
            this.drawInternalView(ctx, centerX, centerY, engine);
        }

        this.drawViewBadge(ctx);
    }

    drawInternalView(ctx, centerX, centerY, engine) {
        this.updateIntakeParticles(ctx, centerX - 320, centerY, engine.rpm);
        this.updateInternalFlow(ctx, centerX, centerY, engine);
        this.drawEngineHousing(ctx, centerX, centerY, engine);

        ctx.fillStyle = "#111";
        ctx.fillRect(centerX - 260, centerY - 6, 520, 12);

        for (let i = 0; i < 6; i++) {
            const xPos = centerX - 240 + (i * 32);
            const size = 74 - (i * 4);
            this.drawRealisticCurvedBladeRow(ctx, xPos, centerY, size, engine.rpm, {
                primary: "#9ec7dc",
                specular: "#f6fbff",
                shadow: "#304554",
                isHot: false
            }, 14);
        }

        const heat = engine.t4 / 2200;
        ctx.save();
        const fireGrad = ctx.createRadialGradient(centerX + 20, centerY, 10, centerX + 20, centerY, 65);
        fireGrad.addColorStop(0, `rgba(255, 180, 50, ${0.4 + heat * 0.6})`);
        fireGrad.addColorStop(1, `rgba(255, 50, 0, 0)`);
        ctx.fillStyle = fireGrad;
        ctx.fillRect(centerX - 40, centerY - 65, 150, 130);
        ctx.restore();

        this.drawRealisticCurvedBladeRow(ctx, centerX + 120, centerY, 68, engine.rpm * 1.02, {
            primary: "#d28f3e",
            specular: "#fff0cf",
            shadow: "#6c3b12",
            isHot: true
        }, 12);
        this.drawRealisticCurvedBladeRow(ctx, centerX + 155, centerY, 66, engine.rpm * 1.02, {
            primary: "#b36228",
            specular: "#ffd1a0",
            shadow: "#4a2109",
            isHot: true
        }, 12);

        if (engine.thrust > 25000) this.drawShockDiamonds(ctx, centerX + 280, centerY, engine.thrust);
        if (engine.rpm > 15) this.createExhaustParticles(centerX + 280, centerY, engine.thrust, engine.t4);
        this.updateExhaustParticles(ctx, centerX + 280);
    }

    drawExteriorView(ctx, centerX, centerY, engine) {
        const rpmRatio = Math.min(1, engine.rpm / 100);
        const heatRatio = Math.min(1, Math.max(0, (engine.t4 - 288) / 1200));
        const inletX = centerX - 286;
        const throatX = centerX - 18;
        const nozzleX = centerX + 236;
        const topY = centerY - 112;

        this.drawExteriorAtmosphere(ctx, centerX, centerY, rpmRatio);

        ctx.save();
        const shellGrad = ctx.createLinearGradient(inletX - 80, centerY - 90, nozzleX + 40, centerY + 90);
        shellGrad.addColorStop(0, "#61686d");
        shellGrad.addColorStop(0.16, "#d8dde1");
        shellGrad.addColorStop(0.34, "#6e757a");
        shellGrad.addColorStop(0.55, "#363c41");
        shellGrad.addColorStop(0.78, "#686f75");
        shellGrad.addColorStop(1, "#202429");
        ctx.fillStyle = shellGrad;
        ctx.strokeStyle = "rgba(16, 18, 22, 0.95)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(inletX - 34, centerY - 88);
        ctx.quadraticCurveTo(inletX - 84, centerY - 70, inletX - 96, centerY);
        ctx.quadraticCurveTo(inletX - 84, centerY + 70, inletX - 34, centerY + 88);
        ctx.lineTo(inletX + 24, centerY + 84);
        ctx.bezierCurveTo(inletX + 118, centerY + 82, throatX - 52, centerY + 54, throatX, centerY + 44);
        ctx.bezierCurveTo(centerX + 92, centerY + 50, nozzleX - 54, centerY + 78, nozzleX + 18, centerY + 88);
        ctx.lineTo(nozzleX + 54, centerY + 34);
        ctx.lineTo(nozzleX + 54, centerY - 34);
        ctx.lineTo(nozzleX + 18, centerY - 88);
        ctx.bezierCurveTo(nozzleX - 54, centerY - 78, centerX + 92, centerY - 50, throatX, centerY - 44);
        ctx.bezierCurveTo(throatX - 52, centerY - 54, inletX + 118, centerY - 82, inletX + 24, centerY - 84);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ctx.save();
        const inletLipGrad = ctx.createLinearGradient(inletX - 118, centerY - 78, inletX + 44, centerY + 78);
        inletLipGrad.addColorStop(0, "#f1f5f7");
        inletLipGrad.addColorStop(0.22, "#818a91");
        inletLipGrad.addColorStop(0.48, "#e7ecef");
        inletLipGrad.addColorStop(1, "#1e2429");
        ctx.fillStyle = inletLipGrad;
        ctx.beginPath();
        ctx.moveTo(inletX - 22, centerY - 78);
        ctx.quadraticCurveTo(inletX - 76, centerY - 62, inletX - 88, centerY);
        ctx.quadraticCurveTo(inletX - 76, centerY + 62, inletX - 22, centerY + 78);
        ctx.lineTo(inletX + 20, centerY + 58);
        ctx.quadraticCurveTo(inletX + 34, centerY + 18, inletX + 34, centerY);
        ctx.quadraticCurveTo(inletX + 34, centerY - 18, inletX + 20, centerY - 58);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.fillStyle = "#0d1115";
        ctx.beginPath();
        ctx.moveTo(inletX - 4, centerY - 58);
        ctx.quadraticCurveTo(inletX - 52, centerY - 46, inletX - 62, centerY);
        ctx.quadraticCurveTo(inletX - 52, centerY + 46, inletX - 4, centerY + 58);
        ctx.lineTo(inletX + 18, centerY + 40);
        ctx.quadraticCurveTo(inletX + 28, centerY + 14, inletX + 28, centerY);
        ctx.quadraticCurveTo(inletX + 28, centerY - 14, inletX + 18, centerY - 40);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        this.drawRealisticCurvedBladeRow(ctx, inletX + 2, centerY, 46, engine.rpm * 0.88, {
            primary: "#9eb0ba",
            specular: "#fbfdff",
            shadow: "#2a3640",
            isHot: false
        }, 15);

        ctx.save();
        const nozzleInnerGrad = ctx.createLinearGradient(throatX + 4, centerY - 24, nozzleX + 34, centerY + 24);
        nozzleInnerGrad.addColorStop(0, "rgba(15, 18, 23, 0.95)");
        nozzleInnerGrad.addColorStop(0.45, "rgba(52, 34, 22, 0.45)");
        nozzleInnerGrad.addColorStop(1, "rgba(8, 8, 8, 0.98)");
        ctx.fillStyle = nozzleInnerGrad;
        ctx.beginPath();
        ctx.moveTo(throatX + 8, centerY - 32);
        ctx.bezierCurveTo(centerX + 76, centerY - 34, nozzleX - 12, centerY - 58, nozzleX + 22, centerY - 74);
        ctx.lineTo(nozzleX + 34, centerY - 28);
        ctx.lineTo(nozzleX + 34, centerY + 28);
        ctx.lineTo(nozzleX + 22, centerY + 74);
        ctx.bezierCurveTo(nozzleX - 12, centerY + 58, centerX + 76, centerY + 34, throatX + 8, centerY + 32);
        ctx.quadraticCurveTo(throatX - 20, centerY + 8, throatX - 20, centerY);
        ctx.quadraticCurveTo(throatX - 20, centerY - 8, throatX + 8, centerY - 32);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.save();
        const sidePipeGrad = ctx.createLinearGradient(inletX - 80, topY - 26, throatX + 34, centerY - 12);
        sidePipeGrad.addColorStop(0, "#b4bcc1");
        sidePipeGrad.addColorStop(0.45, "#667076");
        sidePipeGrad.addColorStop(1, "#202429");
        ctx.strokeStyle = sidePipeGrad;
        ctx.lineWidth = 15;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(inletX - 52, topY + 26);
        ctx.bezierCurveTo(inletX - 10, topY - 6, throatX - 82, centerY - 82, throatX - 28, centerY - 28);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(centerX + 18, topY + 18);
        ctx.bezierCurveTo(centerX + 104, topY + 8, centerX + 74, centerY - 52, centerX + 22, centerY - 14);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        const topCoreGrad = ctx.createLinearGradient(throatX - 28, topY - 20, centerX + 48, topY + 74);
        topCoreGrad.addColorStop(0, "#7a838b");
        topCoreGrad.addColorStop(0.35, "#ced4d8");
        topCoreGrad.addColorStop(0.7, "#495056");
        topCoreGrad.addColorStop(1, "#1c1f23");
        ctx.fillStyle = topCoreGrad;
        ctx.beginPath();
        ctx.roundRect(throatX - 20, topY - 26, 160, 42, 14);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.fillStyle = "#5e676d";
        ctx.strokeStyle = "#171b1f";
        ctx.lineWidth = 2;
        const moduleY = topY - 24;
        const moduleXs = [throatX + 26, throatX + 112];
        for (const moduleX of moduleXs) {
            ctx.beginPath();
            ctx.roundRect(moduleX - 22, moduleY - 18, 44, 36, 12);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(moduleX, moduleY - 32, 13, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(inletX + 46, centerY - 72);
        ctx.quadraticCurveTo(throatX - 22, centerY - 64, throatX + 20, centerY - 38);
        ctx.moveTo(throatX + 42, topY + 14);
        ctx.quadraticCurveTo(centerX + 30, centerY - 44, centerX + 6, centerY - 18);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = "rgba(14, 16, 20, 0.95)";
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 5; i++) {
            const offset = -46 + i * 23;
            ctx.beginPath();
            ctx.moveTo(throatX + 10 + i * 28, centerY + offset * 0.32);
            ctx.lineTo(nozzleX + 8, centerY + offset);
            ctx.stroke();
        }
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = "rgba(255, 236, 190, 0.12)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(throatX + 22, centerY + 18);
        ctx.quadraticCurveTo(centerX + 84, centerY + 52, nozzleX + 4, centerY + 56);
        ctx.stroke();
        ctx.restore();

        if (rpmRatio > 0.08) {
            this.drawExteriorHeatHaze(ctx, nozzleX + 20, centerY, rpmRatio, heatRatio);
        }
        if (engine.thrust > 25000) this.drawShockDiamonds(ctx, nozzleX + 54, centerY, engine.thrust);
        if (engine.rpm > 15) this.createExhaustParticles(nozzleX + 36, centerY, engine.thrust, engine.t4);
        this.updateExhaustParticles(ctx, nozzleX + 36);
    }

    drawExteriorAtmosphere(ctx, centerX, centerY, rpmRatio) {
        ctx.save();
        const vignette = ctx.createRadialGradient(centerX, centerY, 40, centerX, centerY, Math.max(this.canvas.width * 0.48, 420));
        vignette.addColorStop(0, "rgba(40, 52, 60, 0.16)");
        vignette.addColorStop(0.55, "rgba(10, 12, 16, 0.08)");
        vignette.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        if (rpmRatio > 0.04) {
            for (let i = 0; i < 6; i++) {
                const y = centerY - 52 + i * 20;
                ctx.strokeStyle = `rgba(175, 220, 245, ${0.03 + rpmRatio * 0.035})`;
                ctx.lineWidth = 1.1;
                ctx.beginPath();
                ctx.moveTo(centerX - 360, y);
                ctx.quadraticCurveTo(centerX - 260, y + (i - 3) * 2, centerX - 270, centerY + (i - 3) * 9);
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    drawExteriorHeatHaze(ctx, x, y, rpmRatio, heatRatio) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        for (let i = 0; i < 4; i++) {
            const hazeWidth = 42 + i * 34 + rpmRatio * 26;
            const hazeHeight = 22 + i * 7;
            const grad = ctx.createRadialGradient(x + hazeWidth * 0.35, y, 0, x, y, hazeWidth);
            grad.addColorStop(0, `rgba(255, ${170 + Math.round(heatRatio * 45)}, ${120 - Math.round(heatRatio * 25)}, ${0.08 + heatRatio * 0.08})`);
            grad.addColorStop(1, "rgba(255, 120, 60, 0)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.ellipse(x + i * 28, y, hazeWidth, hazeHeight, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    drawViewBadge(ctx) {
        ctx.save();
        ctx.font = "600 13px 'Segoe UI', sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        const label = this.viewMode === 'exterior' ? "外观视图" : "内部视图";
        const width = ctx.measureText(label).width + 26;
        ctx.fillStyle = "rgba(8, 10, 12, 0.72)";
        ctx.strokeStyle = this.viewMode === 'exterior' ? "rgba(255, 209, 102, 0.65)" : "rgba(0, 212, 255, 0.55)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(18, 18, width, 32, 16);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = this.viewMode === 'exterior' ? "#ffd166" : "#9ee8ff";
        ctx.fillText(label, 31, 34);
        ctx.restore();
    }

    drawRealisticCurvedBladeRow(ctx, x, y, size, rpm, theme, count) {
        ctx.save();
        ctx.translate(x, y);

        const rotation = (performance.now() / 1000) * (rpm * 0.4);
        const detailFade = Math.max(0.2, 1 - rpm / 165);
        const blurStrength = Math.min(0.42, rpm / 210);

        if (rpm > 8) this.drawBladeMotionDisc(ctx, size, rpm, theme);

        ctx.save();
        ctx.strokeStyle = theme.isHot ? "rgba(255, 170, 90, 0.22)" : "rgba(180, 215, 235, 0.18)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, size + 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        for (let i = 0; i < count; i++) {
            ctx.save();
            ctx.rotate(rotation + (Math.PI * 2 / count) * i);

            const rootW = 2.2;
            const midW = 7.5;
            const tipW = 4.1;
            const rootY = 12;
            const tipY = size;
            const sweep = 11;
            const trailingInset = 7;
            const lean = -0.07 + (i % 2) * 0.015;

            ctx.transform(1, lean, 0, 1, 0, 0);
            ctx.globalAlpha = detailFade;

            const bladeGrad = ctx.createLinearGradient(-midW, rootY, midW + sweep, tipY);
            bladeGrad.addColorStop(0, "rgba(8, 8, 8, 0.96)");
            bladeGrad.addColorStop(0.18, theme.shadow);
            bladeGrad.addColorStop(0.52, theme.primary);
            bladeGrad.addColorStop(0.68, theme.specular);
            bladeGrad.addColorStop(0.82, theme.primary);
            bladeGrad.addColorStop(1, "rgba(0, 0, 0, 0.95)");

            ctx.fillStyle = bladeGrad;
            ctx.beginPath();
            ctx.moveTo(-rootW, rootY);
            ctx.bezierCurveTo(-midW, size * 0.28, -midW - 1.5, size * 0.65, -tipW + 1, tipY - 4);
            ctx.quadraticCurveTo(0.8, tipY + 1.5, tipW + sweep, tipY - 10);
            ctx.bezierCurveTo(midW + sweep - 2, size * 0.72, midW - 1, size * 0.34, rootW + trailingInset, rootY + 6);
            ctx.quadraticCurveTo(rootW + 1.2, rootY + 2, -rootW, rootY);
            ctx.closePath();
            ctx.fill();

            const spanGrad = ctx.createLinearGradient(0, rootY, 0, tipY);
            spanGrad.addColorStop(0, "rgba(255,255,255,0.34)");
            spanGrad.addColorStop(0.35, "rgba(255,255,255,0.14)");
            spanGrad.addColorStop(1, "rgba(255,255,255,0)");
            ctx.strokeStyle = spanGrad;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(-rootW + 0.2, rootY + 1);
            ctx.bezierCurveTo(-midW + 1.1, size * 0.27, -midW + 0.6, size * 0.62, -tipW + 0.5, tipY - 6);
            ctx.stroke();

            ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
            ctx.lineWidth = 0.65;
            ctx.beginPath();
            ctx.moveTo(rootW + 2.4, rootY + 7);
            ctx.bezierCurveTo(midW + 2.5, size * 0.32, midW + sweep - 1, size * 0.68, tipW + sweep - 0.5, tipY - 11);
            ctx.stroke();

            if (rpm < 55) {
                ctx.fillStyle = theme.isHot ? "rgba(255, 220, 170, 0.08)" : "rgba(255, 255, 255, 0.09)";
                ctx.beginPath();
                ctx.ellipse(2.5, size * 0.58, 1.2, size * 0.16, -0.15, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = 0.5 + blurStrength * 0.35;
        const hubRing = ctx.createRadialGradient(0, 0, 11, 0, 0, 28);
        hubRing.addColorStop(0, "rgba(0,0,0,0)");
        hubRing.addColorStop(0.55, theme.isHot ? "rgba(255, 160, 60, 0.18)" : "rgba(130, 190, 225, 0.14)");
        hubRing.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = hubRing;
        ctx.beginPath();
        ctx.arc(0, 0, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const coneGrad = ctx.createRadialGradient(-7, -9, 0, 0, 0, 23);
        coneGrad.addColorStop(0, "#d4d7db");
        coneGrad.addColorStop(0.22, "#878d94");
        coneGrad.addColorStop(0.58, "#23272c");
        coneGrad.addColorStop(1, "#020202");
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 21, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(-2, -2, 10, Math.PI * 1.1, Math.PI * 1.85);
        ctx.stroke();

        ctx.restore();
    }

    drawBladeMotionDisc(ctx, size, rpm, theme) {
        const glowAlpha = Math.min(0.28, rpm / 250);
        const blurGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, size + 8);
        blurGrad.addColorStop(0, "rgba(0,0,0,0)");
        blurGrad.addColorStop(0.58, theme.isHot ? `rgba(255, 140, 30, ${glowAlpha * 0.18})` : `rgba(170, 205, 225, ${glowAlpha * 0.12})`);
        blurGrad.addColorStop(0.88, theme.isHot ? `rgba(255, 190, 90, ${glowAlpha * 0.6})` : `rgba(210, 245, 255, ${glowAlpha * 0.42})`);
        blurGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = blurGrad;
        ctx.beginPath();
        ctx.arc(0, 0, size + 8, 0, Math.PI * 2);
        ctx.fill();

        const streaks = 6;
        ctx.save();
        ctx.rotate((performance.now() / 1000) * rpm * 0.05);
        for (let i = 0; i < streaks; i++) {
            ctx.save();
            ctx.rotate((Math.PI * 2 / streaks) * i);
            const streakGrad = ctx.createLinearGradient(0, 10, 0, size + 3);
            streakGrad.addColorStop(0, "rgba(0,0,0,0)");
            streakGrad.addColorStop(0.25, theme.isHot ? "rgba(255, 180, 80, 0.02)" : "rgba(220, 245, 255, 0.02)");
            streakGrad.addColorStop(0.72, theme.isHot ? "rgba(255, 170, 70, 0.12)" : "rgba(215, 240, 255, 0.1)");
            streakGrad.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = streakGrad;
            ctx.beginPath();
            ctx.moveTo(-7, 12);
            ctx.quadraticCurveTo(-1, size * 0.45, -3, size + 2);
            ctx.lineTo(5, size + 2);
            ctx.quadraticCurveTo(3, size * 0.42, 7, 12);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        ctx.restore();
    }

    updateInternalFlow(ctx, x, y, engine) {
        if (engine.rpm > 5 && Math.random() > 0.35) {
            this.internalFlow.push({
                x: x - 280,
                y: y + (Math.random() - 0.5) * 160,
                vx: 2 + (engine.rpm / 10),
                stage: 'intake',
                life: 1.0
            });
        }
        ctx.save();
        for (let i = this.internalFlow.length - 1; i >= 0; i--) {
            const p = this.internalFlow[i];
            if (p.x < x - 50) {
                p.stage = 'compress';
                p.vx = 4 + (engine.rpm / 12);
                p.y = (p.y - y) * 0.99 + y;
            } else if (p.x < x + 80) {
                p.stage = 'combust';
                p.vx = 11 + (engine.rpm / 5);
                p.y += (Math.random() - 0.5) * 7;
            } else {
                p.stage = 'exhaust';
                p.vx = 16 + (engine.rpm / 3.5);
            }
            p.x += p.vx;
            p.life -= 0.007;
            const color = p.stage === 'compress'
                ? `rgba(0, 212, 255, ${p.life * 0.5})`
                : p.stage === 'combust'
                    ? `rgba(255, 200, 0, ${p.life * 0.8})`
                    : `rgba(255, 70, 0, ${p.life * 0.6})`;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 1.3, 0, Math.PI * 2);
            ctx.fill();
            if (p.life <= 0 || p.x > x + 380) this.internalFlow.splice(i, 1);
        }
        ctx.restore();
    }

    drawEngineHousing(ctx, x, y, engine) {
        ctx.save();
        const metalGrad = ctx.createLinearGradient(0, y - 100, 0, y + 100);
        metalGrad.addColorStop(0, "#1a1a1a");
        metalGrad.addColorStop(0.5, "#4a4a4a");
        metalGrad.addColorStop(1, "#1a1a1a");
        ctx.fillStyle = metalGrad;
        ctx.globalAlpha = 0.8;
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 310, y - 95);
        ctx.quadraticCurveTo(x - 280, y - 92, x - 260, y - 92);
        ctx.lineTo(x - 50, y - 88);
        ctx.bezierCurveTo(x + 20, y - 105, x + 80, y - 105, x + 115, y - 88);
        ctx.lineTo(x + 280, y - 65);
        ctx.lineTo(x + 280, y + 65);
        ctx.lineTo(x + 115, y + 88);
        ctx.bezierCurveTo(x + 80, y + 105, x + 20, y + 105, x - 50, y + 88);
        ctx.lineTo(x - 260, y + 92);
        ctx.quadraticCurveTo(x - 280, y + 92, x - 310, y + 95);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    drawShockDiamonds(ctx, x, y, thrust) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const intensity = Math.min(1.0, (thrust - 25000) / 45000);
        const count = Math.floor(4 + intensity * 4);
        const spacing = 42 + intensity * 22;
        for (let i = 0; i < count; i++) {
            const posX = x + (i * spacing);
            const scale = (1 - (i / count)) * intensity;
            const flicker = 0.92 + Math.random() * 0.15;
            ctx.save();
            ctx.translate(posX, y);
            const dw = 35 * scale * flicker;
            const dh = 18 * scale * flicker;
            const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, dw);
            grad.addColorStop(0, `rgba(200, 245, 255, ${0.9 * scale})`);
            grad.addColorStop(1, `rgba(0, 80, 255, 0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(-dw, 0);
            ctx.lineTo(0, -dh);
            ctx.lineTo(dw, 0);
            ctx.lineTo(0, dh);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        ctx.restore();
    }

    updateIntakeParticles(ctx, x, y, rpm) {
        if (rpm > 5 && Math.random() > 0.45) {
            this.intakeParticles.push({
                x: x - 100,
                y: y + (Math.random() - 0.5) * 220,
                speed: 4 + rpm / 11,
                life: 1
            });
        }
        ctx.save();
        for (let i = this.intakeParticles.length - 1; i >= 0; i--) {
            const p = this.intakeParticles[i];
            p.x += p.speed;
            p.life -= 0.016;
            ctx.strokeStyle = `rgba(160, 235, 255, ${p.life * 0.35})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + 28, p.y);
            ctx.stroke();
            if (p.life <= 0 || p.x > x + 70) this.intakeParticles.splice(i, 1);
        }
        ctx.restore();
    }

    createExhaustParticles(x, y, thrust, temp) {
        const intensity = Math.min(6, Math.floor(thrust / 3200) + 1);
        for (let i = 0; i < intensity; i++) {
            this.exhaustParticles.push({
                x,
                y: y + (Math.random() - 0.5) * 60,
                vx: 13 + (thrust / 4800) + Math.random() * 7,
                vy: (Math.random() - 0.5) * 4.5,
                life: 1,
                size: 2 + Math.random() * 14,
                hue: Math.max(5, 42 - temp / 115)
            });
        }
    }

    updateExhaustParticles(ctx, startX) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let i = this.exhaustParticles.length - 1; i >= 0; i--) {
            const p = this.exhaustParticles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life -= 0.022;
            p.size *= 1.026;
            ctx.fillStyle = `hsla(${p.hue}, 100%, 50%, ${p.life * 0.85})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            if (p.life <= 0 || p.x > startX + 900) this.exhaustParticles.splice(i, 1);
        }
        ctx.restore();
    }
}
