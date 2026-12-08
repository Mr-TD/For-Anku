// ==========================================
// FOR ANKU — OUR LITTLE STORYBOOK
// ==========================================
// Main script for the storybook website
// Password gate has been removed for immediate access

// Initialize any interactive elements here
document.addEventListener('DOMContentLoaded', () => {
  // Initialize reveal animations on scroll
  const reveals = document.querySelectorAll('.reveal');
  
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });
  
  reveals.forEach(reveal => {
    revealObserver.observe(reveal);
  });
  
  // Initialize countdown if elements exist
  const countdown = document.querySelector('.countdown');
  if (countdown) {
    // Countdown can be initialized here if needed
  }
  
  // Initialize music toggle if exists
  const musicToggle = document.querySelector('.music-toggle');
  if (musicToggle) {
    musicToggle.addEventListener('click', () => {
      musicToggle.classList.toggle('active');
    });
  }
});
