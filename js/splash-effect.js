/**
 * Mouse-Following Splash Effect
 * Creates a soft gradient blob that follows the cursor
 * Similar to the Google Auth page effect
 */

class SplashEffect {
    constructor() {
        this.splash = document.getElementById('splash-effect');
        this.mouseX = window.innerWidth / 2;
        this.mouseY = window.innerHeight / 2;
        this.currentX = this.mouseX;
        this.currentY = this.mouseY;
        this.ease = 0.08; // Smoothing factor for natural movement

        this.init();
    }

    init() {
        // Only enable on desktop for performance
        if (window.innerWidth > 768) {
            this.bindEvents();
            this.animate();
        } else {
            this.splash.style.opacity = '0';
        }
    }

    bindEvents() {
        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });

        // Hide splash when mouse leaves window
        document.addEventListener('mouseleave', () => {
            this.splash.style.opacity = '0';
        });

        document.addEventListener('mouseenter', () => {
            this.splash.style.opacity = '0.8';
        });

        // Handle resize
        window.addEventListener('resize', () => {
            if (window.innerWidth <= 768) {
                this.splash.style.opacity = '0';
            } else {
                this.splash.style.opacity = '0.8';
            }
        });
    }

    animate() {
        // Smooth lerp towards mouse position
        this.currentX += (this.mouseX - this.currentX) * this.ease;
        this.currentY += (this.mouseY - this.currentY) * this.ease;

        // Apply position
        this.splash.style.left = `${this.currentX}px`;
        this.splash.style.top = `${this.currentY}px`;

        requestAnimationFrame(() => this.animate());
    }
}

// Initialize splash effect
document.addEventListener('DOMContentLoaded', () => {
    new SplashEffect();
});
