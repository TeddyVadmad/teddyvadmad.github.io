/**
 * Custom Color Wheel
 * Interactive hover-based color picker
 */

(function () {
    'use strict';

    const canvas = document.getElementById('color-wheel');
    const popup = document.querySelector('.color-wheel-popup');
    const preview = document.querySelector('.color-preview');
    const pickerBtn = document.querySelector('.color-picker-btn');

    if (!canvas || !popup) return;

    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 5;

    // Draw the color wheel
    function drawColorWheel() {
        const imageData = ctx.createImageData(canvas.width, canvas.height);
        const data = imageData.data;

        for (let y = 0; y < canvas.height; y++) {
            for (let x = 0; x < canvas.width; x++) {
                const dx = x - centerX;
                const dy = y - centerY;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance <= radius) {
                    // Calculate hue from angle
                    const angle = Math.atan2(dy, dx);
                    const hue = ((angle + Math.PI) / (2 * Math.PI)) * 360;

                    // Calculate saturation from distance
                    const saturation = distance / radius;

                    // Convert HSL to RGB (lightness fixed at 50%)
                    const rgb = hslToRgb(hue / 360, saturation, 0.5);

                    const i = (y * canvas.width + x) * 4;
                    data[i] = rgb.r;
                    data[i + 1] = rgb.g;
                    data[i + 2] = rgb.b;
                    data[i + 3] = 255;
                } else if (distance <= radius + 3) {
                    // Anti-aliased edge
                    const alpha = Math.max(0, 1 - (distance - radius) / 3);
                    const angle = Math.atan2(dy, dx);
                    const hue = ((angle + Math.PI) / (2 * Math.PI)) * 360;
                    const rgb = hslToRgb(hue / 360, 1, 0.5);

                    const i = (y * canvas.width + x) * 4;
                    data[i] = rgb.r;
                    data[i + 1] = rgb.g;
                    data[i + 2] = rgb.b;
                    data[i + 3] = Math.round(alpha * 255);
                }
            }
        }

        ctx.putImageData(imageData, 0, 0);
    }

    // HSL to RGB conversion
    function hslToRgb(h, s, l) {
        let r, g, b;

        if (s === 0) {
            r = g = b = l;
        } else {
            const hue2rgb = (p, q, t) => {
                if (t < 0) t += 1;
                if (t > 1) t -= 1;
                if (t < 1 / 6) return p + (q - p) * 6 * t;
                if (t < 1 / 2) return q;
                if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
                return p;
            };

            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1 / 3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1 / 3);
        }

        return {
            r: Math.round(r * 255),
            g: Math.round(g * 255),
            b: Math.round(b * 255)
        };
    }

    // RGB to Hex
    function rgbToHex(r, g, b) {
        return '#' + [r, g, b].map(x => {
            const hex = x.toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        }).join('');
    }

    // Get color at position
    function getColorAtPosition(x, y) {
        const pixel = ctx.getImageData(x, y, 1, 1).data;
        if (pixel[3] > 0) {
            return rgbToHex(pixel[0], pixel[1], pixel[2]);
        }
        return null;
    }

    // Show color preview on hover
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = Math.round((e.clientX - rect.left) * (canvas.width / rect.width));
        const y = Math.round((e.clientY - rect.top) * (canvas.height / rect.height));

        const color = getColorAtPosition(x, y);
        if (color) {
            preview.style.background = color;
            preview.style.opacity = '1';
            canvas.style.cursor = 'crosshair';
        } else {
            preview.style.opacity = '0';
            canvas.style.cursor = 'default';
        }
    });

    canvas.addEventListener('mouseleave', () => {
        preview.style.opacity = '0';
    });

    // Select color on click
    canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = Math.round((e.clientX - rect.left) * (canvas.width / rect.width));
        const y = Math.round((e.clientY - rect.top) * (canvas.height / rect.height));

        const color = getColorAtPosition(x, y);
        if (color) {
            applyCustomColor(color);
        }
    });

    // Apply the selected color
    function applyCustomColor(color) {
        // Store in localStorage
        localStorage.setItem('portfolio-custom-color', color);
        localStorage.setItem('portfolio-theme', 'custom');

        // Convert hex to HSL for variations
        const r = parseInt(color.slice(1, 3), 16) / 255;
        const g = parseInt(color.slice(3, 5), 16) / 255;
        const b = parseInt(color.slice(5, 7), 16) / 255;

        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
                case g: h = ((b - r) / d + 2) / 6; break;
                case b: h = ((r - g) / d + 4) / 6; break;
            }
        }

        h = Math.round(h * 360);
        s = Math.round(s * 100);
        l = Math.round(l * 100);

        const lighterColor = `hsl(${h}, ${s}%, ${Math.min(l + 15, 90)}%)`;
        const glowColor = `hsla(${h}, ${s}%, ${l}%, 0.3)`;

        document.documentElement.style.setProperty('--accent', color);
        document.documentElement.style.setProperty('--gradient-start', color);
        document.documentElement.style.setProperty('--gradient-end', lighterColor);
        document.documentElement.style.setProperty('--accent-glow', glowColor);

        // Update button state
        if (pickerBtn) {
            pickerBtn.classList.add('active');
            pickerBtn.style.background = color;

            // Remove active from other theme buttons
            document.querySelectorAll('.theme-btn:not(.color-picker-btn)').forEach(btn => {
                btn.classList.remove('active');
            });
        }
    }

    // Initialize
    drawColorWheel();

    // Apply stored custom color on load
    const storedColor = localStorage.getItem('portfolio-custom-color');
    const storedTheme = localStorage.getItem('portfolio-theme');
    if (storedColor && storedTheme === 'custom') {
        applyCustomColor(storedColor);
    }
})();
