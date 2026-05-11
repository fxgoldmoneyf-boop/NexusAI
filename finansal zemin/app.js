/**
 * MAAŞ GÜNÜ — Ana JavaScript
 */

const AppState = {
  currentStep: 1,
  totalSteps: 7,
  theme: localStorage.getItem('theme') || 'dark',
  data: {
    income: 0,
    expenses: {
      fixed: [{ id: 'f1', name: 'Kira/Kredi', amount: 0 }],
      variable: 0
    },
    emergency: {
      monthsTarget: 3,
      currentSavings: 0
    },
    debts: [
      { id: 'd1', name: 'Kredi Kartı', amount: 0 }
    ],
    investments: {
      bes: 0,
      market: 0
    },
    delegation: {
      monthlyCost: 0
    },
    reserve: 0
  }
};

const StepsData = [
  { id: 1, title: 'Finansal Zemin', desc: 'Yaşama maliyetinizi ve gelirinizi belirleyin.', short: 'Zemin' },
  { id: 2, title: 'Acil Durum', desc: '3-6 aylık güvenlik ağınızı oluşturun.', short: 'Acil Fon' },
  { id: 3, title: 'Borçlar', desc: 'Kartopu yöntemiyle borçlarınızı eritin.', short: 'Borçlar' },
  { id: 4, title: 'Yatırım', desc: 'Bileşik getirinin gücüyle geleceği inşa edin.', short: 'Yatırım' },
  { id: 5, title: 'Otomasyon', desc: 'Sistemi otomatik pilota bağlayın.', short: 'Otomasyon' },
  { id: 6, title: 'Zamanı Satın Al', desc: 'Saatinizin değerini bilin.', short: 'Zaman' },
  { id: 7, title: 'Rezerv & Özet', desc: 'Esneklik payı bırakın ve büyük resmi görün.', short: 'Özet' }
];

// --- INIT ---
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavigation();
  initThemeToggle();
  renderApp();
});

// --- RENDER APP SHELL ---
function renderApp() {
  renderStepNav();
  updateProgressBar();
  updateBottomNav();
  renderCurrentStep();
}

// --- THEME ---
function initTheme() {
  document.documentElement.setAttribute('data-theme', AppState.theme);
}
function initThemeToggle() {
  const btn = document.getElementById('btn-theme-toggle');
  if(btn) {
    btn.addEventListener('click', () => {
      AppState.theme = AppState.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', AppState.theme);
      initTheme();
      // Grafik varsa yeniden çiz
      if(window.appChart) window.appChart.update();
    });
  }
}

// --- NAVIGATION ---
function initNavigation() {
  document.getElementById('btn-prev').addEventListener('click', () => {
    if (AppState.currentStep > 1) {
      AppState.currentStep--;
      renderApp();
    }
  });
  
  document.getElementById('btn-next').addEventListener('click', () => {
    if (AppState.currentStep < AppState.totalSteps) {
      AppState.currentStep++;
      renderApp();
    }
  });
}

function renderStepNav() {
  const container = document.getElementById('step-nav-inner');
  const dotsContainer = document.getElementById('step-dots');
  
  let pillsHtml = '';
  let dotsHtml = '';
  
  StepsData.forEach(step => {
    const isActive = step.id === AppState.currentStep;
    const isDone = step.id < AppState.currentStep;
    
    let classes = 'step-pill';
    if (isActive) classes += ' active';
    if (isDone) classes += ' done';
    
    pillsHtml += `
      <button class="${classes}" onclick="goToStep(${step.id})">
        <span class="step-pill-num">${step.id}</span>
        <span class="step-num-text">${step.short}</span>
      </button>
    `;
    
    let dotClasses = 'step-dot';
    if (isActive) dotClasses += ' active';
    if (isDone) dotClasses += ' done';
    dotsHtml += `<div class="${dotClasses}"></div>`;
  });
  
  container.innerHTML = pillsHtml;
  dotsContainer.innerHTML = dotsHtml;
  
  // Scroll to active pill
  const activePill = container.querySelector('.active');
  if (activePill) {
    const nav = document.querySelector('.step-nav');
    nav.scrollLeft = activePill.offsetLeft - (nav.offsetWidth / 2) + (activePill.offsetWidth / 2);
  }
}

function updateProgressBar() {
  const fill = document.getElementById('progress-bar-fill');
  const label = document.getElementById('progress-label');
  const pct = (AppState.currentStep / AppState.totalSteps) * 100;
  
  fill.style.width = `${pct}%`;
  label.textContent = `Adım ${AppState.currentStep} / ${AppState.totalSteps}`;
}

