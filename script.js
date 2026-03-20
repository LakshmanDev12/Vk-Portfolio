

/* ================= BLUR EFFECT ON SCROLL ================= */

window.addEventListener('scroll', () => {
    const scrollPosition = window.scrollY;

    const background = document.querySelector('.background-effects');
    if (background) {
        const bgBlur = Math.min(scrollPosition / 50, 20);
        background.style.filter = `blur(${bgBlur}px)`;
    }
});


/* ================= INTERSECTION ANIMATION ================= */

const animateObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate');
        }
    });
}, { threshold: 0.2 });

const elementsToAnimate = document.querySelectorAll('.online-visible, .project-showcase');
elementsToAnimate.forEach(el => animateObserver.observe(el));


/* ================= DYNAMIC NAVBAR THEME ================= */

const navbar = document.querySelector('.navbar');
const lightSections = document.querySelectorAll(
    '.mein-weg-section, .leistung-section, .project-showcase'
);

if (navbar && lightSections.length > 0) {

    const navObserver = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {
                navbar.classList.add('dark-theme');
            } else {

                const anyVisible = Array.from(lightSections).some(s => {
                    const r = s.getBoundingClientRect();
                    return r.top < window.innerHeight && r.bottom > 0;
                });

                if (!anyVisible) {
                    navbar.classList.remove('dark-theme');
                }
            }
        });

    }, {
        threshold: 0.1,
        rootMargin: "-80px 0px 0px 0px"
    });

    lightSections.forEach(s => navObserver.observe(s));
}


/* ================= CURSOR GLOW EFFECT ================= */

document.addEventListener('mousemove', (e) => {

    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;

    const moveX = (clientX / innerWidth) - 0.5;
    const moveY = (clientY / innerHeight) - 0.5;

    const orbLeft = document.querySelector('.glow-left');
    const orbRight = document.querySelector('.glow-right');

    if (orbLeft) {
        orbLeft.style.transform =
            `translate(${moveX * 50}px, calc(-50% + ${moveY * 50}px))`;
    }

    if (orbRight) {
        orbRight.style.transform =
            `translate(${moveX * -80}px, calc(-40% + ${moveY * -80}px))`;
    }

});


/* ================= SCROLL-DRIVEN CARD ANIMATION ================= */

const cardSection = document.querySelector('.model-3d-section');
const cards = document.querySelectorAll('.poster-wrapper');

if (cardSection && cards.length > 0) {

    const defaultDirections = [-1, 1, -1, 1, -1];
    function computeSlideDistance() {
        return Math.max(320, Math.round(window.innerWidth * 0.45));
    }

    let lastScrollY = window.scrollY;
    let scrollingUp = false;
    let ticking = false;

    function updateCards() {
        const sectionRect = cardSection.getBoundingClientRect();
        const windowH = window.innerHeight;

        const totalScrollLength = sectionRect.height - windowH;
        let scrollProgress = 0;

        if (totalScrollLength > 0) {
            scrollProgress = -sectionRect.top / totalScrollLength;
        }

        scrollProgress = Math.max(0, Math.min(1, scrollProgress));

        const cardsPerRow = window.innerWidth <= 991 ? 1 : 3;
        const rowCount = Math.ceil(cards.length / cardsPerRow);

        cards.forEach((card, i) => {
            const rowIndex = Math.floor(i / cardsPerRow);

            const rowStart = Math.max(0, (rowIndex - 0.5) / rowCount);
            const rowEnd = (rowIndex + 0.5) / rowCount;

            let rowProgress = 0;

            if (scrollProgress >= rowStart) {
                if (scrollProgress <= rowEnd) {
                    rowProgress = (scrollProgress - rowStart) / (rowEnd - rowStart);
                } else {
                    rowProgress = 1;
                }
            }

            const eased = 1 - Math.pow(1 - rowProgress, 4);

            // For the first row (rowIndex 0), ensure it stays visible initially
            let finalEased = eased;
            if (rowIndex === 0 && scrollProgress < rowEnd) {
                finalEased = 1;
            }

            const slideY = 80 * (1 - finalEased);

            let activeRowIndex = scrollProgress * rowCount;
            let offsetRowIndex = Math.max(0, activeRowIndex - rowIndex);

            let opacity = finalEased;
            if (offsetRowIndex > 0.5) {
                opacity = Math.max(0, 1 - ((offsetRowIndex - 0.5) * 2));
            }

            const depthScaleClamp = Math.min(offsetRowIndex * 0.05, 0.15);
            const scale = (0.85 + 0.15 * finalEased) - depthScaleClamp;

            const translateY = slideY - (offsetRowIndex * 15);

            card.style.transform = `translateY(${translateY}px) scale(${scale})`;
            card.style.opacity = opacity;

            const colIndex = (i % cardsPerRow) + 1;
            card.style.gridColumn = colIndex;

            card.style.zIndex = rowIndex;

            if (rowProgress > 0.6 && opacity > 0.1) {
                card.classList.add('card-visible');
            } else {
                card.classList.remove('card-visible');
            }
        });

        ticking = false;
    }

    function onScroll() {
        if (!ticking) {
            requestAnimationFrame(updateCards);
            ticking = true;
        }
    }

    updateCards();
    window.addEventListener('scroll', onScroll, { passive: true });
}

