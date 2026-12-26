import { INVITATION_CONFIG } from './config.js';
import {
  buildInvitationUrl,
  formatVietnameseEventDateTime,
  parseBatchEntries,
} from './codec.js';
import {
  clearPortraitPreview,
  getSavedPortraitPreview,
  renderPortraitToJpegDataUrl,
  resolvePortraitInto,
  savePortraitPreview,
} from './portrait.js';

const timers = new WeakMap();
let lastAnnouncement = '';

function reportCopy(button, ok) {
  const tip = button.nextElementSibling;
  if (!tip) return;

  clearTimeout(timers.get(button));
  button.removeAttribute('data-copied');
  button.removeAttribute('data-failed');

  let message = ok ? 'Đã copy link' : 'Không copy được';
  if (message === lastAnnouncement) {
    message += '\u00A0';
  }
  lastAnnouncement = message;

  tip.textContent = '';
  void button.offsetWidth;
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  requestAnimationFrame(() => {
    tip.textContent = message;
  });

  timers.set(
    button,
    setTimeout(() => {
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      tip.textContent = '';
    }, 2000),
  );
}

function legacyCopy(text) {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

async function copyFromTarget(button, target) {
  const text = target.matches('input, textarea') ? target.value.trim() : target.innerText.trim();
  if (!text) return;
  try {
    if (!navigator.clipboard?.writeText) {
      throw new Error('Clipboard API unavailable');
    }
    await navigator.clipboard.writeText(text);
    reportCopy(button, true);
  } catch {
    reportCopy(button, legacyCopy(text));
  }
}

function setupCopyInvoker() {
  document.addEventListener(
    'command',
    (event) => {
      if (event.command?.startsWith('--copy') && event.target && event.source) {
        copyFromTarget(event.source, event.target);
      }
    },
    true,
  );

  if (!('CommandEvent' in window)) {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const button = event.target.closest('button[command^="--copy"]');
      if (!button) return;
      const targetId = button.getAttribute('commandfor');
      const target = targetId ? document.getElementById(targetId) : null;
      if (target) {
        copyFromTarget(button, target);
      }
    });
  }
}

function getCustomEventDateTime(dateTimeInput) {
  const value = dateTimeInput?.value?.trim() || '';
  return value && value !== INVITATION_CONFIG.eventDateTimeText ? value : '';
}

function setupSingleBuilder() {
  const salutationInput = document.getElementById('single-salutation');
  const nameInput = document.getElementById('single-name');
  const msgInput = document.getElementById('single-msg');
  const datePicker = document.getElementById('event-date-picker');
  const startPicker = document.getElementById('event-start-picker');
  const endPicker = document.getElementById('event-end-picker');
  const dateTimeInput = document.getElementById('single-datetime');
  const outputUrlInput = document.getElementById('single-output-url');
  const previewLink = document.getElementById('preview-single-link');
  const resetBtn = document.getElementById('reset-msg-btn');

  if (!salutationInput || !nameInput || !msgInput || !dateTimeInput || !outputUrlInput || !previewLink) return;

  salutationInput.value = INVITATION_CONFIG.defaultSalutation;
  nameInput.value = 'Nguyễn Minh Anh';
  msgInput.value = INVITATION_CONFIG.defaultMessage;
  dateTimeInput.value = INVITATION_CONFIG.eventDateTimeText;

  const updateOutput = () => {
    const url = buildInvitationUrl(window.location.href, {
      salutation: salutationInput.value || INVITATION_CONFIG.defaultSalutation,
      to: nameInput.value || INVITATION_CONFIG.defaultFriendName,
      msg: msgInput.value || INVITATION_CONFIG.defaultMessage,
      eventDateTime: getCustomEventDateTime(dateTimeInput),
    });
    outputUrlInput.value = url;
    previewLink.href = url;
  };

  const syncFromPickers = () => {
    const formatted = formatVietnameseEventDateTime({
      date: datePicker?.value || '',
      startTime: startPicker?.value || '',
      endTime: endPicker?.value || '',
    });
    if (formatted) {
      dateTimeInput.value = formatted;
    }
    updateOutput();
  };

  salutationInput.addEventListener('input', updateOutput);
  nameInput.addEventListener('input', updateOutput);
  msgInput.addEventListener('input', updateOutput);
  dateTimeInput.addEventListener('input', updateOutput);

  datePicker?.addEventListener('input', syncFromPickers);
  datePicker?.addEventListener('change', syncFromPickers);
  startPicker?.addEventListener('input', syncFromPickers);
  startPicker?.addEventListener('change', syncFromPickers);
  endPicker?.addEventListener('input', syncFromPickers);
  endPicker?.addEventListener('change', syncFromPickers);

  document.querySelectorAll('.chip-btn[data-salutation]').forEach((chip) => {
    chip.addEventListener('click', () => {
      salutationInput.value = chip.dataset.salutation || INVITATION_CONFIG.defaultSalutation;
      updateOutput();
    });
  });

  resetBtn?.addEventListener('click', () => {
    msgInput.value = INVITATION_CONFIG.defaultMessage;
    dateTimeInput.value = INVITATION_CONFIG.eventDateTimeText;
    if (datePicker) datePicker.value = '2027-05-09';
    if (startPicker) startPicker.value = '08:00';
    if (endPicker) endPicker.value = '11:30';
    updateOutput();
  });

  updateOutput();
}