function updateBottomNav() {
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  
  btnPrev.disabled = AppState.currentStep === 1;
  btnNext.disabled = AppState.currentStep === AppState.totalSteps;
  
  if (AppState.currentStep === AppState.totalSteps) {
    btnNext.style.display = 'none';
  } else {
    btnNext.style.display = 'inline-flex';
  }
}

window.goToStep = function(stepId) {
  AppState.currentStep = stepId;
  renderApp();
};

// --- RENDER CURRENT STEP ---
function renderCurrentStep() {
  const main = document.getElementById('app-main');
  const step = StepsData[AppState.currentStep - 1];
  
  let contentHtml = '';
  
  switch(AppState.currentStep) {
    case 1: contentHtml = renderStep1(); break;
    case 2: contentHtml = renderStep2(); break;
    case 3: contentHtml = renderStep3(); break;
    case 4: contentHtml = renderStep4(); break;
    case 5: contentHtml = renderStep5(); break;
    case 6: contentHtml = renderStep6(); break;
    case 7: contentHtml = renderStep7(); break;
    default: 
      contentHtml = `<div class="card"><p style="color:var(--color-text-muted)">Bölüm geliştiriliyor...</p></div>`;
  }
  
  main.innerHTML = `
    <div class="step-panel active">
      <div class="step-header">
        <div class="step-badge">Adım ${step.id}</div>
        <h1 class="step-title">${step.title}</h1>
        <p class="step-desc">${step.desc}</p>
      </div>
      ${contentHtml}
    </div>
  `;
  
  attachStepEvents(AppState.currentStep);
}

// --- STEP 1: FİNANSAL ZEMİN ---
function renderStep1() {
  const data = AppState.data;
  
  // Hesaplamalar
  const totalFixed = data.expenses.fixed.reduce((sum, item) => sum + item.amount, 0);
  const totalLiving = totalFixed + data.expenses.variable;
  const ratio = data.income > 0 ? (totalLiving / data.income) * 100 : 0;
  
  let statusClass = 'status-green';
  let statusText = 'Harika';
  if (ratio > 65) { statusClass = 'status-red'; statusText = 'Kritik'; }
  else if (ratio > 50) { statusClass = 'status-yellow'; statusText = 'Dikkat'; }

  // Sabit gider listesi HTML
  let fixedExpensesHtml = data.expenses.fixed.map(exp => `
    <div class="expense-row" data-id="${exp.id}">
      <input type="text" class="form-input exp-name" value="${exp.name}" placeholder="Gider Adı">
      <input type="number" class="form-input exp-amount" value="${exp.amount || ''}" placeholder="0 ₺">
      <button class="btn-del" onclick="deleteFixedExpense('${exp.id}')">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
      </button>
    </div>
  `).join('');

  return `
    <!-- Gelir -->
    <div class="card">
      <label class="form-label">Aylık Net Geliriniz</label>
      <div class="income-input-wrap">
        <span class="income-prefix">₺</span>
        <input type="number" id="input-income" class="form-input" value="${data.income || ''}" placeholder="0">
      </div>
    </div>

    <!-- Sabit Giderler -->
    <div class="card">
      <div class="card-title">Aylık Sabit Giderler</div>
      <div class="expense-list" id="fixed-expenses-list">
        ${fixedExpensesHtml}
      </div>
      <button class="btn-add mt-2" onclick="addFixedExpense()" style="margin-top: 10px;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Sabit Gider Ekle
      </button>
    </div>

    <!-- Değişken Giderler -->
    <div class="card">
      <div class="card-title">Aylık Tahmini Değişken Gider</div>
      <div class="form-row">
        <input type="number" id="input-variable-exp" class="form-input" value="${data.expenses.variable || ''}" placeholder="Market, dışarıda yeme, ulaşım vb.">
      </div>
    </div>

    <!-- Metrikler -->
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-label">Toplam Yaşama Maliyeti</div>
        <div class="metric-value">${formatCurrency(totalLiving)}</div>
        <div class="metric-sub">Sabit + Değişken</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Gelire Oranı (Hedef: %50 altı)</div>
        <div class="metric-value" style="display:flex;align-items:center;gap:8px;">
          %${Math.round(ratio)}
          <span class="status-badge ${statusClass}">${statusText}</span>
        </div>
      </div>
    </div>
    
    <div class="note-box ${ratio > 50 ? 'warning' : 'success'}">
      <div class="note-box-icon">💡</div>
      <div>
        ${ratio > 50 
          ? 'Yaşama maliyetiniz %50 sınırını aşıyor. Lüks tüketimleri veya gereksiz abonelikleri kısmayı değerlendirin.' 
          : 'Harika! Yaşama maliyetiniz kontrol altında, diğer adımlara sağlam bir zeminle geçebilirsiniz.'}
      </div>
    </div>
  `;
}

