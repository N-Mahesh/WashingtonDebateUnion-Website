// Washington Debate Union - Interactive JavaScript

// Mobile navigation toggle
document.addEventListener('DOMContentLoaded', function() {
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add active class to current page in navigation
    const currentLocation = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('.nav-links a');
    
    navLinks.forEach(link => {
        const linkPath = link.getAttribute('href');
        if (linkPath === currentLocation || 
            (currentLocation === '' && linkPath === 'index.html')) {
            link.classList.add('active');
        }
    });

    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe elements for animation
    const animatedElements = document.querySelectorAll('.feature-card, .event-card, .coach-card, .lesson-card, .value-item');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(el);
    });

    // Add hover effect to lesson cards
    const lessonCards = document.querySelectorAll('.lesson-card');
    lessonCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

    // Progress indicator for lesson pages
    if (document.querySelector('.lesson-content')) {
        const progressBar = createProgressBar();
        document.body.appendChild(progressBar);
        
        window.addEventListener('scroll', updateProgressBar);
    }

    // Create mobile menu toggle
    createMobileMenu();
});

// Create progress bar for lesson pages
function createProgressBar() {
    const progressContainer = document.createElement('div');
    progressContainer.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 3px;
        background-color: rgba(26, 84, 144, 0.1);
        z-index: 1000;
    `;
    
    const progressBar = document.createElement('div');
    progressBar.id = 'reading-progress';
    progressBar.style.cssText = `
        height: 100%;
        background-color: #1a5490;
        width: 0%;
        transition: width 0.1s ease;
    `;
    
    progressContainer.appendChild(progressBar);
    return progressContainer;
}

// Update progress bar based on scroll
function updateProgressBar() {
    const progressBar = document.getElementById('reading-progress');
    if (!progressBar) return;
    
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight - windowHeight;
    const scrolled = window.scrollY;
    const progress = (scrolled / documentHeight) * 100;
    
    progressBar.style.width = progress + '%';
}

// Create mobile menu functionality
function createMobileMenu() {
    const nav = document.querySelector('.navbar');
    if (!nav) return;
    
    // Create hamburger menu button
    const menuButton = document.createElement('button');
    menuButton.className = 'mobile-menu-toggle';
    menuButton.innerHTML = '☰';
    menuButton.style.cssText = `
        display: none;
        background: none;
        border: none;
        font-size: 1.5rem;
        cursor: pointer;
        color: var(--text-dark);
    `;
    
    // Add mobile menu styles
    const style = document.createElement('style');
    style.textContent = `
        @media (max-width: 768px) {
            .mobile-menu-toggle {
                display: block !important;
            }
            
            .nav-links {
                display: none;
                position: absolute;
                top: 100%;
                left: 0;
                right: 0;
                background-color: white;
                flex-direction: column;
                padding: 1rem;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                gap: 0.5rem;
            }
            
            .nav-links.active {
                display: flex !important;
            }
            
            .navbar .container {
                position: relative;
            }
        }
    `;
    document.head.appendChild(style);
    
    const navBrand = document.querySelector('.nav-brand');
    if (navBrand && navBrand.parentElement) {
        navBrand.parentElement.insertBefore(menuButton, navBrand.nextSibling);
    }
    
    // Toggle mobile menu
    menuButton.addEventListener('click', function() {
        const navLinks = document.querySelector('.nav-links');
        if (navLinks) {
            navLinks.classList.toggle('active');
            menuButton.innerHTML = navLinks.classList.contains('active') ? '✕' : '☰';
        }
    });
}

// Add print styles for lesson pages
const printStyles = document.createElement('style');
printStyles.textContent = `
    @media print {
        .navbar, .lesson-nav, footer, .mobile-menu-toggle {
            display: none !important;
        }
        
        .lesson-content {
            max-width: 100% !important;
            padding: 0 !important;
        }
        
        .key-concept, .practice-exercise {
            page-break-inside: avoid;
        }
        
        h2, h3 {
            page-break-after: avoid;
        }
    }
`;
document.head.appendChild(printStyles);

// Easter egg: Konami code
let konamiCode = [];
const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', function(e) {
    konamiCode.push(e.key);
    konamiCode.splice(-konamiSequence.length - 1, konamiCode.length - konamiSequence.length);
    
    if (konamiCode.join('').includes(konamiSequence.join(''))) {
        document.body.style.animation = 'rainbow 2s linear infinite';
        const style = document.createElement('style');
        style.textContent = `
            @keyframes rainbow {
                0% { filter: hue-rotate(0deg); }
                100% { filter: hue-rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
        
        setTimeout(() => {
            document.body.style.animation = '';
        }, 5000);
    }
});

// Console message for curious developers
console.log('%c🎓 Washington Debate Union', 'font-size: 24px; font-weight: bold; color: #1a5490;');
console.log('%cBuilt by high schoolers, for high schoolers.', 'font-size: 14px; color: #4a4a4a;');
console.log('%cInterested in contributing? Check out our curriculum on the website!', 'font-size: 12px; color: #6b6b6b;');