function setupBatchBuilder() {
  const form = document.getElementById('batch-form');
  const batchInput = document.getElementById('batch-input');
  const resultsList = document.getElementById('batch-results');
  const salutationInput = document.getElementById('single-salutation');
  const dateTimeInput = document.getElementById('single-datetime');
  const exportField = document.getElementById('batch-plain-export');
  const copyAllWrap = document.getElementById('batch-copy-all-wrap');

  if (!form || !batchInput || !resultsList || !exportField || !copyAllWrap) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const entries = parseBatchEntries(
      batchInput.value,
      INVITATION_CONFIG.defaultMessage,
      salutationInput?.value || INVITATION_CONFIG.defaultSalutation,
      getCustomEventDateTime(dateTimeInput),
    );

    if (entries.length === 0) {
      resultsList.replaceChildren();
      exportField.value = '';
      copyAllWrap.hidden = true;
      return;
    }

    const exportLines = [];
    const nodes = entries.map((entry, idx) => {
      const url = buildInvitationUrl(window.location.href, entry);
      exportLines.push(`${entry.to}: ${url}`);

      const hiddenUrlId = `batch-url-${idx}`;
      const hiddenUrlInput = document.createElement('input');
      hiddenUrlInput.type = 'text';
      hiddenUrlInput.id = hiddenUrlId;
      hiddenUrlInput.className = 'visually-hidden';
      hiddenUrlInput.readOnly = true;
      hiddenUrlInput.value = url;
      hiddenUrlInput.setAttribute('aria-hidden', 'true');

      const li = document.createElement('li');
      li.className = 'batch-row';

      const meta = document.createElement('div');
      meta.className = 'batch-meta';
      const nameEl = document.createElement('strong');
      nameEl.className = 'batch-name';
      nameEl.textContent = entry.to;
      const msgEl = document.createElement('span');
      msgEl.className = 'batch-msg-preview';
      msgEl.textContent = entry.msg.replace(/\n+/g, ' ');
      meta.append(nameEl, msgEl);

      const actions = document.createElement('div');
      actions.className = 'batch-row-actions';

      const openLink = document.createElement('a');
      openLink.className = 'outline-link-btn';
      openLink.href = url;
      openLink.target = '_blank';
      openLink.rel = 'noopener noreferrer';
      openLink.textContent = 'Xem thử';

      const copyWrap = document.createElement('span');
      copyWrap.className = 'copy';

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'primary-btn copy-button';
      copyBtn.setAttribute('command', '--copy');
      copyBtn.setAttribute('commandfor', hiddenUrlId);
      copyBtn.textContent = 'Copy link';

      const tip = document.createElement('span');
      tip.className = 'tip';
      tip.setAttribute('role', 'status');

      copyWrap.append(copyBtn, tip);
      actions.append(openLink, copyWrap);
      li.append(hiddenUrlInput, meta, actions);
      return li;
    });

    resultsList.replaceChildren(...nodes);
    exportField.value = exportLines.join('\n');
    copyAllWrap.hidden = false;
  });
}

async function setupPortraitTester() {
  const img = document.getElementById('studio-portrait-img');
  const fileInput = document.getElementById('portrait-file-input');
  const statusNote = document.getElementById('portrait-status-note');
  const downloadLink = document.getElementById('download-portrait-link');
  const clearBtn = document.getElementById('clear-portrait-preview-btn');
  if (!img) return;

  const updateStatus = (source) => {
    const previewUrl = getSavedPortraitPreview(INVITATION_CONFIG.localPreviewKey);
    if (source === 'file') {
      if (statusNote) {
        statusNote.textContent = 'Đang hiển thị ảnh thật từ thư mục assets/img/ (sẵn sàng cho mọi người xem trên GitHub Pages).';
      }
      if (downloadLink) downloadLink.hidden = true;
      if (clearBtn) clearBtn.hidden = true;
    } else if (source === 'preview' && previewUrl) {
      if (statusNote) {
        statusNote.textContent = 'Đã gắn ảnh xem trước trên máy bạn (mở trang thiệp chính cũng sẽ thấy ảnh này). Hãy bấm tải portrait.jpg để chép vào assets/img/ trước khi đẩy GitHub!';
      }
      if (downloadLink) {
        downloadLink.href = previewUrl;
        downloadLink.hidden = false;
      }
      if (clearBtn) clearBtn.hidden = false;
    } else {
      if (statusNote) {
        statusNote.textContent = 'Chưa phát hiện file assets/img/portrait.jpg — đang hiển thị khung ảnh mẫu.';
      }
      if (downloadLink) downloadLink.hidden = true;
      if (clearBtn) clearBtn.hidden = true;
    }
  };

  const initialSource = await resolvePortraitInto(img, INVITATION_CONFIG);
  updateStatus(initialSource);

  fileInput?.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      const jpegDataUrl = await renderPortraitToJpegDataUrl(file);
      img.src = jpegDataUrl;
      savePortraitPreview(INVITATION_CONFIG.localPreviewKey, jpegDataUrl);
      if (downloadLink) {
        downloadLink.href = jpegDataUrl;
        downloadLink.hidden = false;
      }
      if (clearBtn) clearBtn.hidden = false;
      if (statusNote) {
        statusNote.textContent = 'Đã gắn ảnh vào khung trên trình duyệt của bạn! Bấm "Tải file portrait.jpg chuẩn" rồi chép vào thư mục assets/img/ để bạn bè qua link GitHub cũng thấy nhé.';
      }
    } catch {
      if (statusNote) {
        statusNote.textContent = 'Không đọc được tệp ảnh này, hãy thử file .jpg hoặc .png khác nhé.';
      }
    }
  });

  clearBtn?.addEventListener('click', async () => {
    clearPortraitPreview(INVITATION_CONFIG.localPreviewKey);
    if (fileInput) fileInput.value = '';
    const nextSource = await resolvePortraitInto(img, INVITATION_CONFIG);
    updateStatus(nextSource);
  });
}

setupCopyInvoker();
setupSingleBuilder();
setupBatchBuilder();
setupPortraitTester();
