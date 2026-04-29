/* ============================================================
   Green Man's — Lawn Care Quote Estimator
   ============================================================ */

(function () {
  'use strict';

  const PRICES = {
    mowing: {
      small:  [35,  55],
      medium: [55,  80],
      large:  [80,  120],
      xl:     [120, 175]
    },
    spring_cleanup: {
      small:  [75,  100],
      medium: [100, 150],
      large:  [125, 175],
      xl:     [150, 200]
    },
    fall_cleanup: {
      small:  [75,  100],
      medium: [100, 150],
      large:  [125, 175],
      xl:     [150, 200]
    },
    mulching:       [50,  150],
    hedge_trimming: [60,  120],
    power_washing:  [75,  200],
    gutter_cleaning:[85,  175]
    // snow_removal: handled separately (call for quote)
  };

  const SERVICE_LABELS = {
    weekly_mowing:   'Weekly Mowing',
    biweekly_mowing: 'Bi-Weekly Mowing',
    spring_cleanup:  'Spring Cleanup',
    fall_cleanup:    'Fall Cleanup',
    mulching:        'Mulching',
    hedge_trimming:  'Hedge Trimming',
    snow_removal:    'Snow Removal',
    power_washing:   'Power Washing',
    gutter_cleaning: 'Gutter Cleaning'
  };

  let state = {
    step: 1,
    size: null,          // 'small' | 'medium' | 'large' | 'xl'
    services: [],        // array of service keys
    frequency: null      // 'weekly' | 'biweekly' | 'onetime'
  };

  /* ── DOM refs ────────────────────────────────────────────── */
  const panels   = document.querySelectorAll('.est-panel');
  const dots     = document.querySelectorAll('.est-step');
  const nextBtns = document.querySelectorAll('.est-next');
  const backBtns = document.querySelectorAll('.est-back');
  const resetBtn = document.getElementById('est-reset');

  if (!panels.length) return; // not on services page

  /* ── Step navigation ─────────────────────────────────────── */
  function hasMowing () {
    return state.services.includes('weekly_mowing') || state.services.includes('biweekly_mowing');
  }

  function totalSteps () {
    return hasMowing() ? 4 : 3; // 3 = skip step 3 (frequency)
  }

  function goTo (target) {
    // Validate current step before advancing
    if (target > state.step) {
      if (!validateStep(state.step)) return;
    }

    // If going from step 2 to next and no mowing, jump to results (step 4)
    if (state.step === 2 && target === 3 && !hasMowing()) {
      target = 4;
    }
    // Going back from results without mowing, go back to step 2
    if (state.step === 4 && target === 3 && !hasMowing()) {
      target = 2;
    }

    state.step = target;
    render();
  }

  function validateStep (step) {
    if (step === 1 && !state.size) {
      alert('Please select a property size to continue.');
      return false;
    }
    if (step === 2 && state.services.length === 0) {
      alert('Please select at least one service to continue.');
      return false;
    }
    return true;
  }

  /* ── Collect current form values ─────────────────────────── */
  function collectStep1 () {
    const checked = document.querySelector('input[name="size"]:checked');
    state.size = checked ? checked.value : null;
  }

  function collectStep2 () {
    state.services = [];
    document.querySelectorAll('input[name="service"]:checked').forEach(function (el) {
      state.services.push(el.value);
    });
  }

  function collectStep3 () {
    const checked = document.querySelector('input[name="frequency"]:checked');
    state.frequency = checked ? checked.value : null;
  }

  /* ── Render ──────────────────────────────────────────────── */
  function render () {
    // Panels
    panels.forEach(function (panel) {
      panel.classList.toggle('active', panel.dataset.step === String(state.step));
    });

    // Progress dots (visual steps 1-4, always 4 shown)
    dots.forEach(function (dot) {
      const n = parseInt(dot.dataset.dot, 10);
      const effectiveStep = state.step;
      dot.classList.remove('active', 'done');
      if (n < effectiveStep) dot.classList.add('done');
      else if (n === effectiveStep) dot.classList.add('active');
    });

    // If showing results, compute them
    if (state.step === 4) computeResult();

    // Restore persisted selections
    restoreSelections();
  }

  function restoreSelections () {
    // Step 1
    if (state.size) {
      const el = document.querySelector('input[name="size"][value="' + state.size + '"]');
      if (el) el.checked = true;
    }
    // Step 2
    document.querySelectorAll('input[name="service"]').forEach(function (el) {
      el.checked = state.services.includes(el.value);
    });
    // Step 3
    if (state.frequency) {
      const el = document.querySelector('input[name="frequency"][value="' + state.frequency + '"]');
      if (el) el.checked = true;
    }
  }

  /* ── Compute & display result ────────────────────────────── */
  function computeResult () {
    if (!state.size || state.services.length === 0) return;

    let lo = 0, hi = 0;
    const usedServices = [];
    const hasMow = hasMowing();
    const size   = state.size;
    let isRecurring = false;
    let hasSnow = state.services.includes('snow_removal');

    // Mowing
    if (hasMow) {
      const r = PRICES.mowing[size];
      lo += r[0];
      hi += r[1];
      isRecurring = true;

      if (state.services.includes('weekly_mowing'))   usedServices.push('Weekly Mowing');
      if (state.services.includes('biweekly_mowing')) usedServices.push('Bi-Weekly Mowing');

      // Frequency override for one-time
      if (state.frequency === 'onetime') {
        isRecurring = false;
        usedServices[usedServices.length - 1] += ' (One-Time)';
      }
    }

    // Add-ons
    const addOns = ['spring_cleanup','fall_cleanup','mulching','hedge_trimming','power_washing','gutter_cleaning'];
    addOns.forEach(function (key) {
      if (!state.services.includes(key)) return;
      const p = PRICES[key];
      if (Array.isArray(p)) {
        lo += p[0];
        hi += p[1];
      } else {
        const r = p[size];
        lo += r[0];
        hi += r[1];
      }
      usedServices.push(SERVICE_LABELS[key]);
    });

    // Render
    const rangeEl  = document.getElementById('est-range');
    const unitEl   = document.getElementById('est-unit');
    const tagsEl   = document.getElementById('est-tags');
    const snowNote = document.getElementById('est-snow-note');
    const smsBtn   = document.getElementById('est-sms');

    if (rangeEl) rangeEl.textContent = '$' + lo + '–$' + hi;

    let unitText = '';
    if (hasMow && state.frequency !== 'onetime') {
      unitText = isRecurring ? 'estimated per visit (ongoing)' : 'for this visit';
    } else if (hasMow && state.frequency === 'onetime') {
      unitText = 'estimated for a one-time visit';
    } else {
      unitText = 'estimated for this project';
    }
    if (unitEl) unitEl.textContent = unitText;

    if (tagsEl) {
      tagsEl.innerHTML = usedServices.map(function (s) {
        return '<span class="est-tag">' + s + '</span>';
      }).join('');
    }

    if (snowNote) snowNote.style.display = hasSnow ? 'block' : 'none';

    // SMS pre-fill
    if (smsBtn) {
      const msg = encodeURIComponent(
        'Hi Ray! My estimate from your website: $' + lo + '–$' + hi +
        ' (' + usedServices.join(', ') + '). ' +
        'Lot size: ' + size.toUpperCase() + '. Can we schedule a walkthrough?'
      );
      smsBtn.href = 'sms:+18607682193?body=' + msg;
    }
  }

  /* ── Events ──────────────────────────────────────────────── */
  nextBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (state.step === 1) collectStep1();
      if (state.step === 2) collectStep2();
      if (state.step === 3) collectStep3();
      goTo(state.step + 1);
    });
  });

  backBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      goTo(state.step - 1);
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      state = { step: 1, size: null, services: [], frequency: null };
      // Clear all inputs
      document.querySelectorAll('.est-panel input').forEach(function (el) { el.checked = false; });
      render();
    });
  }

  // Listen for change events to keep state in sync
  document.querySelectorAll('input[name="size"]').forEach(function (el) {
    el.addEventListener('change', function () { state.size = el.value; });
  });
  document.querySelectorAll('input[name="service"]').forEach(function (el) {
    el.addEventListener('change', function () {
      if (el.checked) {
        if (!state.services.includes(el.value)) state.services.push(el.value);
      } else {
        state.services = state.services.filter(function (s) { return s !== el.value; });
      }
    });
  });
  document.querySelectorAll('input[name="frequency"]').forEach(function (el) {
    el.addEventListener('change', function () { state.frequency = el.value; });
  });

  /* ── Init ────────────────────────────────────────────────── */
  render();

})();
