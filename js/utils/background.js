let scene, camera, renderer, particles;
const particleCount = 800;
let animationFrameId;
let isDarkMode = false;

// Book-themed particle shapes
const particleShapes = ['📚', '📖', '📕', '📗', '📘', '📙', '✏️', '📝', '🔖', '⭐'];

// Initialize Three.js scene
function initThreeJS() {
    // Scene setup
    scene = new THREE.Scene();
    
    // Camera setup with dynamic FOV based on screen size
    const fov = window.innerWidth < 768 ? 75 : 60;
    camera = new THREE.PerspectiveCamera(fov, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 20;

    // Renderer setup
    renderer = new THREE.WebGLRenderer({
        canvas: document.getElementById('bg-canvas'),
        antialias: true,
        alpha: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // Create particles
    createParticles();

    // Start animation
    animate();

    // Handle window resize
    window.addEventListener('resize', onWindowResize);

    // Handle theme changes
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.target.classList.contains('dark')) {
                isDarkMode = true;
                updateParticleColors();
            } else {
                isDarkMode = false;
                updateParticleColors();
            }
        });
    });

    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class']
    });

    // Initial theme check
    isDarkMode = document.documentElement.classList.contains('dark');
    updateParticleColors();
}

// Create particles with dynamic colors
function createParticles() {
    // Remove existing particles if any
    if (particles) {
        scene.remove(particles);
    }

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
        // Position
        positions[i * 3] = (Math.random() - 0.5) * 50;      // x
        positions[i * 3 + 1] = (Math.random() - 0.5) * 50;  // y
        positions[i * 3 + 2] = (Math.random() - 0.5) * 50;  // z

        // Color
        const color = getParticleColor();
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;

        // Size - varying sizes for visual interest
        sizes[i] = Math.random() * 0.5 + 0.5;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.PointsMaterial({
        size: 0.3,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
        depthWrite: false
    });

    particles = new THREE.Points(geometry, material);
    scene.add(particles);
}

// Get particle color based on theme
function getParticleColor() {
    if (isDarkMode) {
        // Dark theme colors: deep blues and purples with a magical glow
        const colors = [
            { r: 0.2, g: 0.3, b: 0.8 },    // Royal blue
            { r: 0.3, g: 0.2, b: 0.7 },    // Deep purple
            { r: 0.15, g: 0.2, b: 0.6 },   // Midnight blue
            { r: 0.4, g: 0.2, b: 0.5 },    // Mystic purple
            { r: 0.1, g: 0.3, b: 0.5 }     // Deep ocean blue
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    } else {
        // Light theme colors: warm, book-like tones
        const colors = [
            { r: 1.0, g: 0.95, b: 0.8 },   // Parchment
            { r: 0.95, g: 0.85, b: 0.6 },  // Aged paper
            { r: 0.9, g: 0.7, b: 0.4 },    // Golden leather
            { r: 0.85, g: 0.8, b: 0.7 },   // Vintage paper
            { r: 1.0, g: 0.9, b: 0.7 }     // Warm light
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }
}

// Update particle colors on theme change
function updateParticleColors() {
    if (!particles) return;
    
    const colors = particles.geometry.attributes.color.array;
    
    for (let i = 0; i < particleCount; i++) {
        const color = getParticleColor();
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;
    }
    
    particles.geometry.attributes.color.needsUpdate = true;
}

// Handle window resize
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Animation loop
function animate() {
    animationFrameId = requestAnimationFrame(animate);

    if (particles) {
        // Gentle floating motion
        particles.rotation.x += 0.0001;
        particles.rotation.y += 0.0002;

        // Book-like wave motion
        const positions = particles.geometry.attributes.position.array;
        const time = Date.now() * 0.0001;

        for (let i = 0; i < particleCount; i++) {
            const ix = i * 3;
            const iy = i * 3 + 1;
            const iz = i * 3 + 2;

            // Page-turning wave effect
            positions[iy] += Math.sin(time + positions[ix] * 0.5) * 0.01;
            positions[iz] += Math.cos(time + positions[ix] * 0.5) * 0.01;
        }

        particles.geometry.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
}

// Clean up
function dispose() {
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
    }
    
    if (particles) {
        scene.remove(particles);
        particles.geometry.dispose();
        particles.material.dispose();
    }
    
    if (renderer) {
        renderer.dispose();
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initThreeJS); 