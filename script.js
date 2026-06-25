(function () {
  'use strict';

  /* ======================================================
     STATE
     ====================================================== */
  const state = {
    capabilities: {
      flight: true,
      repulsors: true,
      unibeam: false,
      missiles: true,
      hud: true,
      aiAssist: true,
    },
    missionReadiness: 92,
    powerCore: {
      primary: 87,
      secondary: 63,
      reserve: 41,
    },
    suits: [
      { name: 'Mark III', power: 78, status: 'Standby' },
      { name: 'Mark VII', power: 94, status: 'Active' },
      { name: 'Mark LXXXV', power: 100, status: 'Active' },
      { name: 'Mark XLIV (Hulkbuster)', power: 88, status: 'Standby' },
      { name: 'Mark L (Nanotech)', power: 96, status: 'Active' },
      { name: 'Mark I', power: 34, status: 'Damaged' },
    ],
    logEntries: [
      { time: '07:42:13', message: 'Arc reactor output stabilized at <span class="highlight">87.2%</span>', type: 'info' },
      { time: '07:41:58', message: 'Suit calibration complete: <span class="highlight">Mark VII</span>', type: 'info' },
      { time: '07:41:22', message: 'JARVIS: <span class="success">All systems nominal</span>', type: 'success' },
      { time: '07:40:45', message: 'Power grid fluctuation detected — <span class="success">stabilized</span>', type: 'success' },
      { time: '07:39:30', message: 'Suit diagnostics scheduled: <span class="highlight">Mark III</span>', type: 'info' },
      { time: '07:38:12', message: 'Satellite uplink established — <span class="highlight">Stark Sat-7</span>', type: 'info' },
      { time: '07:36:55', message: 'Weapon systems check: <span class="success">Passed</span>', type: 'success' },
      { time: '07:35:20', message: 'Reactor coolant flow: <span class="highlight">Optimal</span>', type: 'info' },
      { time: '07:33:48', message: 'Firewall integrity: <span class="success">Secure</span>', type: 'success' },
      { time: '07:30:12', message: 'JARVIS: <span class="warn">Routine maintenance complete</span>', type: 'warn' },
    ],
  };

  /* ======================================================
     DOM REFS
     ====================================================== */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const dom = {
    time: $('#currentTime'),
    date: $('#currentDate'),
    suitGrid: $('#suitGrid'),
    capabilitiesGrid: $('#capabilitiesGrid'),
    logEntries: $('#logEntries'),
    logContainer: $('#logContainer'),
    capabilitiesCount: $('#capabilitiesCount'),
    readinessPct: $('#readinessPct'),
    readinessRing: $('#readinessRing'),
    progressFills: $$('.progress-fill'),
    statValues: $$('.stat-value[data-target]'),
  };

  /* ======================================================
     CLOCK
     ====================================================== */
  function updateClock() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    if (dom.time) dom.time.textContent = `${h}:${m}:${s}`;

    const opts = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    if (dom.date) dom.date.textContent = now.toLocaleDateString('en-US', opts);
  }

  /* ======================================================
     SUITS
     ====================================================== */
  function renderSuits() {
    dom.suitGrid.innerHTML = '';
    state.suits.forEach((suit) => {
      const el = document.createElement('div');
      el.className = 'suit-item';

      const statusClass = suit.status.toLowerCase();

      el.innerHTML = `
        <div class="suit-name">${suit.name}</div>
        <div class="suit-body">
          <div class="suit-power-header">
            <span class="suit-power-label">Power</span>
            <span class="suit-power-value">${suit.power}%</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill ${statusClass === 'active' ? 'green' : statusClass === 'standby' ? 'gold' : 'red'}" data-width="${suit.power}"></div>
          </div>
          <span class="suit-status-badge ${statusClass}">
            <span class="dot"></span>
            ${suit.status}
          </span>
        </div>
      `;

      dom.suitGrid.appendChild(el);
    });
  }

  /* ======================================================
     CAPABILITIES
     ====================================================== */
  function renderCapabilities() {
    const labels = {
      flight: 'Flight',
      repulsors: 'Repulsors',
      unibeam: 'Unibeam',
      missiles: 'Missiles',
      hud: 'HUD',
      aiAssist: 'AI Assist',
    };

    dom.capabilitiesGrid.innerHTML = '';
    Object.keys(state.capabilities).forEach((key) => {
      const isActive = state.capabilities[key];
      const el = document.createElement('div');
      el.className = 'capability-item';

      el.innerHTML = `
        <span class="capability-name">${labels[key]}</span>
        <label class="toggle">
          <input type="checkbox" ${isActive ? 'checked' : ''} data-cap="${key}" />
          <span class="toggle-slider"></span>
        </label>
      `;

      const checkbox = el.querySelector('input');
      checkbox.addEventListener('change', (e) => {
        state.capabilities[key] = e.target.checked;
        updateCapabilitiesCount();
      });

      dom.capabilitiesGrid.appendChild(el);
    });

    updateCapabilitiesCount();
  }

  function updateCapabilitiesCount() {
    const active = Object.values(state.capabilities).filter(Boolean).length;
    const total = Object.keys(state.capabilities).length;
    dom.capabilitiesCount.textContent = `${active}/${total} Active`;
  }

  /* ======================================================
     MISSION READINESS — Radial Progress
     ====================================================== */
  function renderReadiness() {
    const pct = state.missionReadiness;
    const r = 68;
    const circ = 2 * Math.PI * r;
    const offset = circ - (circ * pct) / 100;

    dom.readinessRing.style.strokeDasharray = circ;
    // Animate after a small delay
    requestAnimationFrame(() => {
      dom.readinessRing.style.strokeDashoffset = offset;
    });

    dom.readinessPct.textContent = `${pct}%`;
  }

  /* ======================================================
     PROGRESS BARS — Animate on Load
     ====================================================== */
  function animateProgressBars() {
    const bars = document.querySelectorAll('.progress-fill');
    bars.forEach((bar) => {
      const target = parseFloat(bar.getAttribute('data-width'));
      if (!isNaN(target)) {
        bar.style.width = '0%';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            bar.style.width = `${target}%`;
          });
        });
      }
    });
  }

  /* ======================================================
     ACTIVITY LOG
     ====================================================== */
  function renderLog() {
    dom.logEntries.innerHTML = '';
    state.logEntries.forEach((entry) => {
      const el = createLogEntry(entry);
      dom.logEntries.appendChild(el);
    });
    // Scroll to bottom
    dom.logContainer.scrollTop = dom.logContainer.scrollHeight;
  }

  function createLogEntry(entry) {
    const el = document.createElement('div');
    el.className = 'log-entry';
    el.innerHTML = `
      <span class="log-time">${entry.time}</span>
      <span class="log-message">${entry.message}</span>
    `;
    return el;
  }

  function addLogEntry(message, type) {
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const entry = { time, message, type };
    state.logEntries.push(entry);
    const el = createLogEntry(entry);
    dom.logEntries.appendChild(el);
    dom.logContainer.scrollTop = dom.logContainer.scrollHeight;
  }

  /* Simulate periodic log activity */
  const logMessages = [
    { msg: 'JARVIS: <span class="success">Systems check passed</span>', type: 'success' },
    { msg: 'Power distribution: <span class="highlight">Nominal</span>', type: 'info' },
    { msg: 'Suit telemetry: <span class="highlight">All channels active</span>', type: 'info' },
    { msg: 'JARVIS: <span class="warn">Routine diagnostic running</span>', type: 'warn' },
    { msg: 'Arc reactor harmonic: <span class="highlight">Stable</span>', type: 'info' },
    { msg: 'Targeting matrix: <span class="success">Calibrated</span>', type: 'success' },
    { msg: 'Coolant pressure: <span class="highlight">Optimal range</span>', type: 'info' },
    { msg: 'JARVIS: <span class="success">No anomalies detected</span>', type: 'success' },
  ];

  let logInterval;
  function startLogSimulation() {
    logInterval = setInterval(() => {
      const random = logMessages[Math.floor(Math.random() * logMessages.length)];
      addLogEntry(random.msg, random.type);
    }, 6000 + Math.random() * 4000);
  }

  /* ======================================================
     QUICK STATS — Animated Count-Up
     ====================================================== */
  function animateStats() {
    dom.statValues.forEach((el) => {
      const target = parseFloat(el.getAttribute('data-target'));
      const isDecimal = target % 1 !== 0;
      const duration = 1200;
      const startTime = performance.now();

      function step(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = eased * target;

        if (isDecimal) {
          el.textContent = current.toFixed(1);
        } else {
          el.textContent = Math.round(current).toLocaleString();
        }

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = isDecimal ? target.toFixed(1) : Math.round(target).toLocaleString();
        }
      }

      requestAnimationFrame(step);
    });
  }

  /* ======================================================
     SIDEBAR NAV — Active State
     ====================================================== */
  function setupNav() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach((item) => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        navItems.forEach((n) => n.classList.remove('active'));
        item.classList.add('active');
      });
    });
  }

  /* ======================================================
     SUIT COUNT BADGE
     ====================================================== */
  function updateSuitCount() {
    const badge = document.querySelector('.suit-status-cards .card-badge');
    if (badge) {
      const active = state.suits.filter((s) => s.status === 'Active').length;
      badge.textContent = `${active} Active`;
    }
  }

  /* ======================================================
     INIT
     ====================================================== */
  function init() {
    renderSuits();
    renderCapabilities();
    renderReadiness();
    renderLog();
    setupNav();
    updateSuitCount();

    // Start the clock
    updateClock();
    setInterval(updateClock, 1000);

    // Animate progress bars and stats after a small delay for entrance animations
    setTimeout(() => {
      animateProgressBars();
    }, 300);

    setTimeout(() => {
      animateStats();
    }, 500);

    // Start simulated activity log after initial load
    setTimeout(() => {
      startLogSimulation();
    }, 2000);

    // Add a welcome log entry after a moment
    setTimeout(() => {
      addLogEntry('JARVIS: <span class="success">Command center initialized</span>', 'success');
    }, 1000);
  }

  /* Run on DOM ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