// --- STEP 1 ACTIONS ---
window.addFixedExpense = function() {
  const newId = 'f' + Date.now();
  AppState.data.expenses.fixed.push({ id: newId, name: '', amount: 0 });
  renderCurrentStep();
};

window.deleteFixedExpense = function(id) {
  AppState.data.expenses.fixed = AppState.data.expenses.fixed.filter(e => e.id !== id);
  renderCurrentStep();
};

// --- STEP 2: ACİL DURUM FONU ---
function renderStep2() {
  const data = AppState.data;
  const totalFixed = data.expenses.fixed.reduce((sum, item) => sum + item.amount, 0);
  const totalLiving = totalFixed + data.expenses.variable;
  
  const targetAmount = totalLiving * data.emergency.monthsTarget;
  const missingAmount = Math.max(0, targetAmount - data.emergency.currentSavings);
  const pct = targetAmount > 0 ? Math.min(100, (data.emergency.currentSavings / targetAmount) * 100) : 0;
  
  // SVG Progress Ring Hesaplamaları
  const radius = 40;
  const circum = 2 * Math.PI * radius;
  const strokeDashoffset = circum - (pct / 100) * circum;
  
  return `
    <div class="card">
      <div class="card-title">Hedef Süre Seçimi</div>
      <div class="toggle-group">
        <button class="toggle-btn ${data.emergency.monthsTarget === 3 ? 'active' : ''}" onclick="setEmergencyMonths(3)">3 Aylık (Temel)</button>
        <button class="toggle-btn ${data.emergency.monthsTarget === 6 ? 'active' : ''}" onclick="setEmergencyMonths(6)">6 Aylık (Güvenli)</button>
      </div>
      <p style="font-size:var(--font-size-xs); color:var(--color-text-secondary);">
        1. Adımdaki aylık yaşama maliyetinize (${formatCurrency(totalLiving)}) göre hesaplanır.
      </p>
    </div>

    <div class="card">
      <div class="card-title">Fon Durumu</div>
      <div class="form-group">
        <label class="form-label">Mevcut Acil Durum Birikimi</label>
        <div class="income-input-wrap">
          <span class="income-prefix">₺</span>
          <input type="number" id="input-emergency-savings" class="form-input" value="${data.emergency.currentSavings || ''}" placeholder="0">
        </div>
      </div>
    </div>

    <div class="card">
      <div class="progress-ring-wrap">
        <div class="ring-container">
          <svg class="progress-ring-svg" width="100" height="100">
            <circle cx="50" cy="50" r="${radius}" fill="transparent" stroke="var(--color-border-input)" stroke-width="8" />
            <circle cx="50" cy="50" r="${radius}" fill="transparent" stroke="var(--color-accent)" stroke-width="8" stroke-dasharray="${circum}" stroke-dashoffset="${strokeDashoffset}" stroke-linecap="round" style="transition: stroke-dashoffset 0.5s ease" />
          </svg>
          <div class="progress-ring-text">%${Math.round(pct)}</div>
        </div>
        <div class="progress-ring-info">
          <div class="metric-label">Hedeflenen Fon (${data.emergency.monthsTarget} Ay)</div>
          <div class="metric-value">${formatCurrency(targetAmount)}</div>
          <div style="margin-top:8px;">
            <div class="metric-label">Eksik Kalan Miktar</div>
            <div class="metric-value" style="color: ${missingAmount === 0 ? 'var(--color-green)' : 'var(--color-text-primary)'}">
              ${formatCurrency(missingAmount)}
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="note-box success">
      <div class="note-box-icon">💰</div>
      <div>Bu parayı günlük vadeli mevduat veya para piyasası fonu gibi hemen nakde çevrilebilen, risksiz araçlarda tutmalısınız.</div>
    </div>
  `;
}

// --- STEP 2 ACTIONS ---
window.setEmergencyMonths = function(months) {
  AppState.data.emergency.monthsTarget = months;
  renderCurrentStep();
};