/* Mouse parallax for posters (layered effect) */
const posterWrappers = document.querySelectorAll('.poster-wrapper');
posterWrappers.forEach(wrapper => {
    const poster = wrapper.querySelector('.poster');
    if (!poster) return;

    wrapper.addEventListener('mousemove', (e) => {
        const rect = wrapper.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        poster.style.setProperty('--mx', (x * 18).toFixed(2));
        poster.style.setProperty('--my', (y * 12).toFixed(2));
    });

    wrapper.addEventListener('mouseleave', () => {
        poster.style.setProperty('--mx', '0');
        poster.style.setProperty('--my', '0');
    });
});


/* ================= BLOB MOVEMENT ================= */

const blobs = document.querySelectorAll(".interactive-blob");
let blobData = [
    { x: window.innerWidth / 2 + 100, y: window.innerHeight / 2 - 200 },
    { x: window.innerWidth / 2 + 100, y: window.innerHeight / 2 + 150 },
    { x: window.innerWidth / 2 - 250, y: window.innerHeight / 2 + 150 }
];

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;

document.addEventListener("mousemove", e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

const cursorGlow = document.getElementById('cursor-glow');
let cursorX = window.innerWidth / 2;
let cursorY = window.innerHeight / 2;

function animateBlobs() {
    blobData.forEach((blob, i) => {
        let dx = mouseX - blob.x;
        let dy = mouseY - blob.y;
        blob.x += dx * 0.01;
        blob.y += dy * 0.01;
        blob.x += Math.sin(Date.now() * 0.001 + i) * 0.6;
        blob.y += Math.cos(Date.now() * 0.001 + i) * 0.6;
        if (blobs[i]) {
            blobs[i].style.left = blob.x + "px";
            blobs[i].style.top = blob.y + "px";
        }
    });

    // Smooth cursor follow
    if (cursorGlow) {
        cursorX += (mouseX - cursorX) * 0.2;
        cursorY += (mouseY - cursorY) * 0.2;
        cursorGlow.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
    }

    requestAnimationFrame(animateBlobs);
}
animateBlobs();


/* =================     TEXT SCRAMBLE ================= */

const words = ["Lakshmandev Vk!", "Developer!", "Creator!", "Designer!", "Engineer!", "Student!", "Vk!"];
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
let wordIndex = 0;
const textEl = document.getElementById("interactive-text");

function scramble() {
    let target = words[wordIndex];
    let iteration = 0;
    const interval = setInterval(() => {
        if (!textEl) return clearInterval(interval);
        textEl.innerText = target.split("").map((letter, i) => {
            if (i < iteration) return target[i];
            return letters[Math.floor(Math.random() * 26)];
        }).join("");
        if (iteration >= target.length) clearInterval(interval);
        iteration += 1 / 3;
    }, 30);
    wordIndex = (wordIndex + 1) % words.length;
}
setInterval(scramble, 3500);


/* ================= NAVBAR SCROLL EFFECT ================= */

const nav = document.getElementById('interactive-navbar');
const aboutSection = document.querySelector('.about-section');

window.addEventListener('scroll', () => {
    if (window.innerWidth <= 1001) {
        if (nav.classList.contains('scrolled')) nav.classList.remove('scrolled');
        return;
    }
    if (!aboutSection) return;
    const aboutRect = aboutSection.getBoundingClientRect();
    if (aboutRect.top <= 80) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }
});


/* ================= MOBILE NAV TOGGLE ================= */

(function () {
    const toggle = document.querySelector('.nav-toggle');
    const navbarEl = document.querySelector('.navbar');
    if (!toggle || !navbarEl) return;
    toggle.addEventListener('click', () => {
        const expanded = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!expanded));
        navbarEl.classList.toggle('open');
    });
})();


