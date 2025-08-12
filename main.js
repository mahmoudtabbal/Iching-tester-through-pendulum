// I Ching prompt builder (no API).
// Click order is bottom -> top.
// Tokens: yin, yang, yin_moving, yang_moving

const picked = [];
const MAX = 6;

const el = (id) => document.getElementById(id);
const pickedBox = el('picked');
const btns = Array.from(document.querySelectorAll('.line-btn'));
const buildBtn = el('build');
const undoBtn = el('undo');
const resetBtn = el('reset');
const promptOut = el('prompt');
const details = el('details');

function tokenToPrimaryBit(token) {
  // solid (yang) -> 1, broken (yin) -> 0
  if (token === 'yang' || token === 'yang_moving') return 1;
  return 0; // yin or yin_moving
}

function tokenToChangedBit(token) {
  // moving lines flip; stable lines stay same
  switch (token) {
    case 'yang_moving': return 0; // 1 -> 0
    case 'yin_moving': return 1;  // 0 -> 1
    case 'yang': return 1;
    case 'yin': return 0;
  }
}

function renderPicked() {
  pickedBox.innerHTML = picked.map((t, i) => `<span class="pill">${i+1}:${t}</span>`).join(' ');
  buildBtn.disabled = (picked.length !== MAX);
}

function buildBinary(arr, mapper) {
  // arr is bottom->top; we produce a 6-char binary string bottom->top
  return arr.map(mapper).join('');
}

// We do not map to King Wen numbers anymore; we only present the binary and tokens.
// If needed later, you can paste the binary into your interpreter or extend with a lookup.

function buildPrompt() {
  const name = el('name').value.trim();
  const question = el('question').value.trim();
  const seq = picked.join(',');
  const primaryBin = buildBinary(picked, tokenToPrimaryBit);
  const changedBin = buildBinary(picked, tokenToChangedBit);

  const prompt = `${name}+${question}+${seq}`;
  promptOut.value = prompt;

  details.innerHTML = [
    `Sequence: ${seq}`,
    `Primary (bottom→top): ${primaryBin}`,
    `Changed (bottom→top): ${changedBin}`,
  ].join('<br/>');
}

btns.forEach(b => {
  b.addEventListener('click', () => {
    if (picked.length >= MAX) return;
    picked.push(b.dataset.token);
    renderPicked();
    if (picked.length === MAX) buildPrompt();
  });
});

undoBtn.addEventListener('click', () => {
  picked.pop();
  renderPicked();
  promptOut.value = '';
  details.innerHTML = '';
});

resetBtn.addEventListener('click', () => {
  picked.length = 0;
  renderPicked();
  promptOut.value = '';
  details.innerHTML = '';
});

buildBtn.addEventListener('click', () => {
  if (picked.length === MAX) buildPrompt();
});

renderPicked();