// --- STEP 3: BORÇLAR ---
function renderStep3() {
  const data = AppState.data;
  const totalDebt = data.debts.reduce((sum, item) => sum + item.amount, 0);
  const income = data.income;
  const debtRatio = income > 0 ? (totalDebt / income) * 100 : 0;
  
  // Sıralı borçlar (Kartopu: Küçükten büyüğe)
  const sortedDebts = [...data.debts].sort((a, b) => a.amount - b.amount);
  
  let debtsHtml = sortedDebts.map((debt, index) => `
    <div class="expense-row" data-id="${debt.id}" style="grid-template-columns: 24px 1fr 140px 36px; gap: 8px; margin-bottom: 8px;">
      <div style="width:24px; height:24px; border-radius:50%; background:var(--color-bg-tertiary); color:var(--color-text-secondary); display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:700;">${index + 1}</div>
      <input type="text" class="form-input debt-name" value="${debt.name}" placeholder="Borç Adı (Kredi vs.)">
      <input type="number" class="form-input debt-amount" value="${debt.amount || ''}" placeholder="0 ₺">
      <button class="btn-del" onclick="deleteDebt('${debt.id}')">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
      </button>
    </div>
  `).join('');
  
  if (sortedDebts.length === 0) debtsHtml = '<p class="empty-state">Borcunuz yok mu? Harika! 🎉</p>';

  return `
    <div class="card">
      <div class="card-title">Borç Kartopu Listeniz</div>
      <div class="expense-list" id="debts-list">
        ${debtsHtml}
      </div>
      <button class="btn-add mt-2" onclick="addDebt()" style="margin-top: 10px;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Borç Ekle
      </button>
    </div>

    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-label">Toplam Borç</div>
        <div class="metric-value" style="color:var(--color-red);">${formatCurrency(totalDebt)}</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Borç / Gelir Oranı</div>
        <div class="metric-value">%${Math.round(debtRatio)}</div>
      </div>
    </div>

    <div class="note-box warning">
      <div class="note-box-icon">⛄</div>
      <div>
        <strong>Kartopu Metodu:</strong> Borçlarınızı faiz oranına bakmaksızın küçükten büyüğe doğru sıraladık. 
        Motivasyon kazanmak için önce en küçük borcu bitirmeye odaklanın!
      </div>
    </div>
  `;
}

// --- STEP 3 ACTIONS ---
window.addDebt = function() {
  const newId = 'd' + Date.now();
  AppState.data.debts.push({ id: newId, name: '', amount: 0 });
  renderCurrentStep();
};

window.deleteDebt = function(id) {
  AppState.data.debts = AppState.data.debts.filter(d => d.id !== id);
  renderCurrentStep();
};

// --- STEP 4: YATIRIM ---
function renderStep4() {
  const data = AppState.data;
  const totalInv = data.investments.bes + data.investments.market;
  const invRatio = data.income > 0 ? (totalInv / data.income) * 100 : 0;

  return `
    <div class="card">
      <div class="card-title">Aylık Yatırım Tutarları</div>
      <div class="form-group">
        <label class="form-label">BES (Bireysel Emeklilik)</label>
        <div class="income-input-wrap">
          <span class="income-prefix">₺</span>
          <input type="number" id="input-inv-bes" class="form-input" value="${data.investments.bes || ''}" placeholder="0">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Borsa / Fon / Altın</label>
        <div class="income-input-wrap">
          <span class="income-prefix">₺</span>
          <input type="number" id="input-inv-market" class="form-input" value="${data.investments.market || ''}" placeholder="0">
        </div>
      </div>
    </div>

    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-label">Toplam Yatırım</div>
        <div class="metric-value" style="color:var(--color-green);">${formatCurrency(totalInv)}</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Gelire Oranı</div>
        <div class="metric-value">%${Math.round(invRatio)}</div>
      </div>
    </div>

    <div class="note-box success">
      <div class="note-box-icon">📈</div>
      <div>
        <strong>Bileşik Getirinin Gücü:</strong> Yılda ortalama %10 reel getiri elde ederseniz, yatırımlarınız yaklaşık her 7 yılda bir ikiye katlanır! Erken başlamak en büyük avantajdır.
      </div>
    </div>
  `;
}