/* ============================================= */
/*  3D CARD MODEL SCRIPT - PREMIUM VERSION      */
/* ============================================= */

document.addEventListener("DOMContentLoaded", function () {

    function init3DCard(wrapperId, containerId, modelFile) {
        const wrapper = document.getElementById(wrapperId);
        const container = document.getElementById(containerId);

        if (!wrapper || !container) {
            console.error(wrapperId + " or " + containerId + " not found.");
            return;
        }

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(
            60,
            container.clientWidth / container.clientHeight,
            0.1,
            1000
        );
        camera.position.set(0, 0, 6);

        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true
        });

        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.7;

        container.appendChild(renderer.domElement);

        const ambientLight = new THREE.AmbientLight(0xffffff, 2.2);
        scene.add(ambientLight);

        const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
        keyLight.position.set(5, 10, 7);
        scene.add(keyLight);

        const frontFill = new THREE.DirectionalLight(0xffffff, 1.5);
        frontFill.position.set(0, 0, 10);
        scene.add(frontFill);

        const rimLight = new THREE.DirectionalLight(0xffffff, 1.2);
        rimLight.position.set(-6, 5, -5);
        scene.add(rimLight);

        let model;
        let baseScale = 1;
        let currentScale = 0;
        let targetScale = 0;
        let currentY = -2;
        let targetY = -2;
        let currentZ = 0;
        let targetZ = 0;
        let hover = false;

        const loader = new THREE.GLTFLoader();

        loader.load(modelFile, function (gltf) {
            model = gltf.scene;

            model.traverse(function (child) {
                if (child.isMesh && child.material) {
                    child.material.metalness = 0.3;
                    child.material.roughness = 0.35;
                    child.material.envMapIntensity = 2;
                }
            });

            scene.add(model);

            const box = new THREE.Box3().setFromObject(model);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());

            model.position.sub(center);

            const maxDim = Math.max(size.x, size.y, size.z);
            baseScale = 2.6 / maxDim;

            model.scale.setScalar(0);
            model.position.y = -2;
        });

        wrapper.addEventListener("mouseenter", () => {
            hover = true;
            targetScale = baseScale;
            targetY = 0.6;
            targetZ = 1.4;
        });

        wrapper.addEventListener("mouseleave", () => {
            hover = false;
            targetScale = 0;
            targetY = -2;
            targetZ = 0;
        });

        window.addEventListener("resize", function () {
            const width = container.clientWidth;
            const height = container.clientHeight;
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height);
        });

        function animate() {
            requestAnimationFrame(animate);

            if (model) {
                const smooth = 0.08;
                currentScale += (targetScale - currentScale) * smooth;
                currentY += (targetY - currentY) * smooth;
                currentZ += (targetZ - currentZ) * smooth;

                model.scale.setScalar(currentScale);
                model.position.y = currentY;
                model.position.z = currentZ;
                model.rotation.y += 0.003;
                model.position.y += Math.sin(Date.now() * 0.001) * 0.002;
            }

            renderer.render(scene, camera);
        }

        animate();
    }

    init3DCard("wrapper1", "canvasContainer", "model.glb");
    init3DCard("wrapper4", "canvasContainer4", "chicken.glb");
});

/* ================= TECH DNA SPIRAL ================= */

