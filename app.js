(() => {
  'use strict';

  const BANKNOTES = [
    { value: 1000, color: '#7B1FA2' },
    { value: 500,  color: '#00796B' },
    { value: 200,  color: '#B28704' },
    { value: 100,  color: '#1565C0' },
    { value: 50,   color: '#BF360C' },
    { value: 20,   color: '#2E7D32' },
    { value: 10,   color: '#C2185B' },
    { value: 5,    color: '#455A64' },
    { value: 2,    color: '#AD1457' },
    { value: 1,    color: '#6D4C41' }
  ];

  const MAX_DIGITS = 7;
  const STORAGE_KEY = 'taka-counter-counts-v1';

  const ONES = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen'
  ];

  const TENS = [
    '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
  ];

  function formatBdt(amount) {
    if (amount === 0) return '0';
    const negative = amount < 0;
    const digits = String(Math.abs(Math.trunc(amount)));
    if (digits.length <= 3) return negative ? `-${digits}` : digits;

    const lastThree = digits.slice(-3);
    const rest = digits.slice(0, -3);
    let groupedRest = '';
    for (let i = 0; i < rest.length; i += 1) {
      groupedRest += rest[i];
      const remaining = rest.length - 1 - i;
      if (remaining > 0 && remaining % 2 === 0) {
        groupedRest += ',';
      }
    }
    return `${negative ? '-' : ''}${groupedRest},${lastThree}`;
  }

  function twoDigitsToWords(n) {
    if (n < 20) return ONES[n];
    if (n % 10 === 0) return TENS[n / 10];
    return `${TENS[Math.floor(n / 10)]} ${ONES[n % 10]}`;
  }

  function threeDigitsToWords(n) {
    const hundred = Math.floor(n / 100);
    const remainder = n % 100;
    const parts = [];
    if (hundred > 0) parts.push(`${ONES[hundred]} Hundred`);
    if (remainder > 0) parts.push(twoDigitsToWords(remainder));
    return parts.join(' ');
  }

  function numberToWords(n) {
    if (n <= 0) return '';
    let remaining = Math.trunc(n);
    const parts = [];

    const crore = Math.floor(remaining / 10000000);
    if (crore > 0) {
      parts.push(`${numberToWords(crore)} Crore`);
      remaining %= 10000000;
    }

    const lakh = Math.floor(remaining / 100000);
    if (lakh > 0) {
      parts.push(`${twoDigitsToWords(lakh)} Lakh`);
      remaining %= 100000;
    }

    const thousand = Math.floor(remaining / 1000);
    if (thousand > 0) {
      parts.push(`${twoDigitsToWords(thousand)} Thousand`);
      remaining %= 1000;
    }

    if (remaining > 0) {
      parts.push(threeDigitsToWords(remaining));
    }

    return parts.join(' ');
  }

  function amountInWords(amount) {
    if (amount <= 0) return 'Zero Taka';
    return `${numberToWords(amount)} Taka`;
  }

  function loadCounts() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return {};
      const parsed = JSON.parse(saved);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveCounts(counts) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
    } catch {
      // Ignore storage quota or private browsing errors.
    }
  }

  const listEl = document.getElementById('notes-list');
  const clearBtn = document.getElementById('clear-btn');
  const totalNotesEl = document.getElementById('total-notes');
  const grandTotalEl = document.getElementById('grand-total');

  const counts = loadCounts();
  const rowRefs = [];

  function updateTotals() {
    let totalNotes = 0;
    let grandTotal = 0;
    let hasAnyInput = false;

    for (const ref of rowRefs) {
      const raw = counts[ref.value] || '';
      if (raw.length > 0) hasAnyInput = true;
      const count = raw ? parseInt(raw, 10) : 0;
      const subtotal = count * ref.value;

      totalNotes += count;
      grandTotal += subtotal;

      ref.subtotalEl.textContent = `৳${formatBdt(subtotal)}`;
      ref.rowEl.classList.toggle('active', subtotal > 0);
    }

    clearBtn.disabled = !hasAnyInput;
    totalNotesEl.textContent = `Total notes: ${formatBdt(totalNotes)}`;
    grandTotalEl.textContent = `৳${formatBdt(grandTotal)}`;
  }

  BANKNOTES.forEach((note, index) => {
    const li = document.createElement('li');
    li.className = 'note-row';
    li.style.setProperty('--note-color', note.color);

    const badge = document.createElement('label');
    badge.className = 'note-badge';
    badge.htmlFor = `note-input-${note.value}`;
    badge.textContent = `৳${note.value}`;

    const times = document.createElement('span');
    times.className = 'note-times';
    times.setAttribute('aria-hidden', 'true');
    times.textContent = '×';

    const input = document.createElement('input');
    input.id = `note-input-${note.value}`;
    input.className = 'note-input';
    input.type = 'text';
    input.inputMode = 'numeric';
    input.pattern = '[0-9]*';
    input.enterKeyHint = index === BANKNOTES.length - 1 ? 'done' : 'next';
    input.placeholder = '0';
    input.autocomplete = 'off';
    input.maxLength = MAX_DIGITS;
    input.setAttribute('aria-label', `Number of ${note.value} Taka notes`);
    input.value = counts[note.value] || '';

    const subtotalEl = document.createElement('span');
    subtotalEl.className = 'note-subtotal';
    subtotalEl.textContent = '৳0';

    input.addEventListener('input', () => {
      const sanitized = input.value.replace(/\D+/g, '').slice(0, MAX_DIGITS);
      if (input.value !== sanitized) {
        input.value = sanitized;
      }
      counts[note.value] = sanitized;
      saveCounts(counts);
      updateTotals();
    });

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        if (index < BANKNOTES.length - 1) {
          rowRefs[index + 1].inputEl.focus();
        } else {
          input.blur();
        }
      }
    });

    li.append(badge, times, input, subtotalEl);
    listEl.appendChild(li);

    rowRefs.push({
      value: note.value,
      rowEl: li,
      inputEl: input,
      subtotalEl
    });
  });

  clearBtn.addEventListener('click', () => {
    for (const ref of rowRefs) {
      counts[ref.value] = '';
      ref.inputEl.value = '';
    }
    saveCounts(counts);
    updateTotals();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  });

  updateTotals();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Registration may fail on file:// or non-HTTPS origins other than localhost.
      });
    });
  }
})();
