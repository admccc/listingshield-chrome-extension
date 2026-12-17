const API_BASES = ['https://shield.berylkit.com', 'https://shield.jzcsz.top'];

async function postApi(path, bodyObj) {
  let lastErr;
  for (const base of API_BASES) {
    try {
      const resp = await fetch(`${base}${path}`, {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify(bodyObj),
      });
      if (resp.ok) return await resp.json();
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('network_error');
}

const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function loadSavedKey() {
  try {
    const data = await chrome.storage.local.get(['ls_api_key']);
    if (data && data.ls_api_key) {
      $('apiKey').value = data.ls_api_key;
    }
  } catch (_) {}
}

$('apiKey').addEventListener('change', async () => {
  try {
    await chrome.storage.local.set({ ls_api_key: $('apiKey').value.trim() });
  } catch (_) {}
});

async function grabActiveTab() {
  const resEl = $('result');
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) return;
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const selected = window.getSelection ? String(window.getSelection()).trim() : '';
        const titleEl =
          document.querySelector('#productTitle') ||
          document.querySelector('input[name*="item_name" i]') ||
          document.querySelector('input[placeholder*="Product Name" i]') ||
          document.querySelector('h1');
        const title = titleEl ? (titleEl.value || titleEl.textContent || '').trim() : document.title;
        const bulletNodes = Array.from(document.querySelectorAll('#feature-bullets li, [data-feature-name="featurebullets"] li'));
        const bullets = selected || bulletNodes.map((n) => (n.textContent || '').trim()).filter(Boolean).join('\n');
        return { title: title.slice(0, 300), bullets: bullets.slice(0, 2000) };
      },
    });
    if (result) {
      if (result.title) $('title').value = result.title;
      if (result.bullets) $('bullets').value = result.bullets;
    }
  } catch (err) {
    resEl.style.display = 'block';
    resEl.innerHTML = `<div class="muted">Could not read this browser page directly. Paste your title/bullets above to audit.</div>`;
  }
}

function buildPayload() {
  return {
    platform: $('platform').value,
    lang: 'en',
    target_markets: $('markets').value.split(','),
    title: $('title').value.trim(),
    bullets: $('bullets').value.trim(),
  };
}

function buildHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  const key = $('apiKey').value.trim();
  if (key) headers['X-API-Key'] = key;
  return headers;
}

function renderAudit(data) {
  const resEl = $('result');
  resEl.style.display = 'block';
  const issues = Array.isArray(data.issues) ? data.issues : [];
  const itemsHtml = issues.length === 0
    ? '<p class="muted" style="margin:8px 0 0;color:#047857;font-weight:700;">0 violations detected. Ready to publish.</p>'
    : issues.slice(0, 6).map((i) => `
        <div class="issue">
          <div class="issue-head">[${escapeHtml(i.severity).toUpperCase()} · ${escapeHtml(i.rule_id)}] ${escapeHtml(i.category)}</div>
          <div class="muted">Match: <code>${escapeHtml(i.matched_text)}</code></div>
          <div class="issue-fix">Fix: ${escapeHtml(i.fix)}</div>
        </div>
      `).join('');

  resEl.innerHTML = `
    <div class="score-row">
      <div class="score">${escapeHtml(data.score)}<span class="muted">/100</span></div>
      <span class="verdict ${escapeHtml(data.verdict)}">${escapeHtml(data.verdict)} · ${issues.length} issue(s)</span>
    </div>
    ${itemsHtml}
    ${issues.length > 0 ? '<button id="autoFixBtn" type="button" class="btn-fix">Apply 1-Click Safe Rewrite</button>' : ''}
  `;

  const fixBtn = $('autoFixBtn');
  if (fixBtn) {
    fixBtn.addEventListener('click', runAutoFix);
  }
}

async function runAudit() {
  const btn = $('auditBtn');
  btn.disabled = true;
  btn.textContent = 'Auditing...';
  try {
    const data = await postApi('/api/audit', buildPayload());
    renderAudit(data);
  } catch (err) {
    const resEl = $('result');
    resEl.style.display = 'block';
    resEl.innerHTML = `<div class="muted">Network error reaching ListingShield API: ${escapeHtml(err.message)}</div>`;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Audit Listing';
  }
}

async function runAutoFix() {
  const btn = $('autoFixBtn');
  if (!btn) return;
  btn.disabled = true;
  btn.textContent = 'Rewriting...';
  try {
    const payload = buildPayload();
    const data = await postApi('/api/auto-fix', { listing: payload, platform: payload.platform, lang: 'en' });
    if (data.fixed_listing) {
      if (data.fixed_listing.title !== undefined) $('title').value = data.fixed_listing.title;
      if (data.fixed_listing.bullets !== undefined) $('bullets').value = data.fixed_listing.bullets;
      if (data.after_audit) renderAudit(data.after_audit);
    }
  } finally {
    if ($('autoFixBtn')) {
      $('autoFixBtn').disabled = false;
      $('autoFixBtn').textContent = 'Apply 1-Click Safe Rewrite';
    }
  }
}

$('grabBtn').addEventListener('click', grabActiveTab);
$('auditBtn').addEventListener('click', runAudit);

loadSavedKey();
grabActiveTab();
