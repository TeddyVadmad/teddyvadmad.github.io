/**
 * Three.js Animated Background
 * Floating geometric particles that react to mouse movement
 */

class ThreeBackground {
    constructor() {
        this.canvas = document.getElementById('three-canvas');
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.particles = [];
        this.mouseX = 0;
        this.mouseY = 0;
        this.clock = new THREE.Clock();

        this.init();
    }

    init() {
        // Scene setup
        this.scene = new THREE.Scene();

        // Camera setup
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = 50;

        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Create particles
        this.createParticles();

        // Bind events
        this.bindEvents();

        // Start animation
        this.animate();
    }

    getThemeColors() {
        // Check for custom color first
        const customColor = localStorage.getItem('portfolio-custom-color');
        const currentTheme = localStorage.getItem('portfolio-theme');

        if (customColor && currentTheme === 'custom') {
            // Convert hex to integer
            const hex = parseInt(customColor.replace('#', ''), 16);
            // Create lighter/darker variations
            const r = (hex >> 16) & 255;
            const g = (hex >> 8) & 255;
            const b = hex & 255;

            // Lighter variation
            const lighter = ((Math.min(r + 40, 255) << 16) | (Math.min(g + 40, 255) << 8) | Math.min(b + 40, 255));
            // Even lighter
            const lightest = ((Math.min(r + 80, 255) << 16) | (Math.min(g + 80, 255) << 8) | Math.min(b + 80, 255));

            return {
                primary: hex,
                secondary: lighter,
                tertiary: lightest
            };
        }

        const theme = document.documentElement.getAttribute('data-theme') || 'light';

        const colors = {
            light: {
                primary: 0x6366F1,
                secondary: 0x8B5CF6,
                tertiary: 0xA78BFA
            },
            dark: {
                primary: 0x818CF8,
                secondary: 0xA78BFA,
                tertiary: 0xC4B5FD
            },
            blue: {
                primary: 0x38BDF8,
                secondary: 0x0EA5E9,
                tertiary: 0x7DD3FC
            }
        };

        return colors[theme] || colors.light;
    }

    createParticles() {
        const colors = this.getThemeColors();
        const colorValues = [colors.primary, colors.secondary, colors.tertiary];

        // Create different geometric shapes
        const geometries = [
            new THREE.IcosahedronGeometry(1, 0),
            new THREE.OctahedronGeometry(1, 0),
            new THREE.TetrahedronGeometry(1, 0),
            new THREE.BoxGeometry(1, 1, 1),
            new THREE.SphereGeometry(0.5, 8, 8)
        ];

        // Reduce particles on mobile for performance
        const particleCount = window.innerWidth <= 768 ? 25 : 50;

        for (let i = 0; i < particleCount; i++) {
            const geometry = geometries[Math.floor(Math.random() * geometries.length)];
            const material = new THREE.MeshBasicMaterial({
                color: colorValues[Math.floor(Math.random() * colorValues.length)],
                transparent: true,
                opacity: 0.6,
                wireframe: Math.random() > 0.5
            });

            const mesh = new THREE.Mesh(geometry, material);

            // Random position
            mesh.position.x = (Math.random() - 0.5) * 100;
            mesh.position.y = (Math.random() - 0.5) * 100;
            mesh.position.z = (Math.random() - 0.5) * 50;

            // Random scale
            const scale = Math.random() * 2 + 0.5;
            mesh.scale.set(scale, scale, scale);

            // Random rotation
            mesh.rotation.x = Math.random() * Math.PI;
            mesh.rotation.y = Math.random() * Math.PI;

            // Store velocity for animation
            mesh.userData = {
                velocity: {
                    x: (Math.random() - 0.5) * 0.02,
                    y: (Math.random() - 0.5) * 0.02,
                    z: (Math.random() - 0.5) * 0.01
                },
                rotationSpeed: {
                    x: (Math.random() - 0.5) * 0.01,
                    y: (Math.random() - 0.5) * 0.01
                },
                originalPosition: {
                    x: mesh.position.x,
                    y: mesh.position.y,
                    z: mesh.position.z
                }
            };

            this.particles.push(mesh);
            this.scene.add(mesh);
        }
    }

    updateParticleColors() {
        const colors = this.getThemeColors();
        const colorValues = [colors.primary, colors.secondary, colors.tertiary];

        this.particles.forEach(particle => {
            particle.material.color.setHex(
                colorValues[Math.floor(Math.random() * colorValues.length)]
            );
        });
    }

    bindEvents() {
        // Mouse movement for parallax effect
        document.addEventListener('mousemove', (e) => {
            this.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
        });

        // Handle resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Listen for theme changes
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.attributeName === 'data-theme' || mutation.attributeName === 'style') {
                    this.updateParticleColors();
                }
            });
        });

        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme', 'style']
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const elapsed = this.clock.getElapsedTime();

        // Animate each particle
        this.particles.forEach((particle, index) => {
            // Gentle floating motion
            particle.position.x += particle.userData.velocity.x;
            particle.position.y += particle.userData.velocity.y;
            particle.position.z += particle.userData.velocity.z;

            // Add wave motion
            particle.position.y += Math.sin(elapsed + index) * 0.01;

            // Rotation
            particle.rotation.x += particle.userData.rotationSpeed.x;
            particle.rotation.y += particle.userData.rotationSpeed.y;

            // Mouse influence - gentle push
            const mouseInfluence = 0.1;
            particle.position.x += this.mouseX * mouseInfluence * 0.1;
            particle.position.y += this.mouseY * mouseInfluence * 0.1;

            // Boundary check - wrap around
            const boundary = 60;
            if (particle.position.x > boundary) particle.position.x = -boundary;
            if (particle.position.x < -boundary) particle.position.x = boundary;
            if (particle.position.y > boundary) particle.position.y = -boundary;
            if (particle.position.y < -boundary) particle.position.y = boundary;

            // Pulse opacity
            particle.material.opacity = 0.4 + Math.sin(elapsed * 0.5 + index) * 0.2;
        });

        // Subtle camera movement following mouse
        this.camera.position.x += (this.mouseX * 5 - this.camera.position.x) * 0.02;
        this.camera.position.y += (this.mouseY * 5 - this.camera.position.y) * 0.02;
        this.camera.lookAt(this.scene.position);

        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize Three.js background
// Wait for window load to ensure all resources are ready
window.addEventListener('load', () => {
    // Small delay to allow main thread to settle
    setTimeout(() => {
        if (typeof THREE !== 'undefined') {
            window.threeBackground = new ThreeBackground();
        } else {
            console.error('Three.js not loaded');
        }
    }, 100);
});