(function () {
    const container = document.querySelector('.tech-dna-canvas');
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 35;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const light = new THREE.PointLight(0x00eaff, 2);
    light.position.set(10, 10, 10);
    scene.add(light);

    const skills = [
        { name: "XAMPP", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/apache/apache-original.svg" },
        { name: "PostgreSQL", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg" },
        { name: "GitHub", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg" },
        { name: "Git", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg" },
        { name: "HTML5", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg" },
        { name: "CSS3", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg" },
        { name: "JavaScript", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" },
        { name: "Unity", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/unity/unity-original.svg" },
        { name: "ARCore", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg" },
        { name: "Android", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/android/android-original.svg" },
        { name: "Kotlin", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kotlin/kotlin-original.svg" },
        { name: "Firebase", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg" },
        { name: "MySQL", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg" },
        { name: "Blender", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/blender/blender-original.svg" },
        { name: "Android Studio", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/androidstudio/androidstudio-original.svg" },
        { name: "3ds Max", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/threejs/threejs-original.svg" },
        { name: "Python3", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg" },
        { name: "Kali Linux", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linux/linux-original.svg" },
        { name: "Ubuntu", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/ubuntu/ubuntu-plain.svg" }
    ];

    const loader = new THREE.TextureLoader();
    const dnaGroup = new THREE.Group();
    scene.add(dnaGroup);

    const radius = 7;
    const heightStep = 2;
    const nodes = [];

    skills.forEach((skill, i) => {
        const angle = i * 0.6;
        const texture = loader.load(skill.url);
        const material = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(material);
        sprite.scale.set(2.2, 2.2, 2.2);
        sprite.position.set(Math.cos(angle) * radius, (i - skills.length / 2) * heightStep, Math.sin(angle) * radius);
        sprite.userData.name = skill.name;
        dnaGroup.add(sprite);
        nodes.push(sprite);
    });

    for (let i = 0; i < nodes.length - 1; i++) {
        const start = nodes[i].position;
        const end = nodes[i + 1].position;
        const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(start.x, start.y, start.z), new THREE.Vector3(end.x, end.y, end.z)]);
        const geometry = new THREE.TubeGeometry(curve, 20, 0.08, 8, false);
        const material = new THREE.MeshBasicMaterial({ color: 0x00eaff });
        const tube = new THREE.Mesh(geometry, material);
        dnaGroup.add(tube);
    }

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const tooltip = document.getElementById("tech-tooltip");

    window.addEventListener("mousemove", (event) => {
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(nodes);
        if (intersects.length > 0) {
            tooltip.classList.add('visible');
            tooltip.textContent = intersects[0].object.userData.name;
            const maxX = window.innerWidth - 140;
            const maxY = window.innerHeight - 40;
            const x = Math.min(maxX, event.clientX + 12);
            const y = Math.min(maxY, event.clientY + 12);
            tooltip.style.left = x + "px";
            tooltip.style.top = y + "px";
        } else {
            tooltip.classList.remove('visible');
        }
    });

    function animate() {
        requestAnimationFrame(animate);
        dnaGroup.rotation.y += 0.003;
        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
})();

/* ================= FOOTER GLOW MOVEMENT ================= */

(function () {
    const footerCard = document.querySelector('.footer-card');
    const footerGlows = document.querySelectorAll('.footer-glow');
    if (!footerCard || footerGlows.length === 0) return;

    let fMouseX = 0;
    let fMouseY = 0;

    footerCard.addEventListener('mousemove', (e) => {
        const rect = footerCard.getBoundingClientRect();
        fMouseX = e.clientX - rect.left;
        fMouseY = e.clientY - rect.top;
    });

    // Initialize all blobs based on the number of glow elements
    let fBlobData = Array.from(footerGlows).map((_, i) => {
        const w = footerCard.offsetWidth || 1000;
        const h = footerCard.offsetHeight || 500;
        const tx = (w / 2) + Math.sin(Date.now() * 0.001 + i * 2) * (w / 3) - 300;
        const ty = (h / 2) + Math.cos(Date.now() * 0.001 + i * 1.5) * (h / 3) - 300;
        return { x: tx, y: ty, tx: tx, ty: ty };
    });

    function animateFooterGlows() {
        const w = footerCard.offsetWidth || 1000;
        const h = footerCard.offsetHeight || 500;

        fBlobData.forEach((blob, i) => {
            // Base sine wave wobble
            // We use different multipliers for each index to vary their paths
            blob.tx = (w / 2) + Math.sin(Date.now() * 0.001 + i * 2.2) * (w / 3.5) - 300;
            blob.ty = (h / 2) + Math.cos(Date.now() * 0.001 + i * 1.8) * (h / 4) - 300;

            // Add mouse attraction if mouse is inside footer bounds
            if (fMouseX > 0 && fMouseX <= w && fMouseY > 0 && fMouseY <= h) {
                const dx = fMouseX - (blob.tx + 300);
                const dy = fMouseY - (blob.ty + 300);
                blob.tx += dx * 0.2; // Aggressive pull
                blob.ty += dy * 0.2;
            }

            // Smooth lerp (linear interpolation)
            blob.x += (blob.tx - blob.x) * 0.08;
            blob.y += (blob.ty - blob.y) * 0.08;

            if (footerGlows[i]) {
                footerGlows[i].style.transform = `translate3d(${blob.x}px, ${blob.y}px, 0)`;
            }
        });
        requestAnimationFrame(animateFooterGlows);
    }
    animateFooterGlows();
})();
