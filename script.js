
/* =========================================
   PORTFOLIO V2.2
   Deepak Wagle
   ========================================= */

"use strict";


/* =========================================
   01. DOM REFERENCES
   ========================================= */

const filters = document.querySelectorAll(
    "[data-filter]"
);

const projects = document.querySelectorAll(
    "[data-tags]"
);

const hero = document.querySelector(".hero");

const orb = document.querySelector(".orb svg");

const navLinks = document.querySelectorAll(
    '.navlinks a[href^="#"]'
);

const sections = document.querySelectorAll(
    "main > section[id]"
);


/* =========================================
   02. DEVICE AND MOTION PREFERENCES
   ========================================= */

const desktop = window.matchMedia(
    "(min-width: 701px)"
);

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

const supportsObserver =
    "IntersectionObserver" in window;

function motionEnabled() {
    return desktop.matches &&
        !reducedMotion.matches;
}


/* =========================================
   03. PROJECT FILTERING
   ========================================= */

filters.forEach(button => {

    button.addEventListener("click", () => {

        const selected = button.dataset.filter;

        filters.forEach(item => {

            item.setAttribute(
                "aria-pressed",
                String(item === button)
            );

        });

        projects.forEach(project => {

            const tags =
                project.dataset.tags.split(/\s+/);

            project.hidden =
                selected !== "all" &&
                !tags.includes(selected);

        });

    });

});


/* =========================================
   04. ORBITAL ANIMATION CONTROL
   ========================================= */

let orbitPaused = null;

function controlOrbit(shouldPause) {

    if (!orb || orbitPaused === shouldPause) {
        return;
    }

    orbitPaused = shouldPause;

    if (shouldPause) {

        if (typeof orb.pauseAnimations === "function") {
            orb.pauseAnimations();
        }

    } else {

        if (typeof orb.unpauseAnimations === "function") {
            orb.unpauseAnimations();
        }

    }
}


/* =========================================
   05. STICKY HERO AND BACKGROUND BLUR
   ========================================= */

let heroScrolled = null;

function updateHeroState() {

    if (!hero) {
        return;
    }

    const shouldBlur =
        motionEnabled() &&
        window.scrollY > 100;

    /*
       Update the DOM only when the hero
       changes between its normal and
       blurred states.
    */

    if (heroScrolled !== shouldBlur) {

        heroScrolled = shouldBlur;

        hero.classList.toggle(
            "scrolled",
            shouldBlur
        );

        /*
           Prevent interaction with hero
           buttons behind scrolling content.
        */

        hero.inert = shouldBlur;

    }

    /*
       Pause SVG electrons when the hero
       becomes a blurred background.
    */

    controlOrbit(
        shouldBlur ||
        !motionEnabled() ||
        document.hidden
    );

}


/* =========================================
   06. SCROLL REVEAL ANIMATIONS
   ========================================= */

const revealElements = document.querySelectorAll(
    ".project, .skill-grid article, .resume-grid a"
);

let revealObserver = null;

const revealedElements = new WeakSet();

function initializeReveal() {

    if (revealObserver) {
        revealObserver.disconnect();
        revealObserver = null;
    }

    if (
        !supportsObserver ||
        !motionEnabled()
    ) {
        return;
    }

    revealObserver = new IntersectionObserver(

        entries => {

            entries.forEach(entry => {

                if (!entry.isIntersecting) {
                    return;
                }

                const element = entry.target;

                if (!revealedElements.has(element)) {

                    element.classList.add(
                        "animate-in"
                    );

                    revealedElements.add(
                        element
                    );

                }

                revealObserver.unobserve(
                    element
                );

            });

        },

        {
            threshold: 0.08
        }

    );

    revealElements.forEach(element => {

        if (!revealedElements.has(element)) {
            revealObserver.observe(element);
        }

    });

}


/* =========================================
   07. ACTIVE NAVIGATION
   ========================================= */

let activeSection = null;

function setActiveNavigation(sectionId) {

    if (activeSection === sectionId) {
        return;
    }

    activeSection = sectionId;

    navLinks.forEach(link => {

        const active =
            link.getAttribute("href") ===
            `#${sectionId}`;

        link.classList.toggle(
            "active",
            active
        );

        if (active) {

            link.setAttribute(
                "aria-current",
                "location"
            );

        } else {

            link.removeAttribute(
                "aria-current"
            );

        }

    });

}

