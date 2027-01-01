(function () {
  "use strict";

  const config = window.PARTY_CONFIG;
  const guests = window.GUESTS;

  /* ===================================================
   * 1. Canvas 2D — анимация вылетающих $100 купюр
   * =================================================== */
  const canvas = document.getElementById("money-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  let bills = [];
  let rafId = null;

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function createBill(originX, originY, power) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
    const speed = (6.5 + Math.random() * 9.5) * power;
    const width = 56 + Math.random() * 24;
    const height = width * 0.46;

    return {
      x: originX + (Math.random() - 0.5) * 70,
      y: originY + (Math.random() - 0.5) * 20,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.2 * power,
      gravity: 0.14 + Math.random() * 0.08,
      drag: 0.985,
      w: width,
      h: height,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.16,
      flipPhase: Math.random() * Math.PI * 2,
      flipSpeed: 0.07 + Math.random() * 0.11,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 0.45 + Math.random() * 0.9,
      opacity: 1,
      life: 0,
      maxLife: 190 + Math.random() * 110,
      hueShift: Math.random() > 0.5 ? 0 : 1,
    };
  }

  function drawBill(b) {
    const scaleY = Math.cos(b.flipPhase);
    const visualScaleY = Math.abs(scaleY) < 0.08 ? (scaleY < 0 ? -0.08 : 0.08) : scaleY;

    ctx.save();
    ctx.globalAlpha = b.opacity;
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rot);
    ctx.scale(1, visualScaleY);

    const hw = b.w / 2;
    const hh = b.h / 2;

    // Тень под купюрой
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    ctx.fillRect(-hw + 2, -hh + 3, b.w, b.h);

    // Бумажная основа $100
    const paperColor = b.hueShift ? "#cfe0bf" : "#d8e6c7";
    const borderColor = "#2a5d34";
    ctx.fillStyle = paperColor;
    ctx.fillRect(-hw, -hh, b.w, b.h);

    // Внутренняя рамка
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = Math.max(1.2, b.h * 0.07);
    ctx.strokeRect(-hw + 2.5, -hh + 2.5, b.w - 5, b.h - 5);

    // Тонкая золотисто-зелёная кайма
    ctx.strokeStyle = "#4d7e4b";
    ctx.lineWidth = 0.7;
    ctx.strokeRect(-hw + 5, -hh + 5, b.w - 10, b.h - 10);

    // Центральный медальон
    ctx.fillStyle = "#4e7c52";
    ctx.beginPath();
    ctx.ellipse(0, 0, b.h * 0.34, b.h * 0.31, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#dfebd2";
    ctx.beginPath();
    ctx.ellipse(0, 0, b.h * 0.25, b.h * 0.23, 0, 0, Math.PI * 2);
    ctx.fill();

    // Знак $
    ctx.fillStyle = "#1c4424";
    ctx.font = `800 ${Math.round(b.h * 0.38)}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("$", 0, 0.5);

    // Номиналы «100» по углам
    ctx.font = `700 ${Math.round(b.h * 0.22)}px "IBM Plex Mono", monospace`;
    ctx.textAlign = "left";
    ctx.fillText("100", -hw + 6, -hh + 7.5);
    ctx.textAlign = "right";
    ctx.fillText("100", hw - 6, hh - 7);

    // Лёгкая золотая полоска справа
    ctx.fillStyle = "rgba(182, 146, 56, 0.45)";
    ctx.fillRect(hw * 0.42, -hh + 3, Math.max(1.5, b.w * 0.03), b.h - 6);

    ctx.restore();
  }

  function animateBills() {
    if (!ctx) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    bills = bills.filter((b) => b.life < b.maxLife && b.y < window.innerHeight + 120);

    for (const b of bills) {
      b.life += 1;
      b.vy += b.gravity;
      b.vx *= b.drag;
      b.vy *= 0.992;
      b.swayPhase += 0.08;
      b.x += b.vx + Math.sin(b.swayPhase) * b.swayAmp;
      b.y += b.vy;
      b.rot += b.vRot;
      b.flipPhase += b.flipSpeed;

      if (b.life > b.maxLife - 45) {
        b.opacity = Math.max(0, (b.maxLife - b.life) / 45);
      }

      drawBill(b);
    }

    if (bills.length > 0) {
      rafId = requestAnimationFrame(animateBills);
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      rafId = null;
    }
  }

  function burstDollars(count, originX, originY, power) {
    if (!ctx) return;
    const ox = typeof originX === "number" ? originX : window.innerWidth / 2;
    const oy = typeof originY === "number" ? originY : window.innerHeight * 0.45;
    const p = power || 1;

    for (let i = 0; i < count; i += 1) {
      bills.push(createBill(ox, oy, p));
    }
    if (!rafId) {
      rafId = requestAnimationFrame(animateBills);
    }
  }

  /* ===================================================
   * 2. Лёгкий звук «шелеста купюр» (Web Audio API)
   * =================================================== */
  function playCashRustle() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const audio = new AudioCtx();
      const now = audio.currentTime;

      // Короткий мягкий шум, напоминающий открытие конверта
      const bufferSize = Math.floor(audio.sampleRate * 0.22);
      const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize) * 0.16;
      }

      const noise = audio.createBufferSource();
      noise.buffer = buffer;

      const filter = audio.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(2800, now + 0.2);
      filter.Q.value = 1.6;

      const gain = audio.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);
      noise.start(now);

      // Тёплый акцент-колокольчик
      const osc = audio.createOscillator();
      const oscGain = audio.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(784, now + 0.05);
      osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.18);
      oscGain.gain.setValueAtTime(0.001, now + 0.05);
      oscGain.gain.linearRampToValueAtTime(0.08, now + 0.08);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

      osc.connect(oscGain);
      oscGain.connect(audio.destination);
      osc.start(now + 0.05);
      osc.stop(now + 0.38);
    } catch (_) {
      // Игнорируем, если звук заблокирован браузером
    }
  }

  /* ===================================================
   * 3. Toast & Copy helpers
   * =================================================== */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2400);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Скопировано ✓");
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast("Скопировано ✓");
      } catch (__) {
        showToast("Не удалось скопировать");
      }
      document.body.removeChild(ta);
    }
  }

  /* ===================================================
   * 4. Поиск гостя по ?guest=<slug>
   * =================================================== */
  function getCurrentGuest() {
    const params = new URLSearchParams(window.location.search);
    const raw = (params.get("guest") || "").trim().toLowerCase();
    if (!raw) return null;
    const normalized = raw === "anya-spring" ? "anya" : raw;
    if (guests[normalized]) return guests[normalized];

    const keys = Object.keys(guests);
    for (const k of keys) {
      if (k.toLowerCase() === normalized) return guests[k];
    }
    return null;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function buildTelegramUrl(text) {
    return `https://t.me/+${config.phoneDigits}?text=${encodeURIComponent(text)}`;
  }

  function buildWhatsAppUrl(text) {
    return `https://wa.me/${config.phoneDigits}?text=${encodeURIComponent(text)}`;
  }

  /* ===================================================
   * 5. Инициализация интерфейса
   * =================================================== */
  const guest = getCurrentGuest();
  const envelopeStage = document.getElementById("envelope-stage");
  const letterStage = document.getElementById("letter-stage");
  const fallbackStage = document.getElementById("fallback-stage");

  if (!guest) {
    envelopeStage.classList.add("hidden");
    letterStage.classList.add("hidden");
    fallbackStage.classList.remove("hidden");
    return;
  }

  document.title = guest.isDemo
    ? `${guest.envelopeLabel} — Интерактивное приглашение`
    : `${guest.envelopeLabel} — Закрытая встреча 9 января`;

  // Заполняем конверт и бейдж
  const slipNameEl = document.getElementById("slip-name");
  const peekTitleEl = document.getElementById("peek-title");
  const envelopeSubtitleEl = document.getElementById("envelope-subtitle");

  if (guest.isDemo) {
    const topBadgeText = document.querySelector(".top-badge span:last-child");
    const peekKickerEl = document.querySelector(".peek-kicker");
    const peekMetaEl = document.querySelector(".peek-meta");
    const waxDateEl = document.querySelector(".wax-seal-date");
    const waxSubEl = document.querySelector(".wax-seal-sub");
    if (topBadgeText) topBadgeText.textContent = "Закрытая встреча • VIP • 2000s";
    if (peekKickerEl) peekKickerEl.textContent = "VIP • 2000s • DEMO";
    if (peekMetaEl) peekMetaEl.textContent = "Секретная локация";
    if (waxDateEl) waxDateEl.textContent = "VIP";
    if (waxSubEl) waxSubEl.textContent = "2000s";
  }

  slipNameEl.textContent = guest.envelopeLabel;
  peekTitleEl.textContent = !guest.hasRole
    ? guest.envelopeLabel
    : `${guest.name}, тебя ждут!`;
  envelopeSubtitleEl.textContent = guest.isDemo
    ? "Личный денежный конверт от Насти. Нажми, чтобы вскрыть и оценить атмосферу!"
    : !guest.hasRole
    ? "Тёплый личный конверт от Насти — нажми, чтобы открыть."
    : "Личный денежный конверт от Насти. Нажми, чтобы вскрыть и узнать детали 9 января.";

  // Обработчик открытия конверта
  const envelopeBtn = document.getElementById("envelope-button");
  const openBtn = document.getElementById("open-envelope-cta");
  let isOpened = false;

  function openEnvelope() {
    if (isOpened) return;
    isOpened = true;

    envelopeBtn.classList.add("opening");
    playCashRustle();

    const rect = envelopeBtn.getBoundingClientRect();
    const ox = rect.left + rect.width / 2;
    const oy = rect.top + rect.height * 0.36;

    // Два каскадных залпа долларов
    setTimeout(() => burstDollars(38, ox, oy, 1.08), 170);
    setTimeout(() => burstDollars(24, ox, oy - 16, 1.2), 420);

    // Плавный переход к развёрнутому приглашению
    setTimeout(() => {
      envelopeStage.classList.add("fade-out");
    }, 860);

    setTimeout(() => {
      envelopeStage.classList.add("hidden");
      renderLetter(guest);
      letterStage.classList.remove("hidden");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 1220);
  }

  envelopeBtn.addEventListener("click", openEnvelope);
  openBtn.addEventListener("click", openEnvelope);

  /* ===================================================
   * 6. Рендер приглашения и интерактивных блоков
   * =================================================== */
  function renderLetter(g) {
    const introText = !g.hasRole ? g.vipMessage : g.intro;

    let bodyHtml = `
      <div class="paper-card">
        <div class="letter-header">
          <span class="letter-kicker">${
            g.isDemo
              ? "Демо-конверт • 2000s"
              : !g.hasRole
              ? "Личное приглашение"
              : "Закрытая встреча • 2000s"
          }</span>
          <h1 class="letter-title">${escapeHtml(g.greeting)}</h1>
          <p class="letter-intro">${escapeHtml(introText)}</p>
        </div>
    `;

    if (!g.isDemo) {
      bodyHtml += `
        <div class="info-grid">
          <div class="info-cell">
            <span class="info-label">Когда отмечаем</span>
            <span class="info-value">${escapeHtml(config.partyDateShort)}</span>
            <span class="info-sub">ДР Насти — ${escapeHtml(config.birthdayDate)}</span>
          </div>
          <div class="info-cell">
            <span class="info-label">Сбор гостей</span>
            <span class="info-value">${escapeHtml(config.partyTime)}</span>
            <span class="info-sub">${escapeHtml(config.formatText)}</span>
          </div>
          <div class="info-cell full">
            <span class="info-label">Адрес</span>
            <span class="info-value">${escapeHtml(config.addressShort)}, Одесса</span>
            <a class="map-link" href="${config.mapsUrl}" target="_blank" rel="noopener noreferrer">
              📍 Открыть на карте →
            </a>
          </div>
        </div>
      `;
    }

    if (g.hasRole && g.isDemo) {
      const demoRolesHtml = (g.demoRoles || [])
        .map(
          (item) => `
          <div class="demo-role-item">
            <span class="known-name">${escapeHtml(item.icon)} ${escapeHtml(item.title)}</span> — ${escapeHtml(item.hint)}
          </div>
        `
        )
        .join("");

      bodyHtml += `
        <div class="vibe-box" style="margin-top: 20px;">
          <h2 class="vibe-box-title">✨ Вайб и одежда: ${escapeHtml(config.vibeTitle)}</h2>
          <p><strong>Образ в стиле 2000-х обязателен (но удобство на первом месте)!</strong> ${escapeHtml(config.comfortRule)}</p>
        </div>

        <div class="gift-box">
          <h2 class="gift-box-title">🎁 ${escapeHtml(config.giftTitle)}</h2>
          <p>${escapeHtml(config.giftText)}</p>
        </div>

        <div class="dossier-shell" id="dossier-shell">
          <div class="dossier-sealed" id="dossier-sealed">
            <span class="sealed-tag">🔒 Засекреченный конверт</span>
            <h2 class="sealed-title">Загадочные образы вечера</h2>
            <p class="sealed-desc">
              Внутри — завуалированные роли закрытой встречи (без спойлеров, дат и адресов!).
            </p>
            <button type="button" class="btn-reveal" id="btn-reveal-role">
              🔐 Посмотреть скрытые образы игры
            </button>
          </div>

          <div class="dossier-open hidden" id="dossier-open">
            <span class="secret-stamp">Совершенно секретно</span>
            <div class="role-kicker">Засекреченные образы игры</div>
            <div class="role-head">
              <span class="role-emoji">${escapeHtml(g.roleIcon)}</span>
              <div>
                <h2 class="role-title">${escapeHtml(g.role)}</h2>
                <p class="role-subtitle">${escapeHtml(g.roleSubtitle)}</p>
              </div>
            </div>

            <div class="dossier-block">
              <h3 class="dossier-block-title">Кто скрывается в этой комнате (без спойлеров)</h3>
              <div class="demo-roles-list">${demoRolesHtml}</div>
            </div>

            <div class="dossier-block">
              <h3 class="dossier-block-title">Как это работает</h3>
              <p class="dossier-text">${escapeHtml(g.mission)}</p>
            </div>

            <div class="conspiracy-box">
              <h3 class="conspiracy-title">⚠️ Полная конспирация</h3>
              <p class="conspiracy-text">${escapeHtml(g.secrecyRule)}</p>
            </div>
          </div>
        </div>

        <div class="rsvp-section" id="rsvp-section">
          <h2 class="rsvp-title">Дай знать, как планируешь</h2>
          <p class="rsvp-sub">Пример интерактивной анкеты — гость выбирает вариант, и открывается готовое сообщение для Насти.</p>

          <div class="pill-group" id="attendance-group">
            <button type="button" class="choice-pill selected" data-attendance="overnight">
              <span class="choice-radio"></span>
              <span>🛏️ ${escapeHtml(config.rsvpOptions.overnight.label)}</span>
            </button>
            <button type="button" class="choice-pill" data-attendance="noOvernight">
              <span class="choice-radio"></span>
              <span>🚕 ${escapeHtml(config.rsvpOptions.noOvernight.label)}</span>
            </button>
            <button type="button" class="choice-pill" data-attendance="decline">
              <span class="choice-radio"></span>
              <span>😔 ${escapeHtml(config.rsvpOptions.decline.label)}</span>
            </button>
          </div>

          <div class="sauna-block" id="sauna-block">
            <h3 class="sauna-heading">По поводу реальной сауны в доме</h3>
            <p class="sauna-desc">${escapeHtml(config.saunaPrompt)}</p>
            <div class="pill-group" id="sauna-group">
              <button type="button" class="choice-pill selected" data-sauna="no">
                <span class="choice-radio"></span>
                <span>🥂 ${escapeHtml(config.saunaOptions.no.label)}</span>
              </button>
              <button type="button" class="choice-pill" data-sauna="yes">
                <span class="choice-radio"></span>
                <span>🧖 ${escapeHtml(config.saunaOptions.yes.label)}</span>
              </button>
            </div>
          </div>

          <div class="rsvp-preview" id="rsvp-preview"></div>

          <div class="send-actions">
            <a class="btn-primary" id="btn-tg" href="#" target="_blank" rel="noopener noreferrer">
              ✈️ Отправить ответ Насте в Telegram
            </a>
            <div class="send-row-secondary">
              <a class="btn-secondary" id="btn-wa" href="#" target="_blank" rel="noopener noreferrer">
                💬 WhatsApp
              </a>
              <button type="button" class="btn-secondary" id="btn-copy-rsvp">
                📋 Скопировать ответ
              </button>
            </div>
          </div>
        </div>
      `;
    } else if (g.hasRole) {
      // Игровое приглашение с ролью и анкетой
      const knownItemsHtml = g.knownInfo
        .map(
          (item) => `
          <div class="known-item">
            <span class="known-name">${escapeHtml(item.name)}</span> — ${escapeHtml(item.hint)}
          </div>
        `
        )
        .join("");

      bodyHtml += `
        <div class="vibe-box">
          <h2 class="vibe-box-title">✨ Вайб и одежда: ${escapeHtml(config.vibeTitle)}</h2>
          <p><strong>Образ в стиле 2000-х обязателен (но удобство на первом месте)!</strong> ${escapeHtml(config.comfortRule)}</p>
        </div>

        <div class="gift-box">
          <h2 class="gift-box-title">🎁 ${escapeHtml(config.giftTitle)}</h2>
          <p>${escapeHtml(config.giftText)}</p>
        </div>

        <div class="dossier-shell" id="dossier-shell">
          <div class="dossier-sealed" id="dossier-sealed">
            <span class="sealed-tag">🔒 Засекреченный конверт</span>
            <h2 class="sealed-title">Твоя роль в этой встрече</h2>
            <p class="sealed-desc">
              Внутри — кто ты, зачем приехал(а) на делёжку бизнеса, кого знаешь по имени и чего лучше бояться.
            </p>
            <button type="button" class="btn-reveal" id="btn-reveal-role">
              🔐 Узнать свою тайную роль и контекст
            </button>
          </div>

          <div class="dossier-open hidden" id="dossier-open">
            <span class="secret-stamp">Совершенно секретно</span>
            <div class="role-kicker">Твоё досье на 9 января</div>
            <div class="role-head">
              <span class="role-emoji">${escapeHtml(g.roleIcon)}</span>
              <div>
                <h2 class="role-title">${escapeHtml(g.role)}</h2>
                <p class="role-subtitle">${escapeHtml(g.roleSubtitle)}</p>
              </div>
            </div>

            <div class="dossier-block">
              <h3 class="dossier-block-title">Твоя миссия на вечер</h3>
              <p class="dossier-text">${escapeHtml(g.mission)}</p>
            </div>

            <div class="dossier-block">
              <h3 class="dossier-block-title">Закрытая инфа: что ты знаешь</h3>
              <div class="known-list">${knownItemsHtml}</div>
              <p class="rumors-note">${escapeHtml(g.rumors)}</p>
            </div>

            <div class="dossier-block">
              <h3 class="dossier-block-title">Твой образ 2000-х под роль (обязательно, но удобно)</h3>
              <p class="dossier-text">${escapeHtml(g.styleHint)}</p>
            </div>

            <div class="conspiracy-box">
              <h3 class="conspiracy-title">⚠️ Правило конспирации</h3>
              <p class="conspiracy-text">${escapeHtml(g.secrecyRule)}</p>
            </div>
          </div>
        </div>

        <div class="rsvp-section" id="rsvp-section">
          <h2 class="rsvp-title">Дай знать, как планируешь</h2>
          <p class="rsvp-sub">Выбери вариант и нажми кнопку — откроется готовое сообщение для Насти.</p>

          <div class="pill-group" id="attendance-group">
            <button type="button" class="choice-pill selected" data-attendance="overnight">
              <span class="choice-radio"></span>
              <span>🛏️ ${escapeHtml(config.rsvpOptions.overnight.label)}</span>
            </button>
            <button type="button" class="choice-pill" data-attendance="noOvernight">
              <span class="choice-radio"></span>
              <span>🚕 ${escapeHtml(config.rsvpOptions.noOvernight.label)}</span>
            </button>
            <button type="button" class="choice-pill" data-attendance="decline">
              <span class="choice-radio"></span>
              <span>😔 ${escapeHtml(config.rsvpOptions.decline.label)}</span>
            </button>
          </div>

          <div class="sauna-block" id="sauna-block">
            <h3 class="sauna-heading">По поводу реальной сауны в доме</h3>
            <p class="sauna-desc">${escapeHtml(config.saunaPrompt)}</p>
            <div class="pill-group" id="sauna-group">
              <button type="button" class="choice-pill selected" data-sauna="no">
                <span class="choice-radio"></span>
                <span>🥂 ${escapeHtml(config.saunaOptions.no.label)}</span>
              </button>
              <button type="button" class="choice-pill" data-sauna="yes">
                <span class="choice-radio"></span>
                <span>🧖 ${escapeHtml(config.saunaOptions.yes.label)}</span>
              </button>
            </div>
          </div>

          <div class="rsvp-preview" id="rsvp-preview"></div>

          <div class="send-actions">
            <a class="btn-primary" id="btn-tg" href="#" target="_blank" rel="noopener noreferrer">
              ✈️ Отправить ответ Насте в Telegram
            </a>
            <div class="send-row-secondary">
              <a class="btn-secondary" id="btn-wa" href="#" target="_blank" rel="noopener noreferrer">
                💬 WhatsApp
              </a>
              <button type="button" class="btn-secondary" id="btn-copy-rsvp">
                📋 Скопировать ответ
              </button>
            </div>
          </div>
        </div>
      `;
    } else {
      // Специальное VIP-приглашение для Ани Спринг (на «вы», без роли и анкеты)
      const vipReplyText =
        "Настя, привет! Спасибо за такое милое приглашение 🤍 На 9 января я всё ещё помню, что не смогу, но очень приятно получить конверт! Если вдруг что-то изменится — обязательно напишу.";

      bodyHtml += `
        <div class="vip-card">
          <span class="vip-badge">💛 Просто с теплом</span>
          <p class="vip-note">${escapeHtml(g.vipWarmNote)}</p>
        </div>

        <div class="send-actions">
          <a class="btn-primary" href="${buildTelegramUrl(vipReplyText)}" target="_blank" rel="noopener noreferrer">
            ✈️ Написать Насте в Telegram
          </a>
          <div class="send-row-secondary">
            <a class="btn-secondary" href="${buildWhatsAppUrl(vipReplyText)}" target="_blank" rel="noopener noreferrer">
              💬 WhatsApp
            </a>
            <button type="button" class="btn-secondary" id="btn-copy-vip">
              📋 Скопировать текст
            </button>
          </div>
        </div>
      `;
    }

    bodyHtml += `
        <div class="letter-footer">
          <button type="button" class="btn-cash-rain" id="btn-cash-rain">
            💸 Подбросить ещё долларов
          </button>
          <span class="footer-sign">${
            g.isDemo
              ? `С теплом, ${escapeHtml(config.hostName)} ✨`
              : `С теплом, ${escapeHtml(config.hostName)} • Одесса, 2027`
          }</span>
        </div>
      </div>
    `;

    letterStage.innerHTML = bodyHtml;

    // Кнопка повторного залпа долларов
    const cashRainBtn = document.getElementById("btn-cash-rain");
    if (cashRainBtn) {
      cashRainBtn.addEventListener("click", () => {
        playCashRustle();
        const r = cashRainBtn.getBoundingClientRect();
        burstDollars(32, r.left + r.width / 2, r.top, 1.05);
      });
    }

    if (!g.hasRole) {
      const copyVipBtn = document.getElementById("btn-copy-vip");
      if (copyVipBtn) {
        copyVipBtn.addEventListener("click", () => {
          copyText(
            "Настя, привет! Спасибо за такое милое приглашение 🤍 На 9 января я всё ещё помню, что не смогу, но очень приятно получить конверт! Если вдруг что-то изменится — обязательно напишу."
          );
        });
      }
      return;
    }

    // Кнопка раскрытия тайной роли
    const revealBtn = document.getElementById("btn-reveal-role");
    const sealedEl = document.getElementById("dossier-sealed");
    const openEl = document.getElementById("dossier-open");
    if (revealBtn && sealedEl && openEl) {
      revealBtn.addEventListener("click", () => {
        playCashRustle();
        const r = revealBtn.getBoundingClientRect();
        burstDollars(22, r.left + r.width / 2, r.top, 0.95);
        sealedEl.classList.add("hidden");
        openEl.classList.remove("hidden");
      });
    }

    // Интерактивная RSVP-анкета
    let attendance = "overnight";
    let sauna = "no";

    const attendanceBtns = Array.from(document.querySelectorAll("[data-attendance]"));
    const saunaBtns = Array.from(document.querySelectorAll("[data-sauna]"));
    const saunaBlock = document.getElementById("sauna-block");
    const previewEl = document.getElementById("rsvp-preview");
    const tgLink = document.getElementById("btn-tg");
    const waLink = document.getElementById("btn-wa");
    const copyRsvpBtn = document.getElementById("btn-copy-rsvp");

    function buildRsvpMessage() {
      const attText = config.rsvpOptions[attendance].shortText;
      if (g.isDemo) {
        if (attendance === "decline") {
          return `Привет, Настя! Это ${g.fullName} — заценила конверт, просто огонь 🔥`;
        }
        const saunaText = config.saunaOptions[sauna].shortText;
        return `Привет, Настя! Это ${g.fullName} — заценила конверт, просто огонь 🔥 По формату: ${attText}. По сауне: ${saunaText}`;
      }
      if (attendance === "decline") {
        return `Привет, Настя! Это ${g.fullName}. По 9 января: ${attText}`;
      }
      const saunaText = config.saunaOptions[sauna].shortText;
      return `Привет, Настя! Это ${g.fullName}. По 9 января: ${attText}. По сауне: ${saunaText}`;
    }

    function syncRsvpUi() {
      const msg = buildRsvpMessage();
      previewEl.innerHTML = `<strong>Текст ответа:</strong> ${escapeHtml(msg)}`;
      tgLink.href = buildTelegramUrl(msg);
      waLink.href = buildWhatsAppUrl(msg);
      saunaBlock.classList.toggle("hidden", attendance === "decline");
    }

    attendanceBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        attendance = btn.dataset.attendance;
        attendanceBtns.forEach((b) => b.classList.toggle("selected", b === btn));
        syncRsvpUi();
      });
    });

    saunaBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        sauna = btn.dataset.sauna;
        saunaBtns.forEach((b) => b.classList.toggle("selected", b === btn));
        syncRsvpUi();
      });
    });

    copyRsvpBtn.addEventListener("click", () => {
      copyText(buildRsvpMessage());
    });

    syncRsvpUi();
  }
})();
