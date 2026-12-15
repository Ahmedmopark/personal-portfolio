/* ============================================================
   AHMED MOBARAK PORTFOLIO — script.js
   Clean, modular, zero-lag interactive engine
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ── 1. THEME MANAGEMENT ───────────────────────────────── */
  const applyTheme = (dark) => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  };

  const savedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(savedTheme === 'dark' || (!savedTheme && prefersDark));

  document.querySelectorAll('#theme-toggle, #theme-toggle-mobile').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(!document.documentElement.classList.contains('dark'));
    });
  });

  /* ── 2. TOAST NOTIFICATION ─────────────────────────────── */
  let toastTimer = null;
  function showToast(msg) {
    let toast = document.getElementById('toast-msg');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast-msg';
      toast.className = 'toast-msg';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  /* ── 3. BILINGUAL SWITCHER (AR / EN) ───────────────────── */
  let currentLang = localStorage.getItem('lang') || 'ar';

  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'ar';
    const isEn = currentLang === 'en';
    document.documentElement.lang = currentLang;
    document.documentElement.dir = isEn ? 'ltr' : 'rtl';
    localStorage.setItem('lang', currentLang);

    document.querySelectorAll('[data-ar][data-en]').forEach((el) => {
      const val = el.getAttribute(isEn ? 'data-en' : 'data-ar');
      if (val !== null) el.textContent = val;
    });

    document.querySelectorAll('[data-placeholder-ar][data-placeholder-en]').forEach((el) => {
      el.placeholder = el.getAttribute(isEn ? 'data-placeholder-en' : 'data-placeholder-ar');
    });

    document.querySelectorAll('.lang-toggle-label').forEach((el) => {
      el.textContent = isEn ? 'AR' : 'EN';
    });

    // Re-run calculators in active language if visible
    if (document.getElementById('calc-area')) calculateScheduling(false);
    if (document.getElementById('soil-test-result') && !document.getElementById('soil-test-result').classList.contains('hidden')) {
      calculateSoilTest(false);
    }
  }

  document.querySelectorAll('#lang-toggle, #lang-toggle-mobile').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(currentLang === 'ar' ? 'en' : 'ar');
    });
  });

  applyLanguage(currentLang);

  /* ── 4. MOBILE MENU & ACTIVE NAV ───────────────────────── */
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  let menuOpen = false;

  const setMenuOpen = (open) => {
    if (!mobileMenu || !mobileToggle) return;
    menuOpen = open;
    mobileMenu.classList.toggle('hidden', !open);
    const iconMenu = mobileToggle.querySelector('[data-lucide="menu"]');
    const iconX = mobileToggle.querySelector('[data-lucide="x"]');
    iconMenu?.classList.toggle('hidden', open);
    iconX?.classList.toggle('hidden', !open);
    mobileToggle.setAttribute('aria-expanded', String(open));
  };

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => setMenuOpen(!menuOpen));
    mobileMenu.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => setMenuOpen(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuOpen) setMenuOpen(false);
    });
  }

  const normalizeRoute = (p) => {
    const clean = (p || '').split('?')[0].split('#')[0].split('/').pop() || 'index';
    return clean.replace(/\.html$/i, '') || 'index';
  };
  const currentRoute = normalizeRoute(window.location.pathname);
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach((link) => {
    const linkRoute = normalizeRoute(link.getAttribute('href'));
    link.classList.toggle('active', linkRoute === currentRoute);
  });

  /* ── 5. SCROLL PROGRESS & BACK TO TOP ──────────────────── */
  const scrollBar = document.getElementById('scroll-progress');
  const readingBar = document.getElementById('reading-progress');
  let scrollTicking = false;

  window.addEventListener('scroll', () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const sy = window.scrollY;
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (sy / docH) * 100));
      if (scrollBar) scrollBar.style.width = `${pct}%`;
      if (readingBar) readingBar.style.width = `${pct}%`;
      scrollTicking = false;
    });
  }, { passive: true });

  document.getElementById('scroll-to-top')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ── 6. REVEAL OBSERVER ────────────────────────────────── */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });
    revealEls.forEach((el) => obs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('revealed'));
  }

  /* ── 7. TAB SWITCHERS (Lab & Blueprints) ───────────────── */
  document.querySelectorAll('[data-tab-group]').forEach((group) => {
    const buttons = group.querySelectorAll('.tab-btn[data-target]');
    const panes = group.querySelectorAll('.tab-pane');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.target;
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        panes.forEach((p) => {
          p.classList.toggle('hidden', p.id !== targetId);
        });
      });
    });
  });

  /* ── 8. PROJECT FILTER (Portfolio / Home) ──────────────── */
  document.querySelectorAll('[data-filter-group]').forEach((group) => {
    const btns = group.querySelectorAll('[data-filter]');
    const cards = group.querySelectorAll('[data-category]');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        btns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        cards.forEach((card) => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('hidden', !match);
        });
      });
    });
  });

  /* ── 9. FAO-56 IRRIGATION SCHEDULING CALCULATOR ────────── */
  const etoRegionEl = document.getElementById('eto-region');
  const etoCustomEl = document.getElementById('eto-custom');
  const calcCropEl = document.getElementById('calc-crop');
  const calcSoilEl = document.getElementById('calc-soil');
  const calcAreaEl = document.getElementById('calc-area');
  const calcUnitEl = document.getElementById('calc-unit');
  const calcBtnEl = document.getElementById('calc-schedule-btn');

  // Soil hydraulic params: TAW (mm/m), MAD (fraction), dripEff, floodEff
  const SOIL_PARAMS = {
    sand: { taw: 85, mad: 0.50, dripEff: 0.90, floodEff: 0.50 },
    loam: { taw: 145, mad: 0.50, dripEff: 0.92, floodEff: 0.60 },
    clay: { taw: 185, mad: 0.45, dripEff: 0.90, floodEff: 0.65 },
  };

  // Crop params: Kc, Zr (root depth in meters)
  const CROP_PARAMS = {
    turf: { kc: 0.85, zr: 0.30 },
    veg: { kc: 1.15, zr: 0.60 },
    field: { kc: 1.15, zr: 1.00 },
    fruit: { kc: 0.75, zr: 1.20 },
  };

  if (etoRegionEl && etoCustomEl) {
    etoRegionEl.addEventListener('change', () => {
      etoCustomEl.value = etoRegionEl.value;
      calculateScheduling(false);
    });
  }

  function calculateScheduling(scrollToResult = false) {
    if (!calcAreaEl || !etoCustomEl || !calcCropEl || !calcSoilEl) return;

    const areaRaw = parseFloat(calcAreaEl.value);
    const eto = parseFloat(etoCustomEl.value);
    if (!areaRaw || areaRaw <= 0 || !eto || eto <= 0) {
      if (scrollToResult) {
        calcAreaEl.focus();
        showToast(currentLang === 'en' ? 'Please enter valid positive numbers' : 'يرجى إدخال أرقام صحيحة أكبر من صفر');
      }
      return;
    }

    const crop = CROP_PARAMS[calcCropEl.value] || CROP_PARAMS.turf;
    const soil = SOIL_PARAMS[calcSoilEl.value] || SOIL_PARAMS.sand;
    const isFeddan = calcUnitEl ? calcUnitEl.value === 'feddan' : false;
    const areaM2 = isFeddan ? areaRaw * 4200 : areaRaw;

    // FAO-56 Core Equations
    const etc = eto * crop.kc; // mm/day
    const netDepthMm = soil.taw * crop.zr * soil.mad; // mm
    const intervalDays = Math.max(1, Math.round(netDepthMm / etc));
    const dailyLiters = Math.round((etc * areaM2) / soil.dripEff);
    const dailyM3 = +(dailyLiters / 1000).toFixed(2);
    const traditionalAnnualM3 = (etc * areaM2 * 365) / (1000 * soil.floodEff);
    const modernAnnualM3 = (dailyM3 * 365);
    const savedAnnualM3 = Math.max(0, Math.round(traditionalAnnualM3 - modernAnnualM3));
    const savedPct = Math.round((1 - soil.floodEff / soil.dripEff) * 100);

    const locale = currentLang === 'en' ? 'en-US' : 'ar-EG';
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setVal('res-etc', `${etc.toFixed(2)} mm/d`);
    setVal('res-depth', `${netDepthMm.toFixed(1)} mm`);
    setVal('res-interval', currentLang === 'en' ? `${intervalDays} days` : `${intervalDays} يوم`);
    setVal('res-liters', `${dailyLiters.toLocaleString(locale)} L/d`);
    setVal('res-m3', `${dailyM3.toLocaleString(locale)} m³/d`);
    setVal('res-saved', `${savedAnnualM3.toLocaleString(locale)} m³ (${savedPct}%)`);

    const resultBox = document.getElementById('calc-result');
    resultBox?.classList.remove('hidden');
    if (scrollToResult && window.innerWidth < 768) {
      resultBox?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  [etoCustomEl, calcCropEl, calcSoilEl, calcAreaEl, calcUnitEl].forEach((el) => {
    el?.addEventListener('input', () => calculateScheduling(false));
    el?.addEventListener('change', () => calculateScheduling(false));
  });
  calcBtnEl?.addEventListener('click', () => calculateScheduling(true));
  if (calcAreaEl) calculateScheduling(false);

  /* ── 10. SOIL & WATER SALINITY (EC) INTERPRETER ────────── */
  const soilBtn = document.getElementById('calc-soil-btn');

  function calculateSoilTest(scroll = true) {
    const ecEl = document.getElementById('soil-ec-input');
    const soilTypeEl = document.getElementById('soil-type-select');
    const cropSensEl = document.getElementById('crop-sens-select');
    const resDiv = document.getElementById('soil-test-result');
    if (!ecEl || !resDiv) return;

    const ec = parseFloat(ecEl.value);
    if (isNaN(ec) || ec <= 0) {
      if (scroll) {
        ecEl.focus();
        showToast(currentLang === 'en' ? 'Enter a valid EC value (> 0)' : 'أدخل قيمة EC صحيحة أكبر من صفر');
      }
      return;
    }

    const soilType = soilTypeEl?.value || 'sand';
    const sens = cropSensEl?.value || 'medium';
    const ppm = Math.round(ec * 640);

    // FAO-29 Leaching Requirement estimate: LR = ECw / (5*ECe - ECw)
    const eceThreshold = sens === 'sensitive' ? 1.5 : sens === 'tolerant' ? 4.5 : 2.5;
    const denom = Math.max(0.5, 5 * eceThreshold - ec);
    let lr = Math.round((ec / denom) * 100);
    if (soilType === 'clay') lr += 4;
    if (soilType === 'sand') lr = Math.max(5, lr - 2);
    lr = Math.min(45, Math.max(5, lr));

    const isEn = currentLang === 'en';
    let status, advice, crops;

    if (ec <= 1.2) {
      status = isEn ? 'Low Salinity — Excellent Quality' : 'ملوحة منخفضة — جودة ممتازة للري';
      advice = isEn
        ? 'Safe for direct drip irrigation. Apply standard leaching fraction and balanced NPK fertigation.'
        : 'مناسبة جداً للري بالتنقيط المباشر مع برنامج تسميد متوازن واحتياج غسلي وقائي بسيط.';
      crops = isEn
        ? ['Strawberry & Vegetables', 'Ornamental Turf & Landscape', 'Citrus & Mango']
        : ['الفراولة والخضروات الحساسة', 'النجيل واللاندسكيب', 'الموالح والمانجو'];
    } else if (ec <= 2.8) {
      status = isEn ? 'Moderate Salinity — Managed Leaching Needed' : 'ملوحة متوسطة — تتطلب إدارة غسلية';
      advice = isEn
        ? `Apply ${lr}% leaching fraction in ${soilType} soil, avoid foliar sprinkling during midday heat, and use PC emitters.`
        : `تتطلب زيادة مائية غسلية بنسبة ${lr}% حسب قوام التربة، مع استخدام نقاطات تعويضية للضغط وتجنب الرش وقت الذروة.`;
      crops = isEn
        ? ['Tomato & Wheat', 'Pomegranate & Olive', 'Salt-tolerant Shrubs']
        : ['الطماطم والقمح والذرة', 'الرمان والزيتون', 'شجيرات اللاندسكيب المتحملة'];
    } else {
      status = isEn ? 'High Salinity — Specialized Design & Drainage' : 'ملوحة مرتفعة — تتطلب تصميم ومعالجة خاصة';
      advice = isEn
        ? `Requires ${lr}% leaching fraction, high-frequency pulse drip irrigation, subsurface drainage check, and gypsum/humic amendments.`
        : `تتطلب ${lr}% احتياج غسلي، ري نبضي متكرر بالتنقيط، مراجعة الصرف، وإضافة محسنات التربة (جبس زراعي / هيوميك).`;
      crops = isEn
        ? ['Date Palm & Olive', 'Barley & Alfalfa', 'Jojoba & Bermudagrass']
        : ['النخيل والزيتون', 'الشعير والبرسيم الحجازي', 'النجيل الباسبالوم والجوجوبا'];
    }

    const statusEl = document.getElementById('soil-status-text');
    const lrEl = document.getElementById('soil-lr-value');
    const ppmEl = document.getElementById('soil-ppm-value');
    const adviceEl = document.getElementById('soil-advice-text');
    const cropsEl = document.getElementById('soil-crops-list');

    if (statusEl) statusEl.textContent = status;
    if (lrEl) lrEl.textContent = isEn ? `${lr}% extra water` : `${lr}% مياه إضافية`;
    if (ppmEl) ppmEl.textContent = `${ppm.toLocaleString(isEn ? 'en-US' : 'ar-EG')} PPM`;
    if (adviceEl) adviceEl.textContent = advice;
    if (cropsEl) {
      cropsEl.innerHTML = crops
        .map((c) => `<li class="flex items-center gap-2 text-xs text-muted-foreground"><span class="w-1.5 h-1.5 rounded-full bg-primary shrink-0"></span><span>${c}</span></li>`)
        .join('');
    }

    resDiv.classList.remove('hidden');
    if (scroll && window.innerWidth < 768) {
      resDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  soilBtn?.addEventListener('click', () => calculateSoilTest(true));

  /* ── 11. SMART IRRIGATION ADVISOR ──────────────────────── */
  const advisorState = { type: '', goal: '', source: '' };
  const quizOptions = document.querySelectorAll('.quiz-option');

  function renderAdvisorResult() {
    const resultCard = document.getElementById('advisor-result');
    if (!resultCard) return;
    const isEn = currentLang === 'en';
    const titleEl = document.getElementById('advisor-rec-title');
    const descEl = document.getElementById('advisor-rec-desc');
    const specsEl = document.getElementById('advisor-rec-specs');
    const waBtn = document.getElementById('advisor-wa-btn');

    let title = isEn ? 'Integrated Smart Drip Irrigation System' : 'نظام ري بالتنقيط الذكي المتكامل';
    let desc = isEn
      ? 'Precision hydraulic network using 16 mm GR drip tubing and pressure-compensating zones.'
      : 'شبكة هيدروليكية دقيقة بخراطيم GR 16 مم ومناطق تحكم مستقلة لأعلى كفاءة توزيع.';
    let specs = isEn
      ? ['16 mm GR PC drip laterals & PVC/HDPE mainlines', '2-wire solenoid valves (Rain Bird / Hunter ICD)', 'Hydro-testing & FAO-56 irrigation schedule']
      : ['خطوط تنقيط GR 16 مم مع خطوط رئيسية PVC/HDPE', 'محابس كهرومغناطيسية ونظام تحكم 2-wire', 'اختبار ضغط هيدروليكي وجدول ري FAO-56'];

    if (advisorState.type === 'commercial' || (advisorState.type === 'villa' && advisorState.goal === 'automation')) {
      title = isEn ? 'Automated Landscape Pop-Up & Drip Hybrid' : 'نظام لاندسكيب أوتوماتيك (رش غاطس + تنقيط)';
      desc = isEn
        ? 'Designed for residential compounds and landscapes with Rain Bird ESP-LX-IVM / Hunter decoders.'
        : 'مصمم للكمبوندات والحدائق السكنية مع رشاشات غاطسة ولوحات تحكم ذكية ونظام ديكودر.';
      specs = isEn
        ? ['Head-to-head pop-up sprinklers + GR drip beds', 'Rain Bird ESP-LX-IVM Pro / Hunter ICD controller', 'Solvent welding & butt fusion joints tested to spec']
        : ['رشاشات غاطسة متداخلة + شبكات تنقيط للأحواض', 'لوحات تحكم Rain Bird ESP-LX-IVM Pro / Hunter ICD', 'لحامات سولفنت ولحام حراري مطابقة للمواصفات'];
    } else if (advisorState.type === 'farm') {
      title = isEn ? 'High-Efficiency Agricultural Drip & Fertigation' : 'شبكة ري زراعية موفرة للمياه + تسميد';
      desc = isEn
        ? 'Engineered for productive farms with dual filtration, pressure balancing, and crop-stage scheduling.'
        : 'منظومة للمزارع الإنتاجية تدمج الفلترة الثنائية والتسميد وجدولة الري حسب مراحل المحصول.';
      specs = isEn
        ? ['HDPE/UPVC mainlines with hydro-tested manifolds', 'Dual filtration (Sand/Disc) + Venturi fertigation', 'FAO-56 ETo & Kc seasonal water budget']
        : ['خطوط رئيسية عالية التحمل ومختبرة هيدروليكياً', 'وحدة فلترة ثنائية + نظام تسميد فينتوري', 'ميزانية مائية موسمية بمعادلات FAO-56'];
    }

    if (titleEl) titleEl.textContent = title;
    if (descEl) descEl.textContent = desc;
    if (specsEl) {
      specsEl.innerHTML = specs
        .map((s) => `<li class="flex items-center gap-2 text-xs text-muted-foreground"><span class="w-1.5 h-1.5 rounded-full bg-primary shrink-0"></span><span>${s}</span></li>`)
        .join('');
    }
    if (waBtn) {
      const msg = isEn
        ? `Hello Eng. Ahmed, I used your Irrigation Advisor (${advisorState.type}, goal: ${advisorState.goal}, source: ${advisorState.source}). Let's discuss my project.`
        : `أهلاً مهندس أحمد، استخدمت مستشار الري في موقعك (المشروع: ${advisorState.type}، الهدف: ${advisorState.goal}، المصدر: ${advisorState.source}) وأود التواصل للتصميم أو التنفيذ.`;
      waBtn.href = `https://wa.me/201062756257?text=${encodeURIComponent(msg)}`;
    }
    resultCard.classList.remove('hidden');
  }

  quizOptions.forEach((opt) => {
    opt.addEventListener('click', () => {
      const step = opt.dataset.step;
      const val = opt.dataset.value;
      const parent = opt.closest('.quiz-step');
      parent?.querySelectorAll('.quiz-option').forEach((o) => o.classList.remove('active'));
      opt.classList.add('active');
      if (step === '1') advisorState.type = val;
      if (step === '2') advisorState.goal = val;
      if (step === '3') advisorState.source = val;
      if (advisorState.type && advisorState.goal && advisorState.source) {
        renderAdvisorResult();
      }
    });
  });

  /* ── 12. COMPARISON SLIDER (RTL/LTR safe) ──────────────── */
  const compContainer = document.getElementById('comparison-container');
  if (compContainer) {
    const afterImg = document.getElementById('after-image');
    const handle = document.getElementById('slider-handle');
    let dragging = false;

    const updateSlider = (clientX) => {
      const rect = compContainer.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      if (afterImg) afterImg.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      if (handle) handle.style.left = `${pct}%`;
    };

    compContainer.addEventListener('pointerdown', (e) => {
      dragging = true;
      compContainer.setPointerCapture?.(e.pointerId);
      updateSlider(e.clientX);
    });
    window.addEventListener('pointermove', (e) => {
      if (dragging) updateSlider(e.clientX);
    });
    window.addEventListener('pointerup', () => {
      dragging = false;
    });
  }

  /* ── 13. NETWORKING TOOLS: COPY EMAIL / SHARE / VCARD ──── */
  document.querySelectorAll('.copy-email-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = 'ahmedmoparkjop@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        showToast(currentLang === 'en' ? 'Email copied: ahmedmoparkjop@gmail.com' : 'تم نسخ البريد الإلكتروني: ahmedmoparkjop@gmail.com');
      } catch {
        showToast(email);
      }
    });
  });

  document.querySelectorAll('.copy-link-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const url = window.location.href;
      try {
        if (navigator.share) {
          await navigator.share({ title: document.title, url });
          return;
        }
        await navigator.clipboard.writeText(url);
        showToast(currentLang === 'en' ? 'Portfolio link copied!' : 'تم نسخ رابط البورتفوليو!');
      } catch {
        showToast(currentLang === 'en' ? 'Link ready to share' : 'الرابط جاهز للمشاركة');
      }
    });
  });

  document.querySelectorAll('.download-vcard-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const vcard = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'N:Mobarak;Ahmed;Mohamed;;Eng.',
        'FN:Eng. Ahmed Mohamed Mobarak',
        'TITLE:Landscape & Irrigation Site Engineer',
        'TEL;TYPE=CELL:+201062756257',
        'EMAIL;TYPE=INTERNET:ahmedmoparkjop@gmail.com',
        'ADR;TYPE=HOME:;;Ashmoun;Menoufia;;Egypt',
        'URL:https://ahmed-mobarak.netlify.app',
        'NOTE:LinkedIn: https://www.linkedin.com/in/ahmed-mobarak-eng | Landscape & Agricultural Irrigation',
        'END:VCARD',
      ].join('\r\n');

      const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Ahmed_Mobarak_Engineer.vcf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(currentLang === 'en' ? 'Contact card (.vcf) downloaded!' : 'تم تحميل بطاقة التواصل (.vcf) بنجاح!');
    });
  });

  /* ── 14. FAQ ACCORDION ─────────────────────────────────── */
  document.querySelectorAll('.faq-toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const content = btn.nextElementSibling;
      const icon = btn.querySelector('.faq-icon');
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      content?.classList.toggle('hidden');
      icon?.classList.toggle('rotate-180');
    });
  });

  /* ── 15. PRINT CV BUTTON (CSP-safe, no inline onclick) ─── */
  document.querySelectorAll('.print-cv-btn').forEach((btn) => {
    btn.addEventListener('click', () => window.print());
  });

  /* ── 16. UNIVERSAL CONTACT & NEWSLETTER FORMS ──────────── */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    let lastSubmit = 0;
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (Date.now() - lastSubmit < 3000) return;
      lastSubmit = Date.now();

      const formData = new FormData(contactForm);
      if (formData.get('bot-field')) return;

      const name = String(formData.get('name') || '').trim();
      const email = String(formData.get('email') || '').trim();
      const subject = String(formData.get('subject') || '').trim();
      const message = String(formData.get('message') || '').trim();
      if (!name || !email || !message) return;

      const formatted = [
        `الاسم / Name: ${name}`,
        `البريد / Email: ${email}`,
        `الموضوع / Subject: ${subject}`,
        `الرسالة / Message:\n${message}`
      ].join('\n');

      const waLink = document.getElementById('form-wa-link');
      const mailLink = document.getElementById('form-mail-link');
      const copyBtn = document.getElementById('form-copy-btn');
      const optionsBox = document.getElementById('contact-send-options');

      if (waLink) waLink.href = `https://wa.me/201062756257?text=${encodeURIComponent(formatted)}`;
      if (mailLink) mailLink.href = `mailto:ahmedmoparkjop@gmail.com?subject=${encodeURIComponent(subject || 'Portfolio Inquiry')}&body=${encodeURIComponent(formatted)}`;
      if (copyBtn) {
        copyBtn.onclick = async () => {
          try {
            await navigator.clipboard.writeText(formatted);
            showToast(currentLang === 'en' ? 'Message copied!' : 'تم نسخ نص الرسالة!');
          } catch {
            showToast(email);
          }
        };
      }

      const btn = document.getElementById('submit-btn');
      const label = btn?.querySelector('.btn-label');
      const origText = label?.textContent || '';
      if (btn) btn.disabled = true;
      if (label) label.textContent = currentLang === 'en' ? 'Preparing...' : 'جاري التجهيز...';

      let deliveredViaNetlify = false;
      if (window.location.hostname.endsWith('netlify.app')) {
        try {
          const res = await fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams(formData).toString(),
          });
          deliveredViaNetlify = res.ok;
        } catch {
          deliveredViaNetlify = false;
        }
      }

      if (btn) btn.disabled = false;
      if (label) label.textContent = origText;

      if (deliveredViaNetlify) {
        contactForm.reset();
        showToast(currentLang === 'en' ? 'Message sent successfully!' : 'تم إرسال رسالتك بنجاح!');
      } else {
        optionsBox?.classList.remove('hidden');
        optionsBox?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        showToast(currentLang === 'en' ? 'Message ready — choose WhatsApp or Email below!' : 'رسالتك جاهزة — اختر الإرسال عبر واتساب أو البريد بالأسفل!');
      }
    });
  }

  document.querySelectorAll('.newsletter-form').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (!input?.value) return;
      try {
        const formData = new FormData(form);
        await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(formData).toString(),
        });
      } catch {
        // graceful fallback
      }
      form.reset();
      showToast(currentLang === 'en' ? 'Subscribed! Follow LinkedIn & Telegram too.' : 'تم تسجيل بريدك! انضم أيضاً لقناة التليجرام وLinkedIn.');
    });
  });
});
