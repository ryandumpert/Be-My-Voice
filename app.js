/**
 * Be My Voice — Landing Page App
 * Handles navigation, scroll effects, form validation, 
 * phone number formatting, and scroll reveal.
 */

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initScrollEffects();
    initForm();
    initScrollReveal();
});

/* ===========================
   Navigation
   =========================== */

function initNavigation() {
    const navbar = document.getElementById('navbar');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    // Scroll-based navbar styling
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile menu toggle
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('active');
        mobileMenu.classList.toggle('active');
        document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
    });

    // Close mobile menu on link click
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuBtn.classList.remove('active');
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                const offset = 80;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });
}

/* ===========================
   Scroll Effects
   =========================== */

function initScrollEffects() {
    // Parallax-like effect for background orbs
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const scroll = window.scrollY;
                const orbs = document.querySelectorAll('.bg-orb');
                orbs.forEach((orb, i) => {
                    const speed = (i + 1) * 0.02;
                    orb.style.transform = `translateY(${scroll * speed}px)`;
                });
                ticking = false;
            });
            ticking = true;
        }
    });
}

/* ===========================
   Form Handling
   =========================== */

function initForm() {
    const form = document.getElementById('lead-form');
    const submitBtn = document.getElementById('submit-btn');
    const formSuccess = document.getElementById('form-success');
    const phoneInput = document.getElementById('phone');

    // Phone number formatting
    phoneInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 10) value = value.slice(0, 10);

        if (value.length >= 7) {
            value = `(${value.slice(0, 3)}) ${value.slice(3, 6)}-${value.slice(6)}`;
        } else if (value.length >= 4) {
            value = `(${value.slice(0, 3)}) ${value.slice(3)}`;
        } else if (value.length >= 1) {
            value = `(${value}`;
        }

        e.target.value = value;
    });

    // Form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        // Show loading state
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;

        const formData = {
            full_name: document.getElementById('full-name').value.trim(),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            agent_purpose: document.getElementById('agent-purpose').value,
            submitted_at: new Date().toISOString()
        };

        try {
            // TODO: Replace with actual Supabase endpoint
            // For now, simulate a submission delay
            await simulateSubmission(formData);

            // Show success state
            form.style.display = 'none';
            formSuccess.classList.add('visible');
        } catch (error) {
            console.error('Submission error:', error);
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
            alert('Something went wrong. Please try again.');
        }
    });
}

function validateForm() {
    let isValid = true;

    // Full Name
    const fullName = document.getElementById('full-name');
    const fullNameError = document.getElementById('full-name-error');
    if (!fullName.value.trim()) {
        showError(fullName, fullNameError, 'Please enter your full name');
        isValid = false;
    } else if (fullName.value.trim().length < 2) {
        showError(fullName, fullNameError, 'Name must be at least 2 characters');
        isValid = false;
    } else {
        clearError(fullName, fullNameError);
    }

    // Email
    const email = document.getElementById('email');
    const emailError = document.getElementById('email-error');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.value.trim()) {
        showError(email, emailError, 'Please enter your email address');
        isValid = false;
    } else if (!emailRegex.test(email.value.trim())) {
        showError(email, emailError, 'Please enter a valid email address');
        isValid = false;
    } else {
        clearError(email, emailError);
    }

    // Phone
    const phone = document.getElementById('phone');
    const phoneError = document.getElementById('phone-error');
    const phoneDigits = phone.value.replace(/\D/g, '');
    if (!phone.value.trim()) {
        showError(phone, phoneError, 'Please enter your phone number');
        isValid = false;
    } else if (phoneDigits.length < 10) {
        showError(phone, phoneError, 'Please enter a valid 10-digit phone number');
        isValid = false;
    } else {
        clearError(phone, phoneError);
    }

    // Agent Purpose
    const agentPurpose = document.getElementById('agent-purpose');
    const agentPurposeError = document.getElementById('agent-purpose-error');
    if (!agentPurpose.value) {
        showError(agentPurpose, agentPurposeError, 'Please select an agent purpose');
        isValid = false;
    } else {
        clearError(agentPurpose, agentPurposeError);
    }

    return isValid;
}

function showError(input, errorEl, message) {
    input.classList.add('error');
    errorEl.textContent = message;
    errorEl.classList.add('visible');
}

function clearError(input, errorEl) {
    input.classList.remove('error');
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
}

// Clear errors on input
document.querySelectorAll('#lead-form input, #lead-form select').forEach(el => {
    el.addEventListener('input', () => {
        const errorEl = document.getElementById(`${el.id}-error`);
        if (errorEl) clearError(el, errorEl);
    });
    el.addEventListener('change', () => {
        const errorEl = document.getElementById(`${el.id}-error`);
        if (errorEl) clearError(el, errorEl);
    });
});

async function simulateSubmission(data) {
    // Simulates network request — will be replaced with Supabase insert
    console.log('Form submitted:', data);
    return new Promise(resolve => setTimeout(resolve, 1500));
}


/* ===========================
   Scroll Reveal
   =========================== */

function initScrollReveal() {
    const revealElements = document.querySelectorAll('.step-card, .feature-card, .use-case-card');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Stagger the animation
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 100);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
}
