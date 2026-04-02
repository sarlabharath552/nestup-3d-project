const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    10000
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// ✅ FIXED ORBIT CONTROLS
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;  // smooth movement
controls.dampingFactor = 0.05;

// Light
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(1000, 1000, 1000);
scene.add(light);

// Helpers
scene.add(new THREE.GridHelper(2000, 50));
scene.add(new THREE.AxesHelper(500));

// Interaction setup
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

let objects = [];
let selected = null;

const tooltip = document.getElementById("tooltip");
const info = document.getElementById("info");

const SCALE = 0.1;
const group = new THREE.Group();
scene.add(group);

// FETCH DATA
fetch("http://127.0.0.1:5000/data")
.then(res => res.json())
.then(data => {

    data.forEach(obj => {

        const geometry = new THREE.BoxGeometry(
            obj.dimensions.x * SCALE,
            obj.dimensions.y * SCALE,
            obj.dimensions.z * SCALE
        );

        let color =
            obj.level === 0 ? 0xaaaaaa :
            obj.level === 1 ? 0x0000ff :
            0x00ff00;

        const material = new THREE.MeshPhongMaterial({
            color,
            transparent: true,
            opacity: obj.level === 0 ? 0.3 : 1
        });

        const cube = new THREE.Mesh(geometry, material);

        cube.position.set(
            obj.position.x * SCALE,
            obj.position.y * SCALE,
            obj.position.z * SCALE
        );

        cube.userData = obj;

        group.add(cube);
        objects.push(cube);
    });

    // Center model
    const box = new THREE.Box3().setFromObject(group);
    const center = box.getCenter(new THREE.Vector3());
    group.position.sub(center);

    const size = box.getSize(new THREE.Vector3()).length();
    camera.position.set(size, size, size);

    controls.target.set(0, 0, 0);  // ✅ IMPORTANT FIX
    controls.update();
});

// HOVER
window.addEventListener("mousemove", (event) => {

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(objects);

    if (intersects.length > 0) {
        const obj = intersects[0].object;

        tooltip.style.display = "block";
        tooltip.style.left = event.clientX + "px";
        tooltip.style.top = event.clientY + "px";
        tooltip.innerHTML = obj.userData.name;
    } else {
        tooltip.style.display = "none";
    }
});

// CLICK
window.addEventListener("click", () => {

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(objects);

    if (intersects.length > 0) {

        if (selected) {
            let prevColor =
                selected.userData.level === 0 ? 0xaaaaaa :
                selected.userData.level === 1 ? 0x0000ff :
                0x00ff00;

            selected.material.color.set(prevColor);
        }

        selected = intersects[0].object;
        selected.material.color.set(0xff0000);

        const data = selected.userData;

        info.innerHTML = `
            <b>${data.name}</b><br>
            Level: ${data.level}<br>
            Size: ${data.dimensions.x}, ${data.dimensions.y}, ${data.dimensions.z}
        `;
    }
});

// Reset view
function resetView() {
    camera.position.set(2000, 2000, 3000);
    controls.update();
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    controls.update(); // ✅ REQUIRED for damping

    renderer.render(scene, camera);
}
animate();