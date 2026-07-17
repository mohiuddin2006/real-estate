// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    
    // Select the canvas container
    const container = document.getElementById('canvas-container');
    if (!container) return;

    // --- Scene Setup ---
    const scene = new THREE.Scene();
    
    // Add Fog for depth
    scene.fog = new THREE.FogExp2(0x0a0a0a, 0.015);

    // Camera
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 15, 40);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const goldLight = new THREE.PointLight(0xd4af37, 1.5, 100);
    goldLight.position.set(20, 20, 20);
    scene.add(goldLight);

    const blueLight = new THREE.PointLight(0x0056b3, 1, 100);
    blueLight.position.set(-20, -10, 20);
    scene.add(blueLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(0, 50, 20);
    scene.add(directionalLight);


    // --- Procedural 3D Skyscraper ---
    const buildingGroup = new THREE.Group();

    // Material for the building (Glassy/Metallic look)
    const buildingMaterial = new THREE.MeshStandardMaterial({
        color: 0x111111,
        metalness: 0.8,
        roughness: 0.2,
        wireframe: false
    });

    const goldMaterial = new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        metalness: 1.0,
        roughness: 0.1
    });

    // Generate stacked blocks for a modern abstract tower
    const floors = 20;
    let heightOffset = 0;

    for (let i = 0; i < floors; i++) {
        // Decrease size as it goes up
        const width = 10 - (i * 0.3);
        const height = 3;
        const depth = 10 - (i * 0.3);
        
        // Main block
        const geo = new THREE.BoxGeometry(width, height, depth);
        const mesh = new THREE.Mesh(geo, buildingMaterial);
        mesh.position.y = heightOffset + (height / 2);
        
        // Add gold trim occasionally
        if (i % 4 === 0) {
            const trimGeo = new THREE.BoxGeometry(width + 0.5, 0.5, depth + 0.5);
            const trimMesh = new THREE.Mesh(trimGeo, goldMaterial);
            trimMesh.position.y = heightOffset + height;
            buildingGroup.add(trimMesh);
        }

        // Slight rotation for a dynamic architectural look
        mesh.rotation.y = i * 0.05;
        
        buildingGroup.add(mesh);
        heightOffset += height;
    }

    // Add a spire at the top
    const spireGeo = new THREE.CylinderGeometry(0.1, 0.5, 10, 8);
    const spireMesh = new THREE.Mesh(spireGeo, goldMaterial);
    spireMesh.position.y = heightOffset + 5;
    buildingGroup.add(spireMesh);

    // Center the building
    buildingGroup.position.y = -20;
    scene.add(buildingGroup);


    // --- Particles (City Lights / Dust) ---
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 700;
    
    const posArray = new Float32Array(particlesCount * 3);
    
    for(let i = 0; i < particlesCount * 3; i++) {
        // Spread particles around
        posArray[i] = (Math.random() - 0.5) * 100;
    }
    
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    
    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.1,
        color: 0xd4af37,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });
    
    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);


    // --- Interaction & Animation ---
    
    // Mouse interaction variables
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX);
        mouseY = (event.clientY - windowHalfY);
    });

    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);

        const elapsedTime = clock.getElapsedTime();

        // Rotate building slowly
        buildingGroup.rotation.y += 0.002;

        // Animate particles slowly drifting up
        const positions = particlesGeometry.attributes.position.array;
        for(let i=1; i<particlesCount*3; i+=3) {
            positions[i] += 0.05;
            if(positions[i] > 50) {
                positions[i] = -50; // reset to bottom
            }
        }
        particlesGeometry.attributes.position.needsUpdate = true;
        
        // Gentle rotation of particle field
        particlesMesh.rotation.y = -elapsedTime * 0.05;

        // Mouse Parallax Effect (smooth damping)
        targetX = mouseX * 0.001;
        targetY = mouseY * 0.001;
        
        buildingGroup.rotation.x += 0.05 * (targetY - buildingGroup.rotation.x);
        buildingGroup.rotation.z += 0.05 * (targetX - buildingGroup.rotation.z);
        
        // Parallax camera slightly based on scroll
        const scrollY = window.scrollY;
        camera.position.y = 15 - (scrollY * 0.02);

        renderer.render(scene, camera);
    }

    animate();

    // --- Responsive Handling ---
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // --- Theme Listener to update fog/lighting ---
    const themeBtn = document.getElementById('theme-toggle');
    if(themeBtn) {
        themeBtn.addEventListener('click', () => {
            const body = document.getElementById('body');
            if(body.classList.contains('light-mode')) {
                // Switch to light environment
                scene.fog.color.setHex(0xffffff);
                buildingMaterial.color.setHex(0xcccccc);
                particlesMaterial.color.setHex(0x0056b3);
                goldLight.color.setHex(0x0056b3); // Blue light instead of gold
                renderer.setClearColor(0xffffff, 0); // Keep transparent but matches intent
            } else {
                // Switch to dark environment
                scene.fog.color.setHex(0x0a0a0a);
                buildingMaterial.color.setHex(0x111111);
                particlesMaterial.color.setHex(0xd4af37);
                goldLight.color.setHex(0xd4af37);
                renderer.setClearColor(0x000000, 0);
            }
        });
    }
});
