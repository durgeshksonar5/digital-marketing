// main.js - Core Logic for Lenis, Barba, and GSAP
// Global variables are used from CDN script tags

if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
}

const initCustomCursor = (onlyLinks = false) => {
    // Check if it's a touch device and width is small
    const isTouchDevice = ('ontouchstart' in window || navigator.maxTouchPoints > 0) && window.innerWidth < 1024;
    if (isTouchDevice) return;

    let cursor = document.querySelector('.custom-cursor');
    let follower = document.querySelector('.cursor-follower');

    if (!onlyLinks && !cursor) {
        cursor = document.createElement('div');
        cursor.className = 'custom-cursor';
        follower = document.createElement('div');
        follower.className = 'cursor-follower';
        follower.innerHTML = '<span class="cursor-text"></span>';
        document.body.appendChild(cursor);
        document.body.appendChild(follower);

        gsap.set(cursor, { xPercent: -50, yPercent: -50 });
        gsap.set(follower, { xPercent: -50, yPercent: -50 });

        window.addEventListener('mousemove', (e) => {
            gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.1 });
            gsap.to(follower, { x: e.clientX, y: e.clientY, duration: 0.3 });
        });

        window.addEventListener('mousedown', () => {
            gsap.to(cursor, { scale: 0.7, duration: 0.1 });
            gsap.to(follower, { scale: 0.8, duration: 0.1 });
        });
        window.addEventListener('mouseup', () => {
            gsap.to(cursor, { scale: 1, duration: 0.1 });
            gsap.to(follower, { scale: 1, duration: 0.1 });
        });
    }

    const cursorText = follower ? follower.querySelector('.cursor-text') : null;

    document.querySelectorAll('a, button').forEach(el => {
        el.addEventListener('mouseenter', () => {
            if(follower) follower.classList.add('expand');
            gsap.to(follower, { border: 'none', background: 'rgba(212, 175, 55, 0.2)', duration: 0.3 });
            
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = rect.left + rect.width / 2;
                const y = rect.top + rect.height / 2;
                const dx = e.clientX - x;
                const dy = e.clientY - y;
                gsap.to(el, { x: dx * 0.2, y: dy * 0.2, duration: 0.3 });
            });
        });
        el.addEventListener('mouseleave', () => {
            if(follower) follower.classList.remove('expand');
            gsap.to(follower, { border: '1px solid var(--accent-gold)', background: 'rgba(212, 175, 55, 0.05)', duration: 0.3 });
            gsap.to(el, { x: 0, y: 0, duration: 0.3 });
        });
    });

    document.querySelectorAll('.portfolio-item, img').forEach(el => {
        el.addEventListener('mouseenter', () => {
            if(follower) follower.classList.add('expand');
            if(cursorText) cursorText.innerText = 'View';
            gsap.to(follower, { width: 80, height: 80, duration: 0.3 });
        });
        el.addEventListener('mouseleave', () => {
            if(follower) follower.classList.remove('expand');
            if(cursorText) cursorText.innerText = '';
            gsap.to(follower, { width: 35, height: 35, duration: 0.3 });
        });
    });

    // Hover effect for Map
    document.querySelectorAll('.map-section').forEach(el => {
        el.addEventListener('mouseenter', () => {
            if(follower) follower.classList.add('expand');
            if(cursorText) cursorText.innerText = 'Locate';
            gsap.to(follower, { width: 100, height: 100, duration: 0.3 });
        });
        el.addEventListener('mouseleave', () => {
            if(follower) follower.classList.remove('expand');
            if(cursorText) cursorText.innerText = '';
            gsap.to(follower, { width: 35, height: 35, duration: 0.3 });
        });
    });

    document.querySelectorAll('input, textarea').forEach(el => {
        el.addEventListener('mouseenter', () => {
            if(follower) follower.classList.add('text-mode');
            gsap.to(cursor, { opacity: 0, duration: 0.2 });
        });
        el.addEventListener('mouseleave', () => {
            if(follower) follower.classList.remove('text-mode');
            gsap.to(cursor, { opacity: 1, duration: 0.2 });
        });
    });
};

class App {
    constructor() {
        initCustomCursor();
        this.initLenis();
        this.initBarba();
        this.initAnimations();
        this.initNavbar();
    }

    initLenis() {
        if (typeof Lenis === 'undefined') return;
        try {
            this.lenis = new Lenis({
                duration: 1.2,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                direction: 'vertical',
                gestureDirection: 'vertical',
                smooth: true,
                mouseMultiplier: 1,
                smoothTouch: false,
                touchMultiplier: 2,
                infinite: false,
            });

            const scrollFn = (time) => {
                this.lenis.raf(time);
                requestAnimationFrame(scrollFn);
            };
            requestAnimationFrame(scrollFn);
            this.lenis.on('scroll', ScrollTrigger.update);
        } catch (e) { console.error("Lenis init failed", e); }
    }

    initBarba() {
        if (typeof barba === 'undefined') return;
        try {
            barba.init({
                transitions: [{
                    name: 'opacity-transition',
                    leave(data) {
                        return gsap.to(data.current.container, { opacity: 0, duration: 0.5 });
                    },
                    enter(data) {
                        gsap.from(data.next.container, { opacity: 0, duration: 0.5 });
                        window.scrollTo(0, 0);
                        initCustomCursor(true);
                    }
                }]
            });
        } catch (e) { console.error("Barba init failed", e); }
    }

    initAnimations(container = document) {
        if (typeof gsap === 'undefined') return;
        const heroTitle = container.querySelector('.hero-title');
        if (heroTitle) {
            gsap.from(heroTitle, {
                y: 100,
                opacity: 0,
                duration: 1.5,
                ease: "power4.out",
                stagger: 0.2
            });
        }

        gsap.utils.toArray('.glass-card', container).forEach(card => {
            gsap.from(card, {
                scrollTrigger: {
                    trigger: card,
                    start: "top 80%",
                },
                y: 50,
                opacity: 0,
                duration: 1,
                ease: "power3.out"
            });
        });
    }

    initNavbar() {
        window.addEventListener('scroll', () => {
            const nav = document.querySelector('.navbar');
            if (nav) {
                if (window.scrollY > 50) {
                    nav.classList.add('scrolled');
                } else {
                    nav.classList.remove('scrolled');
                }
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initCustomCursor();
    try {
        new App();
    } catch (e) {
        console.error("App init failed", e);
    }
});
