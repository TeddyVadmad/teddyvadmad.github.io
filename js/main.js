/**
 * Main JavaScript
 * Theme switcher, navigation, animations, and interactions
 */

// =============================================
// THEME SWITCHER
// =============================================

class ThemeSwitcher {
    constructor() {
        this.themeButtons = document.querySelectorAll('.theme-btn:not(.color-picker-btn)');
        this.colorPickerBtn = document.querySelector('.color-picker-btn');
        this.colorPickerInput = document.getElementById('custom-color-picker');
        this.currentTheme = this.getStoredTheme() || 'system';
        this.customColor = this.getStoredCustomColor() || '#6366f1';

        this.init();
    }

    init() {
        // Apply initial theme
        this.applyTheme(this.currentTheme);

        // Bind click events for preset themes
        this.themeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const theme = btn.dataset.theme;
                // Switch light/dark but keep custom accent color if one was chosen
                const savedColor = this.getStoredCustomColor();
                this.setTheme(theme);
                if (savedColor) {
                    this.applyCustomColor(savedColor);
                }
            });
        });

        // Color picker button opens the color input
        if (this.colorPickerBtn && this.colorPickerInput) {
            this.colorPickerBtn.addEventListener('click', () => {
                this.colorPickerInput.click();
            });

            // Apply custom color on change
            this.colorPickerInput.addEventListener('input', (e) => {
                this.setCustomColor(e.target.value);
            });

            // Set initial color picker value
            this.colorPickerInput.value = this.customColor;

            // If custom color was stored, apply it
            if (this.getStoredCustomColor()) {
                this.applyCustomColor(this.customColor);
            }
        }

        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
            if (this.currentTheme === 'system') {
                this.applyTheme('system');
            }
        });
    }

    getStoredTheme() {
        return localStorage.getItem('portfolio-theme');
    }

    getStoredCustomColor() {
        return localStorage.getItem('portfolio-custom-color');
    }

    setTheme(theme) {
        this.currentTheme = theme;
        localStorage.setItem('portfolio-theme', theme);
        this.applyTheme(theme);
    }

    setCustomColor(color) {
        this.customColor = color;
        localStorage.setItem('portfolio-custom-color', color);
        localStorage.setItem('portfolio-theme', 'custom');
        this.currentTheme = 'custom';
        this.applyCustomColor(color);
        this.updateButtonStates('custom');
    }

    clearCustomColor() {
        document.documentElement.style.removeProperty('--accent');
        document.documentElement.style.removeProperty('--gradient-start');
        document.documentElement.style.removeProperty('--gradient-end');
        document.documentElement.style.removeProperty('--accent-glow');
    }

    applyCustomColor(color) {
        // Convert hex to HSL for variations
        const hsl = this.hexToHSL(color);
        const lighterColor = `hsl(${hsl.h}, ${hsl.s}%, ${Math.min(hsl.l + 15, 90)}%)`;
        const glowColor = `hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, 0.3)`;

        document.documentElement.style.setProperty('--accent', color);
        document.documentElement.style.setProperty('--gradient-start', color);
        document.documentElement.style.setProperty('--gradient-end', lighterColor);
        document.documentElement.style.setProperty('--accent-glow', glowColor);

        // Mark color picker button as active
        if (this.colorPickerBtn) {
            this.colorPickerBtn.style.background = color;
        }
    }

    hexToHSL(hex) {
        let r = parseInt(hex.slice(1, 3), 16) / 255;
        let g = parseInt(hex.slice(3, 5), 16) / 255;
        let b = parseInt(hex.slice(5, 7), 16) / 255;

        let max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            let d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
                case g: h = ((b - r) / d + 2) / 6; break;
                case b: h = ((r - g) / d + 4) / 6; break;
            }
        }

        return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
    }

    applyTheme(theme) {
        let appliedTheme = theme;

        // Handle system theme
        if (theme === 'system') {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            appliedTheme = prefersDark ? 'dark' : 'light';
        }

        // Apply to document
        if (appliedTheme === 'light') {
            document.documentElement.removeAttribute('data-theme');
        } else if (appliedTheme !== 'custom') {
            document.documentElement.setAttribute('data-theme', appliedTheme);
        }

        this.updateButtonStates(theme);
    }

    updateButtonStates(theme) {
        // Update preset button states
        this.themeButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === theme);
        });

        // Update color picker button state
        if (this.colorPickerBtn) {
            this.colorPickerBtn.classList.toggle('active', theme === 'custom');
            if (theme !== 'custom') {
                this.colorPickerBtn.style.background = '';
            }
        }
    }
}

// =============================================
// MOBILE NAVIGATION
// =============================================

class MobileNav {
    constructor() {
        this.toggle = document.getElementById('nav-toggle');
        this.menu = document.getElementById('nav-menu');
        this.links = document.querySelectorAll('.nav-link');

        this.init();
    }

    init() {
        if (this.toggle) {
            this.toggle.addEventListener('click', () => this.toggleMenu());
        }

        // Close menu when a link is clicked
        this.links.forEach(link => {
            link.addEventListener('click', () => this.closeMenu());
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.toggle.contains(e.target) && !this.menu.contains(e.target)) {
                this.closeMenu();
            }
        });
    }

    toggleMenu() {
        this.menu.classList.toggle('active');
        this.toggle.classList.toggle('active');
    }

    closeMenu() {
        this.menu.classList.remove('active');
        this.toggle.classList.remove('active');
    }
}

