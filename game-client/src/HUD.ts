/**
 * HUD - Heads-Up Display controller
 * Updates on-screen UI elements
 */

export class HUD {
    private positionElement: HTMLElement | null;
    private lapElement: HTMLElement | null;
    private speedElement: HTMLElement | null;

    private currentLap = 1;
    private totalLaps = 3;
    private currentPosition = 1;

    constructor() {
        this.positionElement = document.getElementById('position');
        this.lapElement = document.getElementById('lap');
        this.speedElement = document.getElementById('speed');

        this.updateLap();
        this.updatePosition();
    }

    public updateSpeed(speed: number): void {
        if (this.speedElement) {
            const kmh = Math.round(speed * 10);
            this.speedElement.textContent = `${kmh} km/h`;
        }
    }

    public updatePosition(position: number = 1): void {
        this.currentPosition = position;
        if (this.positionElement) {
            const suffix = this.getOrdinalSuffix(position);
            this.positionElement.textContent = `${position}${suffix}`;
        }
    }

    public updateLap(lap: number = 1, total: number = 3): void {
        this.currentLap = lap;
        this.totalLaps = total;
        if (this.lapElement) {
            this.lapElement.textContent = `Lap ${lap}/${total}`;
        }
    }

    public incrementLap(): void {
        if (this.currentLap < this.totalLaps) {
            this.updateLap(this.currentLap + 1, this.totalLaps);
        }
    }

    private getOrdinalSuffix(n: number): string {
        const s = ['th', 'st', 'nd', 'rd'];
        const v = n % 100;
        return s[(v - 20) % 10] || s[v] || s[0];
    }

    public showMessage(message: string, duration: number = 3000): void {
        // Create temporary message overlay
        const messageDiv = document.createElement('div');
        messageDiv.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 20px 40px;
      border-radius: 10px;
      font-size: 2rem;
      font-weight: bold;
      z-index: 1000;
      animation: fadeInOut ${duration}ms ease-in-out;
    `;
        messageDiv.textContent = message;
        document.getElementById('hud')?.appendChild(messageDiv);

        setTimeout(() => {
            messageDiv.remove();
        }, duration);
    }
}
