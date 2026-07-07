// data.js - Dynamic content loading and rendering

document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const chapterId = urlParams.get('id');
  const container = document.getElementById('reader-content');
  
  if (!chapterId || !container) return;

  try {
    // 1. Fetch chapter data
    const response = await fetch(`data/chapters/${chapterId}.json`);
    if (!response.ok) throw new Error('لم يتم العثور على الفصل');
    const chapter = await response.json();
    
    // 2. Update page title
    document.title = chapter.title + ' - كتاب الحضارات';
    
    // 3. Render Chapter
    renderChapter(chapter, container);
    
    // 4. Restore scroll position
    restoreScrollPosition(chapterId);
    
    // 5. Save to last read
    localStorage.setItem('last_read_chapter', chapterId);
    
    // 6. Update Navigation
    updateNavigation(chapterId);

  } catch (error) {
    console.error(error);
    container.innerHTML = '<div style="text-align:center; color:red; margin-top:50px;">عذراً، لم نتمكن من تحميل هذا الفصل.</div>';
  }
});

function renderChapter(chapter, container) {
  let html = '';
  
  // Header
  html += `<div class="period">${chapter.period}</div>`;
  html += `<h1>${chapter.title}</h1>`;
  
  // Reading time
  if (chapter.readingTime) {
    html += `<div class="reading-info">مدة القراءة المقدرة: ${chapter.readingTime} دقائق</div>`;
  } else {
    html += `<div class="reading-info" id="reading-time">جاري حساب مدة القراءة...</div>`;
  }
  
  // Quick Facts - Support both new format (object) and legacy format (array)
  if (chapter.quickFacts && typeof chapter.quickFacts === 'object' && !Array.isArray(chapter.quickFacts)) {
    html += '<div class="quick-facts">';
    html += '<h3>بطاقة الحضارة</h3><ul>';
    for (const [label, value] of Object.entries(chapter.quickFacts)) {
      html += `<li><span class="label">${label}</span><span class="value">${value}</span></li>`;
    }
    html += '</ul></div>';
  } else if (chapter.quick_facts && Array.isArray(chapter.quick_facts)) {
    html += '<div class="quick-facts">';
    html += '<h3>بطاقة الحضارة</h3><ul>';
    chapter.quick_facts.forEach(fact => {
      html += `<li><span class="label">${fact.label}</span><span class="value">${fact.value}</span></li>`;
    });
    html += '</ul></div>';
  }
  
  // Main Content - Support both new format (sections) and legacy format (content)
  const blocks = chapter.sections || chapter.content || [];
  
  blocks.forEach(block => {
    if (block.sections) {
      // Nested sections (not currently used, but future-proof)
      block.sections.forEach(sub => renderBlock(sub));
    } else {
      html += renderBlock(block);
    }
  });
  
  container.innerHTML = html;
  
  // Calculate reading time dynamically if not provided
  if (!chapter.readingTime && typeof calculateReadingTime === 'function') {
    const timeEl = document.getElementById('reading-time');
    if (timeEl) {
      const time = calculateReadingTime(container);
      timeEl.innerText = `مدة القراءة المقدرة: ${time} دقائق`;
    }
  }
}

function renderBlock(block) {
  let html = '';
  
  // New format: { heading, content }
  if (block.heading) {
    html += `<h2>${block.heading}</h2>`;
  }
  if (block.content && typeof block.content === 'string') {
    // Split by \n\n for multiple paragraphs
    const paragraphs = block.content.split('\\n\\n');
    paragraphs.forEach(p => {
      if (p.trim()) html += `<p>${p.trim()}</p>`;
    });
    return html;
  }
  
  // Legacy format: { type, text }
  if (block.type) {
    switch (block.type) {
      case 'heading':
        html += `<h2>${block.text}</h2>`;
        break;
      case 'subheading':
        html += `<h3>${block.text}</h3>`;
        break;
      case 'paragraph':
        html += `<p>${block.text}</p>`;
        break;
      case 'quote':
        html += `<blockquote>${block.text}</blockquote>`;
        break;
      case 'summary':
        html += `<div class="summary-box">${block.text}</div>`;
        break;
      case 'table':
        html += '<table>';
        if (block.headers) {
          html += '<tr>';
          block.headers.forEach(h => html += `<th>${h}</th>`);
          html += '</tr>';
        }
        if (block.rows) {
          block.rows.forEach(row => {
            html += '<tr>';
            row.forEach(cell => html += `<td>${cell}</td>`);
            html += '</tr>';
          });
        }
        html += '</table>';
        break;
    }
  }
  
  return html;
}

function restoreScrollPosition(chapterId) {
  const savedScroll = localStorage.getItem(`scroll_${chapterId}`);
  if (savedScroll) {
    setTimeout(() => {
      window.scrollTo({
        top: parseInt(savedScroll),
        behavior: 'smooth'
      });
    }, 100);
  }
}

async function updateNavigation(currentId) {
  try {
    const response = await fetch('data/toc.json');
    const toc = await response.json();
    
    const currentIndex = toc.findIndex(c => c.id === currentId);
    if (currentIndex !== -1) {
      const prevBtn = document.getElementById('prev-chapter');
      const nextBtn = document.getElementById('next-chapter');
      
      if (currentIndex > 0) {
        prevBtn.href = `reader.html?id=${toc[currentIndex - 1].id}`;
        prevBtn.innerHTML = `&rarr; الفصل السابق: ${toc[currentIndex - 1].title}`;
        prevBtn.style.visibility = 'visible';
      }
      
      if (currentIndex < toc.length - 1) {
        nextBtn.href = `reader.html?id=${toc[currentIndex + 1].id}`;
        nextBtn.innerHTML = `الفصل التالي: ${toc[currentIndex + 1].title} &larr;`;
        nextBtn.style.visibility = 'visible';
      }
    }
  } catch (e) {
    console.error('Failed to load navigation', e);
  }
}
