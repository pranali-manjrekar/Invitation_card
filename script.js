
document.addEventListener('DOMContentLoaded', () => {

  
  const swiper = new Swiper('.mySwiper', {
    direction: 'horizontal',
    loop: false,
    pagination: { el: '.swiper-pagination', clickable: true },
  });

 
  const leftBtn = document.querySelector('.nav-left');
  const rightBtn = document.querySelector('.nav-right');
  leftBtn.addEventListener('click', () => swiper.slidePrev());
  rightBtn.addEventListener('click', () => swiper.slideNext());


  const editorPanel = document.getElementById('editorPanel');
  const panelBack = document.getElementById('panelBack');
  const addTextBtn = document.getElementById('addTextBtn');
  const addImageBtn = document.getElementById('addImageBtn');

  
  const textContent = document.getElementById('textContent');
  const fontFamily = document.getElementById('fontFamily');
  const fontWeight = document.getElementById('fontWeight');
  const fontSize = document.getElementById('fontSize');
  const fontColor = document.getElementById('fontColor');
  const alignment = document.getElementById('alignment');
  const lineHeight = document.getElementById('lineHeight');
  const startAnim = document.getElementById('startAnim');
  const endAnim = document.getElementById('endAnim');

  let selectedEl = null;
  let idCounter = 300;

  
  function openEditorFor(el) {
    selectedEl = el;
    if (!el) return;
    editorPanel.classList.remove('hidden');
    editorPanel.setAttribute('aria-hidden', 'false');

    
    textContent.value = el.innerText.trim();
    fontFamily.value = el.style.fontFamily || window.getComputedStyle(el).fontFamily || 'Roboto, sans-serif';
    fontWeight.value = el.style.fontWeight || window.getComputedStyle(el).fontWeight || '400';
    fontSize.value = parseInt(el.style.fontSize || window.getComputedStyle(el).fontSize) || 18;
    fontColor.value = rgbToHex(window.getComputedStyle(el).color || '#2d1f19');
    alignment.value = el.style.textAlign || window.getComputedStyle(el).textAlign || 'center';
    lineHeight.value = parseFloat(el.style.lineHeight) || parseFloat(window.getComputedStyle(el).lineHeight) || 1.18;

   
    document.querySelectorAll('.text-el').forEach(t => t.classList.remove('selected'));
    el.classList.add('selected');
  }

  function closeEditor() {
    if (selectedEl) selectedEl.classList.remove('selected');
    selectedEl = null;
    editorPanel.classList.add('hidden');
    editorPanel.setAttribute('aria-hidden', 'true');
  }

  panelBack.addEventListener('click', closeEditor);

  
  document.addEventListener('click', (ev) => {
    if (editorPanel.classList.contains('hidden')) return;
    const isInsidePanel = editorPanel.contains(ev.target);
    const isText = ev.target.closest('.text-el');
    if (!isInsidePanel && !isText) closeEditor();
  });

  // Add Text button
  addTextBtn.addEventListener('click', () => {
    const activeSlide = document.querySelector('.swiper-slide-active');
    if (!activeSlide) return;
    const slideImg = activeSlide.querySelector('.slide-image');
    const newid = 't' + (++idCounter);
    const el = document.createElement('div');
    el.className = 'text-el';
    el.setAttribute('data-id', newid);
    el.style.left = '50%';
    el.style.top = '50%';
    el.style.fontSize = '20px';
    el.style.width = '70%';
    el.innerText = 'New text';
    slideImg.appendChild(el);

    setupTextElement(el, slideImg);
    openEditorFor(el);
  });

  addImageBtn.addEventListener('click', () => {
    alert('Add Image is UI-only in this demo.');
  });

  
  document.querySelectorAll('.text-el').forEach(el => {
    const slideImg = el.closest('.slide-image');
    setupTextElement(el, slideImg);
  });


  document.body.addEventListener('click', (e) => {
    const t = e.target.closest('.text-el');
    if (t) {
      openEditorFor(t);
      e.stopPropagation();
    }
  });

 
  textContent.addEventListener('input', () => { if (selectedEl) selectedEl.innerText = textContent.value; });
  fontFamily.addEventListener('change', () => { if (selectedEl) selectedEl.style.fontFamily = fontFamily.value; });
  fontWeight.addEventListener('change', () => { if (selectedEl) selectedEl.style.fontWeight = fontWeight.value; });
  fontSize.addEventListener('input', () => { if (selectedEl) selectedEl.style.fontSize = fontSize.value + 'px'; });
  fontColor.addEventListener('input', () => { if (selectedEl) selectedEl.style.color = fontColor.value; });
  alignment.addEventListener('change', () => { if (selectedEl) selectedEl.style.textAlign = alignment.value; });
  lineHeight.addEventListener('input', () => { if (selectedEl) selectedEl.style.lineHeight = lineHeight.value; });
  startAnim.addEventListener('change', () => console.log('Start animation:', startAnim.value));
  endAnim.addEventListener('change', () => console.log('End animation:', endAnim.value));

  
  function setupTextElement(el, parent) {
    makeDraggable(el, parent);

   
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => {
        if (!el.isConnected) return;
        window.requestAnimationFrame(() => {
          enforceBoundsForElement(el, parent);
        });
      });
      ro.observe(el);
    }

    
    window.requestAnimationFrame(() => enforceBoundsForElement(el, parent));
  }

  
  function makeDraggable(el, parent) {
    el.style.touchAction = 'none';
    let dragging = false;
    let startX = 0, startY = 0;
    let origCenterX = 0, origCenterY = 0;
    let pointerId = null;

    el.addEventListener('pointerdown', (e) => {
   
      const rect = el.getBoundingClientRect();
      const edgeSize = 12;
      if (e.clientX >= rect.right - edgeSize && e.clientY >= rect.bottom - edgeSize) {
        return; 
      }

      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      pointerId = e.pointerId;
      dragging = true;
      el.classList.add('selected');

      const parentRect = parent.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      origCenterX = ((elRect.left - parentRect.left) + elRect.width / 2);
      origCenterY = ((elRect.top - parentRect.top) + elRect.height / 2);

      openEditorFor(el);
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      if (e.pointerId !== pointerId) return;
      e.preventDefault();

      const parentRect = parent.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();

      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      let newCenterX = origCenterX + dx;
      let newCenterY = origCenterY + dy;

      const halfW = elRect.width / 2;
      const halfH = elRect.height / 2;

     
      const minX = halfW;
      const maxX = parentRect.width - halfW;
      const minY = halfH;
      const maxY = parentRect.height - halfH;

      if (newCenterX < minX) newCenterX = minX;
      if (newCenterX > maxX) newCenterX = maxX;
      if (newCenterY < minY) newCenterY = minY;
      if (newCenterY > maxY) newCenterY = maxY;

      const percX = (newCenterX / parentRect.width) * 100;
      const percY = (newCenterY / parentRect.height) * 100;

      el.style.left = percX + '%';
      el.style.top = percY + '%';
    });

    window.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      try { el.releasePointerCapture(e.pointerId); } catch (err) {}
      enforceBoundsForElement(el, parent);
    });

    
    el.addEventListener('dragstart', (ev) => ev.preventDefault());

   
    el.addEventListener('dblclick', () => {
      openEditorFor(el);
      textContent.focus();
    });
  }

  
  function enforceBoundsForElement(el, parent) {
    const parentRect = parent.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();

    
    let leftPx = elRect.left - parentRect.left;
    let topPx = elRect.top - parentRect.top;
    let widthPx = elRect.width;
    let heightPx = elRect.height;

    
    if (leftPx < 0) leftPx = 0;
    if (topPx < 0) topPx = 0;

   
    if (leftPx + widthPx > parentRect.width) {
      widthPx = Math.max(60, parentRect.width - leftPx);
      el.style.width = widthPx + 'px';
    }
    if (topPx + heightPx > parentRect.height) {
      heightPx = Math.max(24, parentRect.height - topPx);
      el.style.height = heightPx + 'px';
    }

    
    const centerX = leftPx + widthPx / 2;
    const centerY = topPx + heightPx / 2;
    const percX = (centerX / parentRect.width) * 100;
    const percY = (centerY / parentRect.height) * 100;
    el.style.left = percX + '%';
    el.style.top = percY + '%';
  }

 
  function rgbToHex(rgb) {
    const m = rgb.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if (!m) return '#000000';
    const r = parseInt(m[1]).toString(16).padStart(2, '0');
    const g = parseInt(m[2]).toString(16).padStart(2, '0');
    const b = parseInt(m[3]).toString(16).padStart(2, '0');
    return '#' + r + g + b;
  }

  swiper.on('slideChange', () => {
    closeEditor();
  });

 
  window.addEventListener('resize', () => {
    document.querySelectorAll('.slide-image').forEach(parent => {
      parent.querySelectorAll('.text-el').forEach(el => {
        enforceBoundsForElement(el, parent);
      });
    });
  });

 
  window.requestAnimationFrame(() => {
    document.querySelectorAll('.slide-image').forEach(parent => {
      parent.querySelectorAll('.text-el').forEach(el => {
        setupForExisting(el, parent);
      });
    });
  });

  function setupForExisting(el, parent) {
    setupTextElement(el, parent);
  }

});
