// app.js - Global Logic & State Management

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initFontSize();
  initProgressBar();
  
  // Theme Toggle
  const themeToggleBtn = document.getElementById('theme-toggle');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      themeToggleBtn.textContent = newTheme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي';
    });
  }

  // Font Size Controls
  const fontIncreaseBtn = document.getElementById('font-increase');
  const fontDecreaseBtn = document.getElementById('font-decrease');
  
  if (fontIncreaseBtn && fontDecreaseBtn) {
    fontIncreaseBtn.addEventListener('click', () => adjustFontSize(1));
    fontDecreaseBtn.addEventListener('click', () => adjustFontSize(-1));
  }
});

function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  const themeToggleBtn = document.getElementById('theme-toggle');
  if (themeToggleBtn) {
    themeToggleBtn.textContent = savedTheme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي';
  }
}

function initFontSize() {
  const savedSize = localStorage.getItem('fontSize') || '18';
  document.documentElement.style.setProperty('--font-size-base', `${savedSize}px`);
}

function adjustFontSize(step) {
  let currentSize = parseInt(localStorage.getItem('fontSize') || '18');
  currentSize += step;
  
  // Constrain sizes
  if (currentSize < 14) currentSize = 14;
  if (currentSize > 32) currentSize = 32;
  
  document.documentElement.style.setProperty('--font-size-base', `${currentSize}px`);
  localStorage.setItem('fontSize', currentSize);
}

function initProgressBar() {
  const progressBar = document.getElementById('progress-bar');
  if (!progressBar) return;
  
  const urlParams = new URLSearchParams(window.location.search);
  const chapterId = urlParams.get('id');
  
  window.addEventListener('scroll', () => {
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    
    // Calculate percentage
    const scrollPercent = (scrollTop / (documentHeight - windowHeight)) * 100;
    progressBar.style.width = scrollPercent + '%';
    
    if (chapterId) {
      // Debounce saving position
      clearTimeout(window.scrollTimeout);
      window.scrollTimeout = setTimeout(() => {
        localStorage.setItem(`scroll_${chapterId}`, scrollTop);
      }, 500);

      // Track reading completion (95%)
      if (scrollPercent >= 95) {
        let readChapters = JSON.parse(localStorage.getItem('read_chapters') || '[]');
        if (!readChapters.includes(chapterId)) {
          readChapters.push(chapterId);
          localStorage.setItem('read_chapters', JSON.stringify(readChapters));
        }
      }
    }
  });
}

function calculateReadingTime(textContainer) {
  const text = textContainer.innerText;
  const wordCount = text.split(/\s+/).filter(word => word.length > 0).length;
  const wordsPerMinute = 200; // Average Arabic reading speed
  const readingTimeMinutes = Math.ceil(wordCount / wordsPerMinute);
  return readingTimeMinutes;
}
