// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Loader ---
    const loader = document.getElementById('loader');
    const progressBar = document.getElementById('progress-bar');
    
    let progress = 0;
    const interval = setInterval(() => {
        progress += 5;
        progressBar.style.width = `${progress}%`;
        if(progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                loader.style.opacity = '0';
                setTimeout(() => {
                    loader.style.display = 'none';
                    initGSAP(); // Initialize GSAP after loader is gone
                }, 500);
            }, 300);
        }
    }, 50);

    // --- 2. Navbar & Mobile Menu ---
    const navbar = document.getElementById('navbar');
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const closeBtn = document.querySelector('.close-menu');
    const mobileMenu = document.querySelector('.mobile-menu-overlay');
    const mobileLinks = document.querySelectorAll('.mobile-nav-links a');

    window.addEventListener('scroll', () => {
        if(window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    mobileBtn.addEventListener('click', () => {
        mobileMenu.classList.add('active');
    });

    closeBtn.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
    });

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
        });
    });

    // --- 3. Theme Toggle ---
    const themeBtn = document.getElementById('theme-toggle');
    const body = document.getElementById('body');
    const themeIcon = themeBtn.querySelector('i');

    themeBtn.addEventListener('click', () => {
        if(body.classList.contains('dark-mode')) {
            body.classList.remove('dark-mode');
            body.classList.add('light-mode');
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-moon');
        } else {
            body.classList.remove('light-mode');
            body.classList.add('dark-mode');
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
        }
    });

    // --- 4. Counter Animation ---
    const counters = document.querySelectorAll('.counter');
    let counted = false;

    const runCounters = () => {
        counters.forEach(counter => {
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText;
                const inc = target / 50;

                if (count < target) {
                    counter.innerText = Math.ceil(count + inc);
                    setTimeout(updateCount, 40);
                } else {
                    counter.innerText = target;
                }
            };
            updateCount();
        });
    };

    // Use Intersection Observer for counters
    const counterSection = document.querySelector('.about-stats');
    if(counterSection) {
        const observer = new IntersectionObserver((entries) => {
            if(entries[0].isIntersecting && !counted) {
                runCounters();
                counted = true;
            }
        }, { threshold: 0.5 });
        observer.observe(counterSection);
    }


    // --- 5. Project Tabs ---
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active classes
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked button
            btn.classList.add('active');
            
            // Show corresponding content
            const tabId = btn.getAttribute('data-tab');
            document.getElementById(`tab-${tabId}`).classList.add('active');
            
            // Re-trigger scroll trigger for new content if needed
            ScrollTrigger.refresh();
        });
    });

    // --- 6. Swiper JS for Testimonials ---
    new Swiper('.testimonial-swiper', {
        slidesPerView: 1,
        spaceBetween: 30,
        loop: true,
        autoplay: {
            delay: 4000,
            disableOnInteraction: false,
        },
        pagination: {
            el: '.swiper-pagination',
            clickable: true,
        },
        breakpoints: {
            768: {
                slidesPerView: 2,
            },
            1024: {
                slidesPerView: 3,
            }
        }
    });

    // --- 7. Lightbox for Gallery ---
    const galleryItems = document.querySelectorAll('.masonry-item img');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const closeLightbox = document.querySelector('.close-lightbox');

    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            lightbox.style.display = 'block';
            lightboxImg.src = item.src;
        });
    });

    closeLightbox.addEventListener('click', () => {
        lightbox.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if(e.target == lightbox) {
            lightbox.style.display = 'none';
        }
    });

    // --- 8. Back to Top Button ---
    const bttBtn = document.getElementById('back-to-top');
    window.addEventListener('scroll', () => {
        if(window.scrollY > 500) {
            bttBtn.classList.add('visible');
        } else {
            bttBtn.classList.remove('visible');
        }
    });
    
    bttBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // --- 9. GSAP Animations ---
    function initGSAP() {
        gsap.registerPlugin(ScrollTrigger);

        // Hero Parallax
        gsap.to(".hero-title", {
            y: -50,
            opacity: 0,
            scrollTrigger: {
                trigger: ".hero",
                start: "top top",
                end: "bottom top",
                scrub: true
            }
        });

        // Generic Fade Up
        const fadeUps = document.querySelectorAll('[data-gsap="fade-up"]');
        fadeUps.forEach(elem => {
            const delay = elem.getAttribute('data-delay') || 0;
            gsap.fromTo(elem, 
                { y: 50, opacity: 0 },
                {
                    y: 0, opacity: 1, duration: 0.8, delay: delay,
                    scrollTrigger: {
                        trigger: elem,
                        start: "top 85%",
                    }
                }
            );
        });

        // Slide Right
        const slideRights = document.querySelectorAll('[data-gsap="slide-right"]');
        slideRights.forEach(elem => {
            gsap.fromTo(elem, 
                { x: -50, opacity: 0 },
                {
                    x: 0, opacity: 1, duration: 0.8,
                    scrollTrigger: {
                        trigger: elem,
                        start: "top 85%",
                    }
                }
            );
        });

        // Slide Left
        const slideLefts = document.querySelectorAll('[data-gsap="slide-left"]');
        slideLefts.forEach(elem => {
            gsap.fromTo(elem, 
                { x: 50, opacity: 0 },
                {
                    x: 0, opacity: 1, duration: 0.8,
                    scrollTrigger: {
                        trigger: elem,
                        start: "top 85%",
                    }
                }
            );
        });
    }
});