// --- STEP 5: OTOMASYON ---
function renderStep5() {
  const data = AppState.data;
  
  // Otomatik ödemeler listesini derle
  const autoList = [];
  
  // 1. Acil Fon Hedefi (Eğer eksikse aylık bir miktar ayırmalı, şimdilik basitçe maaşın %10'u gibi veya özel bir formül yok. Biz toplam eksiği gösterip uyarı yapıyoruz)
  const totalFixed = data.expenses.fixed.reduce((sum, item) => sum + item.amount, 0);
  const totalLiving = totalFixed + data.expenses.variable;
  const targetEmergency = totalLiving * data.emergency.monthsTarget;
  const missingEmergency = Math.max(0, targetEmergency - data.emergency.currentSavings);
  if (missingEmergency > 0) {
    autoList.push({ name: 'Acil Fon Takviyesi (Öneri)', amount: data.income * 0.1 }); // Gelirin %10'u önerisi
  }
  
  // 2. Yatırımlar
  if (data.investments.bes > 0) autoList.push({ name: 'BES Otomatik Ödeme', amount: data.investments.bes });
  if (data.investments.market > 0) autoList.push({ name: 'Borsa/Fon Düzenli Alım', amount: data.investments.market });
  
  // 3. Sabit Giderler
  data.expenses.fixed.forEach(f => {
    if (f.amount > 0) autoList.push({ name: `${f.name} (Otomatik Ödeme)`, amount: f.amount });
  });

  const listHtml = autoList.length > 0 
    ? autoList.map(item => `
        <div class="automation-item">
          <div class="automation-item-left">
            <div class="automation-dot"></div>
            <div class="automation-name">${item.name}</div>
          </div>
          <div class="automation-amount">${formatCurrency(item.amount)}</div>
        </div>
      `).join('')
    : '<p class="empty-state">Henüz otomatikleştirilecek bir kalem bulunamadı.</p>';

  return `
    <div class="card">
      <div class="card-title">Maaş Günü Otomatik Havale Planı</div>
      <p style="font-size:var(--font-size-sm); color:var(--color-text-secondary); margin-bottom:16px;">
        "Önce kendinize ödeyin." Maaşınız yattığı gün, bu tutarların otomatik olarak ilgili hesaplara transfer edilmesini sağlayın.
      </p>
      <div class="automation-list">
        ${listHtml}
      </div>
    </div>

    <div class="note-box warning">
      <div class="note-box-icon">✂️</div>
      <div>
        <strong>İpucu:</strong> Sabit giderlerinizi kredi kartından otomatik ödemeye verip, maaş gününde sadece kredi kartı ekstresinin tamamını ödeyecek şekilde tek bir otomatik talimat verebilirsiniz. Gereksiz abonelikleri iptal etmeyi unutmayın.
      </div>
    </div>
  `;
}

// --- STEP 6: ZAMANI SATIN AL ---
function renderStep6() {
  const data = AppState.data;
  const hourlyRate = data.income > 0 ? data.income / 160 : 0; // Ayda 160 saat varsayımı
  
  return `
    <div class="card">
      <div class="card-title">Saatlik Ücretiniz</div>
      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-label">Tahmini Saatlik Ücretiniz</div>
          <div class="metric-value">${formatCurrency(hourlyRate)} / saat</div>
          <div class="metric-sub">Aylık maaş ÷ 160 saat</div>
        </div>
      </div>
      <p style="font-size:var(--font-size-sm); color:var(--color-text-secondary); margin-top:16px;">
        Zamanınızı alan ama delege edebileceğiniz işlerin (temizlik, ütü, teslimat vb.) maliyeti sizin saatlik ücretinizden düşükse, bu işleri başkasına devretmek finansal olarak mantıklıdır.
      </p>
    </div>

    <div class="card">
      <div class="card-title">Delege Edilecek İşler Bütçesi</div>
      <div class="form-group">
        <label class="form-label">Aylık Delege Maliyeti (Temizlik, Yemek vs.)</label>
        <div class="income-input-wrap">
          <span class="income-prefix">₺</span>
          <input type="number" id="input-delegation" class="form-input" value="${data.delegation.monthlyCost || ''}" placeholder="0">
        </div>
      </div>
    </div>
  `;
}

// --- STEP 7: REZERV & ÖZET (CHART) ---
function renderStep7() {
  const data = AppState.data;
  
  // Hesaplamalar
  const totalFixed = data.expenses.fixed.reduce((sum, item) => sum + item.amount, 0);
  const totalLiving = totalFixed + data.expenses.variable;
  const totalDebt = data.debts.reduce((sum, item) => sum + item.amount, 0);
  const totalInv = data.investments.bes + data.investments.market;
  const delegation = data.delegation.monthlyCost;
  
  // Kalan Para (Serbest)
  const totalUsed = totalLiving + totalDebt + totalInv + delegation + data.reserve;
  const freeMoney = data.income - totalUsed;
  
  return `
    <div class="card">
      <div class="card-title">Öngörülmez Gider Rezervi</div>
      <p style="font-size:var(--font-size-sm); color:var(--color-text-secondary); margin-bottom:16px;">
        Acil fondan ayrı olarak, bütçede esneklik sağlaması için ayırdığınız aylık tampon miktar.
      </p>
      <div class="form-group">
        <label class="form-label">Aylık Rezerv Miktarı</label>
        <div class="income-input-wrap">
          <span class="income-prefix">₺</span>
          <input type="number" id="input-reserve" class="form-input" value="${data.reserve || ''}" placeholder="0">
        </div>
      </div>
    </div>

    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-label">Kalan Serbest Para</div>
        <div class="metric-value" style="color: ${freeMoney < 0 ? 'var(--color-red)' : 'var(--color-green)'}">
          ${formatCurrency(freeMoney)}
        </div>
        <div class="metric-sub">${freeMoney < 0 ? 'Gelirinizden fazlasını harcıyorsunuz!' : 'Özgürce harcayabileceğiniz tutar.'}</div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Bütçe Dağılımınız</div>
      <div class="chart-wrap">
        <canvas id="budgetChart"></canvas>
      </div>
      <div id="chart-legend" class="chart-legend"></div>
    </div>

    <button class="btn btn-primary btn-full mt-4" style="margin-top: 20px; padding: 14px;" onclick="openSummaryModal()">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
      Tam Özeti Gör ve Değerlendir
    </button>
  `;
}

