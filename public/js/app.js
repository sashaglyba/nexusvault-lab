document.addEventListener('DOMContentLoaded', () => {
  const sessionInput = document.getElementById('session_id');
  if (sessionInput) {
    sessionInput.value = 'fixed_session_' + Math.random().toString(36).slice(2);
  }

  const transferForm = document.getElementById('transfer-form');
  if (transferForm) {
    transferForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(transferForm);
      const result = document.getElementById('transfer-result');

      try {
        const res = await fetch('/api/transfer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to_username: formData.get('to_username'),
            amount: formData.get('amount')
          })
        });
        const data = await res.json();
        result.innerHTML = data.success
          ? `<div class="alert alert-success">${data.message}. Баланс: ${data.new_balance} ₡</div>`
          : `<div class="alert alert-error">${data.error}</div>`;
        if (data.success) setTimeout(() => location.reload(), 1500);
      } catch (err) {
        result.innerHTML = `<div class="alert alert-error">Ошибка сети</div>`;
      }
    });
  }

  document.querySelectorAll('.buy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const toast = document.getElementById('shop-toast');
      try {
        const res = await fetch('/shop/buy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ item_id: btn.dataset.id })
        });
        const data = await res.json();
        toast.textContent = data.success ? data.message : data.error;
        toast.classList.remove('hidden');
        if (data.success) setTimeout(() => location.reload(), 1500);
      } catch (err) {
        toast.textContent = 'Ошибка покупки';
        toast.classList.remove('hidden');
      }
    });
  });

  const uploadForm = document.getElementById('upload-form');
  if (uploadForm) {
    uploadForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(uploadForm);
      const result = document.getElementById('upload-result');

      try {
        const res = await fetch('/files/upload', { method: 'POST', body: formData });
        const data = await res.json();
        result.innerHTML = data.success
          ? `<div class="alert alert-success">${data.message}: ${data.file.name}</div>`
          : `<div class="alert alert-error">${data.error}</div>`;
        if (data.success) setTimeout(() => location.reload(), 1500);
      } catch (err) {
        result.innerHTML = `<div class="alert alert-error">Ошибка загрузки</div>`;
      }
    });
  }

  document.querySelectorAll('.scan-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const scanResult = document.getElementById('scan-result');
      const scanOutput = document.getElementById('scan-output');

      try {
        const res = await fetch('/files/scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: btn.dataset.filename })
        });
        const data = await res.json();
        scanOutput.textContent = data.output || data.error || 'Нет данных';
        scanResult.classList.remove('hidden');
      } catch (err) {
        scanOutput.textContent = 'Ошибка сканирования';
        scanResult.classList.remove('hidden');
      }
    });
  });
});
