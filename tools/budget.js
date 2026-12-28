// Use integer hundredths of a megabyte to keep the decimal result stable.
function estimateBudget(limitText, pageText) {
  const input = limitText.trim().replace(',', '.');
  const limit = /^(?:\d{1,5}(?:\.\d{1,2})?|\.\d{1,2})$/.test(input) ? Number(input) : 0;
  const pages = /^\d{1,5}$/.test(pageText.trim()) ? Number(pageText) : 0;
  const errors = [];
  if (limit < 0.01 || limit > 10000) errors.push("Use a limit from 0.01 to 10000 MB, with up to two decimal places and no thousands separators.");
  if (pages < 1 || pages > 10000) errors.push("Use a whole page count from 1 to 10000.");
  return { errors, badLimit: limit < 0.01 || limit > 10000, badPages: pages < 1 || pages > 10000,
    amount: errors.length ? null : Math.floor(Math.round(limit * 100) * 9 / pages) };
}

const limitField = document.getElementById('limit');
const pageField = document.getElementById('pages');
const output = document.getElementById('budget');
function updateBudget() {
  const result = estimateBudget(limitField.value, pageField.value);
  limitField.setAttribute('aria-invalid', String(result.badLimit));
  pageField.setAttribute('aria-invalid', String(result.badPages));
  output.toggleAttribute('data-error', !!result.errors.length);
  if (result.errors.length) {
    output.textContent = result.errors.join(' ');
  } else if (!result.amount) {
    output.textContent = 'Under 1 KB per page. Check the limit and page count, or ask whether you can submit separate files.';
  } else {
    const amount = document.createElement('strong');
    amount.textContent = result.amount.toLocaleString('en-US') + ' KB';
    output.replaceChildren(amount, ' per page on average');
  }
}

for (const field of [limitField, pageField]) field.addEventListener('input', updateBudget);
updateBudget();
document.getElementById('calculator').hidden = false;