// --- CHART.JS LOGIC ---
function renderChart() {
  const ctx = document.getElementById('budgetChart');
  if (!ctx) return;
  
  const data = AppState.data;
  const totalFixed = data.expenses.fixed.reduce((sum, item) => sum + item.amount, 0);
  const living = totalFixed + data.expenses.variable;
  const debt = data.debts.reduce((sum, item) => sum + item.amount, 0);
  const inv = data.investments.bes + data.investments.market;
  const del = data.delegation.monthlyCost;
  const res = data.reserve;
  
  const used = living + debt + inv + del + res;
  const free = Math.max(0, data.income - used); // Negatifse pastada göstermeyiz
  
  const chartData = [living, inv, debt, del, res, free];
  const total = chartData.reduce((a, b) => a + b, 0);
  
  const labels = ['Yaşama Maliyeti', 'Yatırım', 'Borç Ödemesi', 'Zaman/Delege', 'Rezerv', 'Serbest Para'];
  
  const computedStyle = getComputedStyle(document.documentElement);
  const c1 = computedStyle.getPropertyValue('--chart-1').trim() || '#6366f1';
  const c2 = computedStyle.getPropertyValue('--chart-2').trim() || '#22c55e';
  const c3 = computedStyle.getPropertyValue('--chart-4').trim() || '#ef4444'; // Borç kırmızı
  const c4 = computedStyle.getPropertyValue('--chart-3').trim() || '#f59e0b';
  const c5 = computedStyle.getPropertyValue('--chart-6').trim() || '#8b5cf6';
  const c6 = computedStyle.getPropertyValue('--chart-5').trim() || '#3b82f6';
  
  const bgColors = [c1, c2, c3, c4, c5, c6];

  if (window.appChart) {
    window.appChart.destroy();
  }

  window.appChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: chartData,
        backgroundColor: bgColors,
        borderWidth: 0,
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      cutout: '75%',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(context) {
              const val = context.raw || 0;
              const pct = total > 0 ? Math.round((val / total) * 100) : 0;
              return ` ${formatCurrency(val)} (%${pct})`;
            }
          }
        }
      }
    }
  });

  // Custom Legend
  const legendContainer = document.getElementById('chart-legend');
  if (legendContainer) {
    legendContainer.innerHTML = labels.map((label, i) => {
      const val = chartData[i];
      const pct = total > 0 ? Math.round((val / total) * 100) : 0;
      return `
        <div class="legend-item">
          <div class="legend-dot" style="background-color: ${bgColors[i]}"></div>
          <div class="legend-label">${label}</div>
          <div class="legend-pct">%${pct}</div>
        </div>
      `;
    }).join('');
  }
}

