document.addEventListener("DOMContentLoaded", () => {
  const data = loadSiteData();

  // ข้อมูลหลักและโปรไฟล์
  setText("nav-name", data.profile.name);
  setText("hero-name", data.profile.name);
  setText("card-name", data.profile.name);
  setText("footer-name", data.profile.name);
  setText("hero-followers", data.profile.followers);
  setText("hero-tagline", data.profile.tagline);
  setText("hero-subtitle", data.profile.subtitle);
  setText("card-location", data.profile.location);
  setText("footer-location", data.profile.location);
  setText("year", new Date().getFullYear());

  // ลิงก์แผนที่
  const heroMap = document.getElementById("hero-map-link");
  const footerMap = document.getElementById("footer-map-link");
  if (heroMap) heroMap.href = data.profile.mapUrl;
  if (footerMap) footerMap.href = data.profile.mapUrl;

  // รูปโปรไฟล์ (หากมีการระบุไฟล์รูปใน data.js)
  const avatarContainer = document.getElementById("avatar-container");
  if (avatarContainer && data.profile.avatarImage) {
    avatarContainer.innerHTML = `<img src="${escapeHtml(data.profile.avatarImage)}" alt="${escapeHtml(data.profile.name)}" />`;
  }

  // ประกาศและกำหนดการ
  const annContainer = document.getElementById("announcement-list");
  if (annContainer) {
    annContainer.innerHTML = data.announcements.length
      ? data.announcements.map(item => `
          <article class="card announcement-card">
            <span class="tag">${escapeHtml(item.date)}</span>
            <h3>${escapeHtml(item.title)}</h3>
            <p class="muted">${escapeHtml(item.detail)}</p>
          </article>
        `).join("")
      : `<p class="muted">ยังไม่มีประกาศใหม่ในขณะนี้</p>`;
  }

  // รายการบริการและพิธีกรรม + ตัวเลือกในฟอร์มจองคิว
  const srvContainer = document.getElementById("service-list");
  const serviceSelect = document.getElementById("book-service");
  if (srvContainer) {
    srvContainer.innerHTML = data.services.map(srv => `
      <article class="card service-card">
        <span class="service-note">${escapeHtml(srv.note)}</span>
        <h3>${escapeHtml(srv.title)}</h3>
        <p class="muted">${escapeHtml(srv.description)}</p>
      </article>
    `).join("");
  }
  if (serviceSelect) {
    serviceSelect.innerHTML = data.services.map(srv =>
      `<option value="${escapeAttr(srv.title)}">${escapeHtml(srv.title)}</option>`
    ).join("");
  }

  // ตารางสีเสื้อมงคลประจำวัน
  const dayTabs = document.getElementById("day-tabs");
  const colorResult = document.getElementById("color-result");
  const days = Object.keys(data.auspiciousColors);
  const todayIndex = new Date().getDay(); // 0 = อาทิตย์ ... 6 = เสาร์
  const defaultDay = days[todayIndex] || days[0];

  function renderDayColor(dayName) {
    const info = data.auspiciousColors[dayName];
    if (!info || !colorResult) return;

    document.querySelectorAll(".day-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.day === dayName);
    });

    colorResult.innerHTML = `
      <h3 class="result-day-title">สีมงคลประจำ${escapeHtml(dayName)}</h3>
      <div class="color-grid">
        <div class="color-item">
          <span>เสริมการงาน</span>
          <strong>${escapeHtml(info.work)}</strong>
        </div>
        <div class="color-item">
          <span>เสริมการเงิน</span>
          <strong>${escapeHtml(info.money)}</strong>
        </div>
        <div class="color-item">
          <span>เสริมความรักและเมตตา</span>
          <strong>${escapeHtml(info.love)}</strong>
        </div>
        <div class="color-item avoid">
          <span>สีที่ควรเลี่ยง / กาลกิณี</span>
          <strong>${escapeHtml(info.avoid)}</strong>
        </div>
      </div>
    `;
  }

  if (dayTabs) {
    dayTabs.innerHTML = days.map(day =>
      `<button type="button" class="day-tab" data-day="${escapeAttr(day)}">${escapeHtml(day)}</button>`
    ).join("");
    dayTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".day-tab");
      if (btn) renderDayColor(btn.dataset.day);
    });
    renderDayColor(defaultDay);
  }

  // รีวิว / เสียงตอบรับ
  const revContainer = document.getElementById("testimonial-list");
  if (revContainer) {
    revContainer.innerHTML = data.testimonials.map(rev => `
      <article class="card quote-card">
        <p class="quote-text">“${escapeHtml(rev.text)}”</p>
        <div class="quote-author">— ${escapeHtml(rev.name)}</div>
      </article>
    `).join("");
  }

  // รายชื่อแอดมิน
  const adminContainer = document.getElementById("admin-list");
  if (adminContainer) {
    adminContainer.innerHTML = data.admins.map(adm => `
      <div class="card admin-card">
        <div>
          <div class="admin-name">${escapeHtml(adm.name)}</div>
          <div class="muted small">${escapeHtml(adm.role)}</div>
          <div class="admin-phone">${escapeHtml(adm.phone)}</div>
        </div>
        <div class="admin-actions">
          <a href="tel:${escapeAttr(adm.telLink)}" class="btn-gold small-btn">โทรออก</a>
          <button type="button" class="btn-outline-sm copy-phone-btn" data-phone="${escapeAttr(adm.phone)}">คัดลอกเบอร์</button>
        </div>
      </div>
    `).join("");

    adminContainer.addEventListener("click", async (e) => {
      const btn = e.target.closest(".copy-phone-btn");
      if (!btn) return;
      await copyText(btn.dataset.phone);
      const oldText = btn.textContent;
      btn.textContent = "คัดลอกแล้ว ✓";
      setTimeout(() => (btn.textContent = oldText), 1800);
    });
  }

  // ฟอร์มสร้างข้อความนัดหมาย
  const bookingForm = document.getElementById("booking-form");
  const bookingOutput = document.getElementById("booking-output");
  if (bookingForm && bookingOutput) {
    bookingForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const customerName = document.getElementById("book-name").value.trim();
      const serviceName = document.getElementById("book-service").value;
      const preferredTime = document.getElementById("book-date").value.trim();

      const message =
`สวัสดีแอดมินสำนัก${data.profile.name}
ชื่อผู้ติดต่อ: ${customerName}
หัวข้อที่สนใจ: ${serviceName}
วัน/เวลาที่สะดวก: ${preferredTime}
ขอสอบถามคิวและรายละเอียดเพิ่มเติมครับ/ค่ะ`;

      bookingOutput.classList.remove("hidden");
      bookingOutput.innerHTML = `
        <pre>${escapeHtml(message)}</pre>
        <button type="button" class="btn-outline-sm" id="recopy-booking">คัดลอกข้อความอีกครั้ง</button>
      `;

      await copyText(message);
      document.getElementById("recopy-booking")?.addEventListener("click", async () => {
        await copyText(message);
        alert("คัดลอกข้อความนัดหมายเรียบร้อยแล้ว");
      });
    });
  }
});

function setText(id, text) {
  const el = document.getElementById(id);
  if (el && text !== undefined) el.textContent = text;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
  }
}

function escapeHtml(str) {
  var s = String(str === undefined || str === null ? "" : str);
  s = s.replace(/&/g, "\x26amp;");
  s = s.replace(/</g, "\x26lt;");
  s = s.replace(/>/g, "\x26gt;");
  s = s.replace(/\x22/g, "\x26quot;");
  s = s.replace(/\x27/g, "\x26#39;");
  return s;
}

function escapeAttr(str) {
  return escapeHtml(str);
}