if (supportsObserver) {

    const visibleSections = new Set();

    const navObserver = new IntersectionObserver(

        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    visibleSections.add(
                        entry.target
                    );

                } else {

                    visibleSections.delete(
                        entry.target
                    );

                }

            });

            /*
               Exclude the sticky hero because
               it remains visible behind sections.
            */

            const current = Array.from(sections)
                .filter(section =>
                    section.id !== "home" &&
                    visibleSections.has(section)
                )
                .pop();

            setActiveNavigation(
                current ? current.id : ""
            );

        },

        {
            rootMargin: "-15% 0px -55% 0px",
            threshold: 0
        }

    );

    sections.forEach(section => {

        if (section.id !== "home") {
            navObserver.observe(section);
        }

    });

}


/* =========================================
   08. SCROLL PROGRESS INDICATOR
   ========================================= */

const progressBar = document.createElement(
    "div"
);

progressBar.className = "scroll-progress";

progressBar.setAttribute(
    "aria-hidden",
    "true"
);

document.body.appendChild(progressBar);

let maxScroll = 0;
let previousProgress = -1;

function updateScrollHeight() {

    maxScroll = Math.max(

        0,

        document.documentElement.scrollHeight -
        window.innerHeight

    );

}

function updateProgress() {

    const progress = maxScroll > 0

        ? Math.min(
            1,
            Math.max(
                0,
                window.scrollY / maxScroll
            )
        )

        : 0;

    /*
       Avoid insignificant style updates.
    */

    if (
        Math.abs(
            progress - previousProgress
        ) < 0.001 &&
        progress !== 0 &&
        progress !== 1
    ) {
        return;
    }

    if (progress === previousProgress) {
        return;
    }

    previousProgress = progress;

    progressBar.style.transform =
        `scaleX(${progress})`;

}


/* =========================================
   09. OPTIMIZED SCROLL ENGINE
   ========================================= */

let framePending = false;

function renderScrollEffects() {

    updateHeroState();
    updateProgress();

    framePending = false;

}

function requestScrollUpdate() {

    if (framePending) {
        return;
    }

    framePending = true;

    window.requestAnimationFrame(
        renderScrollEffects
    );

}

/*
   One passive scroll listener handles
   all scroll-dependent effects.
*/

window.addEventListener(

    "scroll",

    requestScrollUpdate,

    {
        passive: true
    }

);


/* =========================================
   10. DYNAMIC PAGE HEIGHT
   ========================================= */

/*
   Update page height when project filters
   or expandable case studies change layout.
*/

if ("ResizeObserver" in window) {

    const resizeObserver = new ResizeObserver(
        () => {

            updateScrollHeight();
            requestScrollUpdate();

        }
    );

    resizeObserver.observe(
        document.body
    );

}

document.addEventListener(

    "toggle",

    () => {

        updateScrollHeight();
        requestScrollUpdate();

    },

    true

);

filters.forEach(button => {

    button.addEventListener(

        "click",

        () => {

            updateScrollHeight();
            requestScrollUpdate();

        }

    );

});


/* =========================================
   11. WINDOW RESIZE AND PREFERENCES
   ========================================= */

function handleLayoutChange() {

    updateScrollHeight();
    updateHeroState();
    requestScrollUpdate();

}

window.addEventListener(
    "resize",
    handleLayoutChange,
    {
        passive: true
    }
);

function handleMotionChange() {

    updateHeroState();
    initializeReveal();
    requestScrollUpdate();

}

desktop.addEventListener(
    "change",
    handleMotionChange
);

reducedMotion.addEventListener(
    "change",
    handleMotionChange
);


/* =========================================
   12. BACKGROUND TAB OPTIMIZATION
   ========================================= */

document.addEventListener(

    "visibilitychange",

    () => {

        controlOrbit(

            document.hidden ||
            heroScrolled ||
            !motionEnabled()

        );

        if (!document.hidden) {

            updateScrollHeight();
            requestScrollUpdate();

        }

    }

);


/* =========================================
   13. INITIALIZATION
   ========================================= */

function initializePortfolio() {

    updateScrollHeight();

    updateHeroState();

    initializeReveal();

    updateProgress();

}

initializePortfolio();

window.addEventListener(

    "load",

    handleLayoutChange,

    {
        once: true
    }

);

const copyEmail = document.querySelector("#copy-email");

if (copyEmail) {
    copyEmail.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(
                "deepakwagle060@gmail.com"
            );

            copyEmail.textContent = "Copied!";

            setTimeout(() => {
                copyEmail.textContent = "Copy email";
            }, 2000);
        } catch {
            copyEmail.textContent = "Copy failed";
        }
    });
}

/* =========================================
   END OF SCRIPT
   ========================================= */
/* Copy email address */