// --- ATTACH EVENTS ---
function attachStepEvents(stepId) {
  if (stepId === 1) {
    const incomeInput = document.getElementById('input-income');
    const variableInput = document.getElementById('input-variable-exp');
    
    if(incomeInput) {
      incomeInput.addEventListener('input', (e) => {
        AppState.data.income = Number(e.target.value);
        updateStepMetricsDebounced(1);
      });
    }
    
    if(variableInput) {
      variableInput.addEventListener('input', (e) => {
        AppState.data.expenses.variable = Number(e.target.value);
        updateStepMetricsDebounced(1);
      });
    }

    const list = document.getElementById('fixed-expenses-list');
    if(list) {
      list.addEventListener('input', (e) => {
        const row = e.target.closest('.expense-row');
        if(!row) return;
        const id = row.dataset.id;
        const exp = AppState.data.expenses.fixed.find(x => x.id === id);
        if(exp) {
          if(e.target.classList.contains('exp-name')) exp.name = e.target.value;
          if(e.target.classList.contains('exp-amount')) exp.amount = Number(e.target.value);
          updateStepMetricsDebounced(1);
        }
      });
    }
  }
  
  if (stepId === 2) {
    const savingsInput = document.getElementById('input-emergency-savings');
    if(savingsInput) {
      savingsInput.addEventListener('input', (e) => {
        AppState.data.emergency.currentSavings = Number(e.target.value);
        updateStepMetricsDebounced(2);
      });
    }
  }

  if (stepId === 3) {
    const list = document.getElementById('debts-list');
    if(list) {
      list.addEventListener('input', (e) => {
        const row = e.target.closest('.expense-row');
        if(!row) return;
        const id = row.dataset.id;
        const debt = AppState.data.debts.find(x => x.id === id);
        if(debt) {
          if(e.target.classList.contains('debt-name')) debt.name = e.target.value;
          if(e.target.classList.contains('debt-amount')) debt.amount = Number(e.target.value);
          updateStepMetricsDebounced(3);
        }
      });
    }
  }

  if (stepId === 4) {
    const besInput = document.getElementById('input-inv-bes');
    const marketInput = document.getElementById('input-inv-market');
    
    if(besInput) {
      besInput.addEventListener('input', (e) => {
        AppState.data.investments.bes = Number(e.target.value);
        updateStepMetricsDebounced(4);
      });
    }
    if(marketInput) {
      marketInput.addEventListener('input', (e) => {
        AppState.data.investments.market = Number(e.target.value);
        updateStepMetricsDebounced(4);
      });
    }
  }

  if (stepId === 6) {
    const delInput = document.getElementById('input-delegation');
    if(delInput) {
      delInput.addEventListener('input', (e) => {
        AppState.data.delegation.monthlyCost = Number(e.target.value);
        updateStepMetricsDebounced(6);
      });
    }
  }

  if (stepId === 7) {
    const resInput = document.getElementById('input-reserve');
    if(resInput) {
      resInput.addEventListener('input', (e) => {
        AppState.data.reserve = Number(e.target.value);
        updateStepMetricsDebounced(7);
      });
    }
    // Render Chart for step 7 initially
    setTimeout(renderChart, 50);
  }
}

let timeoutId;
function updateStepMetricsDebounced(expectedStep) {
  clearTimeout(timeoutId);
  timeoutId = setTimeout(() => {
    if(AppState.currentStep === expectedStep) {
      renderCurrentStep();
      if(expectedStep === 7) renderChart();
    }
  }, 400);
}

// --- MODALS & CLAUDE INTEGRATION ---
function openSummaryModal() {
  const modal = document.getElementById('modal-summary');
  const backdrop = document.getElementById('modal-backdrop');
  const content = document.getElementById('summary-content');
  
  const d = AppState.data;
  const totalFixed = d.expenses.fixed.reduce((sum, item) => sum + item.amount, 0);
  const totalLiving = totalFixed + d.expenses.variable;
  const totalDebt = d.debts.reduce((sum, item) => sum + item.amount, 0);
  const totalInv = d.investments.bes + d.investments.market;
  const used = totalLiving + totalDebt + totalInv + d.delegation.monthlyCost + d.reserve;
  const freeMoney = d.income - used;
  
  content.innerHTML = `
    <div class="summary-row">
      <span class="summary-key">Aylık Net Gelir</span>
      <span class="summary-val text-green">${formatCurrency(d.income)}</span>
    </div>
    <div class="summary-row">
      <span class="summary-key">Yaşama Maliyeti</span>
      <span class="summary-val">${formatCurrency(totalLiving)}</span>
    </div>
    <div class="summary-row">
      <span class="summary-key">Toplam Borç Ödemesi</span>
      <span class="summary-val text-red">${formatCurrency(totalDebt)}</span>
    </div>
    <div class="summary-row">
      <span class="summary-key">Yatırım & Tasarruf</span>
      <span class="summary-val">${formatCurrency(totalInv)}</span>
    </div>
    <div class="summary-row">
      <span class="summary-key">Kalan Serbest Para</span>
      <span class="summary-val text-accent">${formatCurrency(freeMoney)}</span>
    </div>
    
    <div class="divider"></div>
    <p style="font-size:var(--font-size-sm); color:var(--color-text-secondary); margin-bottom:12px;">
      Bu verileri kullanarak yapay zekadan (Claude) kişiselleştirilmiş bir finansal değerlendirme alabilirsiniz.
    </p>
  `;
  
  modal.style.display = 'flex';
  backdrop.style.display = 'block';
  
  // Claude Button
  const btnClaude = document.getElementById('btn-claude-eval');
  btnClaude.onclick = sendPrompt;
}

