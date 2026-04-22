// background.js - Three.js Golden Smoke Effect
// Global THREE variable is used from CDN script tag

class BackgroundEffect {
    constructor() {
        this.container = document.getElementById('bg-canvas');
        if (!this.container || typeof THREE === 'undefined') return;

        this.scene = new THREE.Scene();
        this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        
        this.mouse = new THREE.Vector2(0, 0);
        this.targetMouse = new THREE.Vector2(0, 0);
        this.time = 0;
        
        this.init();
    }

    init() {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);

        this.createSmoke();
        this.addEventListeners();
        this.animate();
    }

    createSmoke() {
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        const iterations = isMobile ? 4 : 6;

        const vertexShader = `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = vec4(position, 1.0);
            }
        `;

        const fragmentShader = `
            uniform float uTime;
            uniform vec2 uMouse;
            uniform vec2 uResolution;
            varying vec2 vUv;

            vec2 hash(vec2 p) {
                p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
                return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
            }

            float noise(vec2 p) {
                vec2 i = floor(p);
                vec2 f = fract(p);
                vec2 u = f * f * (3.0 - 2.0 * f);
                return mix(mix(dot(hash(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
                               dot(hash(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
                           mix(dot(hash(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
                               dot(hash(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x), u.y);
            }

            float fbm(vec2 p) {
                float v = 0.0;
                float a = 0.5;
                mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
                for (int i = 0; i < ${iterations}; i++) {
                    v += a * noise(p);
                    p = rot * p * 2.0 + vec2(10.0);
                    a *= 0.5;
                }
                return v;
            }

            void main() {
                vec2 uv = vUv;
                vec2 mouse = uMouse * 0.5 + 0.5;
                
                float aspect = uResolution.x / uResolution.y;
                vec2 p = uv;
                p.x *= aspect;
                vec2 m = mouse;
                m.x *= aspect;

                float n = fbm(p * 2.5 + uTime * 0.05);
                float n2 = fbm(p * 4.0 - uTime * 0.08);
                float combinedNoise = (n + n2) * 0.5;
                
                float dist = distance(p, m);
                float cursorGlow = exp(-dist * 4.0) * 0.8;
                
                vec3 goldPrimary = vec3(0.83, 0.68, 0.21);
                vec3 goldDeep = vec3(0.45, 0.33, 0.07);
                vec3 darkBase = vec3(0.02, 0.02, 0.02);
                
                vec3 smokeColor = mix(darkBase, goldDeep, combinedNoise + 0.3);
                smokeColor = mix(smokeColor, goldPrimary, pow(max(0.0, combinedNoise), 2.0));
                
                vec3 finalColor = smokeColor + goldPrimary * cursorGlow;
                
                float grain = (fract(sin(dot(uv, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.02;
                finalColor += grain;

                float vignette = 1.0 - smoothstep(0.5, 1.5, length(uv - 0.5));
                finalColor *= vignette;
                
                gl_FragColor = vec4(finalColor, 1.0);
            }
        `;

        this.geometry = new THREE.PlaneGeometry(2, 2);
        this.uniforms = {
            uTime: { value: 0 },
            uMouse: { value: new THREE.Vector2(0, 0) },
            uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
        };

        this.material = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms: this.uniforms
        });

        this.mesh = new THREE.Mesh(this.geometry, this.material);
        this.scene.add(this.mesh);
    }

    addEventListeners() {
        window.addEventListener('mousemove', (e) => {
            this.targetMouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
            this.targetMouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
        });

        window.addEventListener('resize', () => {
            if (this.renderer) {
                this.renderer.setSize(window.innerWidth, window.innerHeight);
                this.uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
            }
        });
    }

    animate() {
        requestAnimationFrame(this.animate.bind(this));
        
        this.time += 0.01;
        this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.05;
        this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.05;

        this.uniforms.uTime.value = this.time;
        this.uniforms.uMouse.value.copy(this.mouse);

        this.renderer.render(this.scene, this.camera);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new BackgroundEffect();
});