// =============================================
// SCROLL ANIMATIONS
// =============================================

class ScrollAnimations {
    constructor() {
        this.sections = document.querySelectorAll('.section');
        this.navLinks = document.querySelectorAll('.nav-link');
        this.skillBars = document.querySelectorAll('.skill-progress');

        this.init();
    }

    init() {
        // Intersection Observer for section reveals
        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');

                        // Animate skill bars when skills section is visible
                        if (entry.target.id === 'skills') {
                            this.animateSkillBars();
                        }
                    }
                });
            },
            { threshold: 0.1, rootMargin: '-50px' }
        );

        // Add reveal class and observe
        this.sections.forEach(section => {
            section.classList.add('reveal');
            revealObserver.observe(section);
        });

        // Scroll spy for navigation
        const scrollSpyObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const id = entry.target.id;
                        this.updateActiveNav(id);
                    }
                });
            },
            { threshold: 0.3, rootMargin: '-100px 0px -50% 0px' }
        );

        this.sections.forEach(section => {
            scrollSpyObserver.observe(section);
        });
    }

    updateActiveNav(activeId) {
        this.navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === `#${activeId}`) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }

    animateSkillBars() {
        this.skillBars.forEach(bar => {
            const progress = bar.dataset.progress;
            bar.style.width = `${progress}%`;
        });
    }
}

// =============================================
// TYPING EFFECT
// =============================================

class TypingEffect {
    constructor() {
        this.element = document.querySelector('.typing-text');
        this.titles = [
            'QA & Deployment Engineer',
            'Software Developer',
            'B.Sc. Computer Science',
            'Problem Solver'
        ];
        this.currentIndex = 0;
        this.currentText = '';
        this.isDeleting = false;
        this.typeSpeed = 100;
        this.deleteSpeed = 50;
        this.pauseDuration = 2000;

        this.init();
    }

    init() {
        if (this.element) {
            this.type();
        }
    }

    type() {
        const fullText = this.titles[this.currentIndex];

        if (this.isDeleting) {
            this.currentText = fullText.substring(0, this.currentText.length - 1);
        } else {
            this.currentText = fullText.substring(0, this.currentText.length + 1);
        }

        this.element.textContent = this.currentText;

        let delay = this.isDeleting ? this.deleteSpeed : this.typeSpeed;

        if (!this.isDeleting && this.currentText === fullText) {
            delay = this.pauseDuration;
            this.isDeleting = true;
        } else if (this.isDeleting && this.currentText === '') {
            this.isDeleting = false;
            this.currentIndex = (this.currentIndex + 1) % this.titles.length;
            delay = 500;
        }

        setTimeout(() => this.type(), delay);
    }
}

// =============================================
// SMOOTH SCROLL FOR ANCHOR LINKS
// =============================================

class SmoothScroll {
    constructor() {
        this.init();
    }

    init() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = anchor.getAttribute('href');
                const target = document.querySelector(targetId);

                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }
}

// =============================================
// NAVBAR SCROLL EFFECT
// =============================================

class NavbarScroll {
    constructor() {
        this.navbar = document.querySelector('.navbar');
        this.lastScroll = 0;

        this.init();
    }

    init() {
        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;

            // Add shadow when scrolled
            if (currentScroll > 50) {
                this.navbar.style.boxShadow = 'var(--shadow-lg)';
            } else {
                this.navbar.style.boxShadow = 'none';
            }

            this.lastScroll = currentScroll;
        });
    }
}

// =============================================
// INITIALIZE COMPONENTS
// =============================================

document.addEventListener('DOMContentLoaded', () => {
    // Phase 1: Critical UI Components (Immediate)
    // These affect layout or initial interaction
    new ThemeSwitcher();
    new MobileNav();
    new NavbarScroll();

    // Add loaded class for initial animations
    document.body.classList.add('loaded');

    // Phase 2: Non-Critical / Interactive Components (Delayed)
    // Delay to allow main thread to handle painting first
    setTimeout(() => {
        // RequestIdleCallback would be better but setTimeout is safer cross-browser
        if ('requestIdleCallback' in window) {
            requestIdleCallback(() => {
                initDelayedComponents();
            });
        } else {
            setTimeout(() => {
                initDelayedComponents();
            }, 100);
        }
    }, 50);
});

// Deprecated helper (kept for safety)
function initDelayedComponents() {
    if (window.initPageComponents) {
        window.initPageComponents();
    }
}

// Page-specific initialization (runs on every navigation)
window.initPageComponents = function () {
    // Phase 2: Content-dependent components
    setTimeout(() => {
        if ('requestIdleCallback' in window) {
            requestIdleCallback(() => {
                try { new ScrollAnimations(); } catch (e) { }
                try { new TypingEffect(); } catch (e) { }
                try { new SmoothScroll(); } catch (e) { }
            });
        } else {
            setTimeout(() => {
                try { new ScrollAnimations(); } catch (e) { }
                try { new TypingEffect(); } catch (e) { }
                try { new SmoothScroll(); } catch (e) { }
            }, 100);
        }
    }, 50);
};