function sendPrompt() {
  const d = AppState.data;
  const prompt = `
Merhaba Claude, benim finansal durumum şu şekilde:
- Gelirim: ${d.income} ₺
- Yaşama Maliyetim: ${d.expenses.fixed.reduce((a,b)=>a+b.amount,0) + d.expenses.variable} ₺
- Acil Fonum: ${d.emergency.currentSavings} ₺ (Hedef: ${d.emergency.monthsTarget} aylık)
- Borçlarım: Toplam ${d.debts.reduce((a,b)=>a+b.amount,0)} ₺
- Yatırımlarım: BES ${d.investments.bes} ₺, Borsa ${d.investments.market} ₺
- Öngörülmez Rezerv: ${d.reserve} ₺
- Zaman Delege Gideri: ${d.delegation.monthlyCost} ₺

Maaş Günü 7 Adım çerçevesine göre bu durumu analiz edip bana çok kısa (3-4 cümlelik) aksiyon odaklı bir tavsiye verir misin?
  `;
  
  // Burada spec gereği alert, console veya panoya kopyalama yapabiliriz.
  // Prompt'u konsola basıp alert veriyoruz çünkü gerçek bir API key yok.
  console.log("CLAUDE PROMPT:\n" + prompt);
  alert("Prompt hazırlandı ve konsola yazdırıldı. (Gerçek projede Claude API'ye veya panoya kopyalanır.)");
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  const backdrop = document.getElementById('modal-backdrop');
  if(modal) modal.style.display = 'none';
  if(backdrop) backdrop.style.display = 'none';
}

// Modal Event Listeners
document.querySelectorAll('.modal-close').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const modalId = e.currentTarget.getAttribute('data-modal');
    closeModal(modalId);
  });
});
document.getElementById('modal-backdrop').addEventListener('click', () => {
  closeModal('modal-summary');
  closeModal('modal-history');
});

// --- INDEXEDDB & HISTORY ---
const DB_NAME = 'MaasGunuDB';
const STORE_NAME = 'monthlyData';

function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'monthId' });
      }
    };
  });
}

async function saveCurrentMonth() {
  const db = await initDB();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  const store = tx.objectStore(STORE_NAME);
  
  const d = new Date();
  const monthId = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  
  const record = {
    monthId: monthId,
    timestamp: Date.now(),
    data: JSON.parse(JSON.stringify(AppState.data))
  };
  
  store.put(record);
  
  tx.oncomplete = () => {
    alert(`${monthId} dönemi başarıyla kaydedildi!`);
  };
}

async function loadHistory() {
  const db = await initDB();
  const tx = db.transaction(STORE_NAME, 'readonly');
  const store = tx.objectStore(STORE_NAME);
  const request = store.getAll();
  
  request.onsuccess = () => {
    const records = request.result.sort((a,b) => b.timestamp - a.timestamp); // Yeni en üstte
    renderHistoryModal(records);
  };
}

function renderHistoryModal(records) {
  const modal = document.getElementById('modal-history');
  const backdrop = document.getElementById('modal-backdrop');
  const list = document.getElementById('history-list');
  
  if (records.length === 0) {
    list.innerHTML = '<p class="empty-state">Henüz kayıtlı ay yok.</p>';
  } else {
    list.innerHTML = records.map(r => `
      <div class="history-item">
        <div>
          <div class="history-month">${r.monthId}</div>
          <div class="history-meta">Gelir: ${formatCurrency(r.data.income)}</div>
        </div>
        <button class="btn btn-secondary btn-sm" onclick="loadRecord('${r.monthId}')">Yükle</button>
      </div>
    `).join('');
  }
  
  modal.style.display = 'flex';
  backdrop.style.display = 'block';
}

window.loadRecord = async function(monthId) {
  const db = await initDB();
  const tx = db.transaction(STORE_NAME, 'readonly');
  const store = tx.objectStore(STORE_NAME);
  const request = store.get(monthId);
  
  request.onsuccess = () => {
    if(request.result) {
      AppState.data = request.result.data;
      AppState.currentStep = 1;
      closeModal('modal-history');
      renderApp();
      alert(`${monthId} verileri yüklendi.`);
    }
  };
}

// Bind History Buttons
document.getElementById('btn-monthly-save').addEventListener('click', saveCurrentMonth);
document.getElementById('btn-history').addEventListener('click', loadHistory);

// --- UTILS ---
function formatCurrency(val) {
  return Math.round(val || 0).toLocaleString('tr-TR') + ' ₺';
}
function parseCurrency(str) {
  if(!str) return 0;
  return parseFloat(str.replace(/[^\d]/g, '')) || 0;
}
