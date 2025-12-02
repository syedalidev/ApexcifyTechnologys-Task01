// Add JS-enabled class immediately for progressive enhancement
document.documentElement.classList.add('js-enabled');

// Performance optimizations: Use passive event listeners and requestIdleCallback where possible
const supportsPassive = (() => {
    let supportsPassive = false;
    try {
        const opts = Object.defineProperty({}, 'passive', {
            get: () => supportsPassive = true
        });
        window.addEventListener('test', null, opts);
    } catch (e) {}
    return supportsPassive;
})();

// Global error handling
window.addEventListener('error', (e) => {
    console.warn('JavaScript error:', e.error);
});

// Performance monitoring
const perfData = {
    startTime: performance.now(),
    domReady: 0,
    loaded: 0
};

// DOM Ready
document.addEventListener('DOMContentLoaded', () => {
    perfData.domReady = performance.now();
    console.log('Apexify Technologies Loaded in', (perfData.domReady - perfData.startTime).toFixed(2), 'ms');

    /* -----------------------------------------------------
        LOADING SCREEN
    ----------------------------------------------------- */
    const loadingScreen = document.getElementById('loadingScreen');
    const loadingProgress = document.querySelector('.loading-progress');

    if (loadingScreen) {
        loadingScreen.style.display = 'flex';
        loadingScreen.style.visibility = 'visible';
        setTimeout(() => loadingScreen.style.opacity = '1', 10);
    }

    function hideLoadingScreen() {
        if (loadingProgress) loadingProgress.style.width = '100%';

        setTimeout(() => {
            if (loadingScreen) {
                loadingScreen.classList.add('loaded');
                setTimeout(() => loadingScreen.style.display = 'none', 800);
            }
        }, 300);
    }

    let loadingPercent = 0, currentStep = 0;
    const totalSteps = 20;

    const loadingInterval = setInterval(() => {
        currentStep++;

        if (currentStep >= totalSteps) {
            loadingPercent = 100;
        } else {
            const p = currentStep / totalSteps;
            loadingPercent = Math.min((1 - Math.pow(1 - p, 3)) * 100, 95);
        }

        if (loadingProgress) loadingProgress.style.width = loadingPercent + '%';

        if (loadingPercent === 100) {
            clearInterval(loadingInterval);
            setTimeout(() => hideLoadingScreen(), 300);
        }
    }, 150);

    setTimeout(() => {
        if (loadingScreen && !loadingScreen.classList.contains('loaded')) {
            clearInterval(loadingInterval);
            hideLoadingScreen();
        }
    }, 4000);

    /* -----------------------------------------------------
        DARK MODE
    ----------------------------------------------------- */
    const darkModeToggle = document.getElementById('darkModeToggle');
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const storedTheme = localStorage.getItem("theme");

    function setTheme(theme) {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
    }

    if (storedTheme) setTheme(storedTheme);
    else if (prefersDark) setTheme("dark");

    if (darkModeToggle) {
        darkModeToggle.addEventListener("click", () => {
            const theme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
            setTheme(theme);
        });
    }

    /* -----------------------------------------------------
        MOBILE MENU
    ----------------------------------------------------- */
    const burger = document.querySelector('.burger');
    const mobileMenu = document.querySelector('.mobile-menu');
    const desktopMenu = document.querySelector('.menu');

    function syncMobileMenu() {
        if (mobileMenu && desktopMenu) {
            mobileMenu.innerHTML = desktopMenu.innerHTML;
            mobileMenu.querySelectorAll('a').forEach(a =>
                a.addEventListener('click', closeMobile)
            );
        }
    }

    function openMobile() {
        burger?.classList.add("active");
        mobileMenu.style.display = "flex";
        document.body.classList.add("no-scroll");
    }

    function closeMobile() {
        burger?.classList.remove("active");
        mobileMenu.style.display = "none";
        document.body.classList.remove("no-scroll");
    }

    syncMobileMenu();

    burger?.addEventListener("click", () => {
        burger.classList.contains("active") ? closeMobile() : openMobile();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeMobile();
    });

    /* -----------------------------------------------------
        SCROLL REVEAL
    ----------------------------------------------------- */
    // Optimized reveal animations with single observer and throttling
    const reveals = document.querySelectorAll(".reveal");

    if (window.IntersectionObserver) {
        const revealObserver = new IntersectionObserver((entries) => {
            // Throttle updates using requestAnimationFrame for better performance
            requestAnimationFrame(() => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        revealObserver.unobserve(entry.target);
                    }
                });
            });
        }, {
            threshold: 0.1,
            rootMargin: '50px 0px' // Start animation 50px before element enters viewport
        });

        reveals.forEach(r => revealObserver.observe(r));
    } else {
        // Fallback for browsers without IntersectionObserver
        reveals.forEach(r => r.classList.add("visible"));
    }

    // Fallback: Make sections visible after 1 second if they haven't been revealed yet
    // This ensures content is visible even if IntersectionObserver fails
    setTimeout(() => {
        reveals.forEach(reveal => {
            if (!reveal.classList.contains('visible')) {
                reveal.classList.add('visible');
            }
        });
    }, 1000);

    // Make key sections immediately visible since they're likely above the fold or important
    const sectionsToShowImmediately = [
        '.hero',
        '.trusted-section',
        '#services .service:nth-child(1)',
        '#services .service:nth-child(2)',
        '#services h2',
        '#services p'
    ];

    sectionsToShowImmediately.forEach(selector => {
        const element = document.querySelector(selector);
        if (element && element.classList.contains('reveal')) {
            element.classList.add('visible');
        }
    });

    /* -----------------------------------------------------
        KPI COUNTERS
    ----------------------------------------------------- */
    const kpis = document.querySelectorAll(".kpi .num");

    if (window.IntersectionObserver) {
        const obs = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const end = parseInt(el.dataset.count) || 0;
                let start = performance.now();

                function tick(now) {
                    const progress = Math.min(1, (now - start) / 1000);
                    el.textContent = Math.floor(end * progress);
                    if (progress < 1) requestAnimationFrame(tick);
                }

                requestAnimationFrame(tick);
                obs.unobserve(el);
            });
        });

        kpis.forEach(k => obs.observe(k));
    }

    /* -----------------------------------------------------
        PORTFOLIO FILTER + LIGHTBOX
    ----------------------------------------------------- */
    const filterButtons = document.querySelectorAll(".filters button");
    const items = Array.from(document.querySelectorAll(".portfolio-item"));

    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const filter = btn.dataset.filter;

            items.forEach(item => {
                const match = filter === "all" || item.dataset.category.includes(filter);
                item.classList.toggle("hidden", !match);
            });
        });
    });

    /* LIGHTBOX ---- fixed variable duplication */
    const lightbox = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightboxImage");
    const lbTitle = document.getElementById("lightboxTitle");
    const lbMeta = document.getElementById("lightboxMeta");
    const lbClose = lightbox?.querySelector(".close");
    const lbPrev = lightbox?.querySelector(".prev");
    const lbNext = lightbox?.querySelector(".next");

    const galleryData = items.map((item, index) => ({
        src: item.querySelector("img").src,
        alt: item.querySelector("img").alt,
        title: item.querySelector(".overlay div")?.textContent.trim(),
        tag: item.querySelector(".tag")?.textContent.trim(),
        index
    }));

    let currentIndex = 0;

    function openLightbox(i) {
        currentIndex = i;
        const d = galleryData[i];

        lbImg.src = d.src;
        lbImg.alt = d.alt || d.title;
        lbTitle.textContent = d.title;
        lbMeta.textContent = `${d.tag} • ${i + 1}/${galleryData.length}`;

        lightbox.classList.add("open");
        document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
        lightbox.classList.remove("open");
        document.body.style.overflow = "";
    }

    items.forEach((item, i) =>
        item.addEventListener("click", () => openLightbox(i))
    );

    lbClose?.addEventListener("click", closeLightbox);
    lbPrev?.addEventListener("click", () => openLightbox((currentIndex - 1 + galleryData.length) % galleryData.length));
    lbNext?.addEventListener("click", () => openLightbox((currentIndex + 1) % galleryData.length));

    /* -----------------------------------------------------
        TESTIMONIAL SLIDER ---- Fixed duplicate variable names
    ----------------------------------------------------- */
    const testimonialItems = document.querySelectorAll('.testimonial-item');
    const testimonialDots = document.querySelectorAll('.testimonial-dots .dot');
    const tsPrev = document.querySelector('.testimonial-btn.prev');
    const tsNext = document.querySelector('.testimonial-btn.next');

    let currentTestimonial = 0;

    function showTestimonial(i) {
        testimonialItems.forEach(t => t.classList.remove("active"));
        testimonialDots.forEach(d => d.classList.remove("active"));

        testimonialItems[i]?.classList.add("active");
        testimonialDots[i]?.classList.add("active");
        currentTestimonial = i;
    }

    tsNext?.addEventListener("click", () => showTestimonial((currentTestimonial + 1) % testimonialItems.length));
    tsPrev?.addEventListener("click", () => showTestimonial((currentTestimonial - 1 + testimonialItems.length) % testimonialItems.length));

    testimonialDots.forEach((dot, i) => dot.addEventListener("click", () => showTestimonial(i)));

    if (testimonialItems.length > 0) {
        showTestimonial(0);
        setInterval(() => showTestimonial((currentTestimonial + 1) % testimonialItems.length), 6000);
    }

    /* -----------------------------------------------------
        TOAST SYSTEM
    ----------------------------------------------------- */
    const toastContainer = document.getElementById("toastContainer");

    function showToast(msg, type = "info", duration = 4000) {
        if (!toastContainer) return;

        const t = document.createElement("div");
        t.className = `toast ${type}`;
        t.innerHTML = `
            <span>${msg}</span>
            <button class="toast-close">×</button>
        `;

        toastContainer.appendChild(t);

        setTimeout(() => t.classList.add("show"), 50);

        t.querySelector(".toast-close").onclick = () => t.remove();
        setTimeout(() => t.remove(), duration);
    }

    /* -----------------------------------------------------
        NEWSLETTER
    ----------------------------------------------------- */
    const newsletterForm = document.querySelector('.newsletter-form');

    newsletterForm?.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = newsletterForm.querySelector(".newsletter-input").value;

        if (email.trim()) {
            showToast("Thanks for subscribing! 🎉", "success");
            newsletterForm.reset();
        } else {
            showToast("Please enter a valid email.", "error");
        }
    });

    /* -----------------------------------------------------
        WELCOME & PERFORMANCE MONITORING
    ----------------------------------------------------- */
    // Performance monitoring completion
    window.addEventListener('load', () => {
        perfData.loaded = performance.now();
        console.log('Page fully loaded in', (perfData.loaded - perfData.startTime).toFixed(2), 'ms');
    });

    // Delay welcome toast to avoid overwhelming the user immediately
    if (window.requestIdleCallback) {
        requestIdleCallback(() => {
            setTimeout(() => {
                showToast("Welcome to Apexify Technologies! ✨ Try Dark Mode", "success", 3000);
            }, 1000);
        });
    } else {
        setTimeout(() => {
            showToast("Welcome to Apexify Technologies! ✨ Try Dark Mode", "success", 3000);
        }, 2000);
    }

});
