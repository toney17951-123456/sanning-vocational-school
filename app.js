(function () {
  const data = window.SANNING_DATA;
  if (!data) return;

  // --- Mobile Nav Toggle ---
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");
  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        navLinks.classList.remove("open");
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // --- Scrollspy for Nav ---
  const sections = ["hero", "advantages", "about", "teachers", "courses", "contact"];
  const navAnchors = Array.from(document.querySelectorAll(".nav-link"));
  window.addEventListener("scroll", () => {
    const y = window.scrollY + 120;
    let current = "hero";
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= y) current = id;
    }
    navAnchors.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === "#" + current);
    });
  });

  // --- About Tabs ---
  const aboutPanel = document.getElementById("aboutPanel");
  const aboutTabs = Array.from(document.querySelectorAll(".about-tab"));

  function renderAbout(key) {
    const item = data.aboutTabs[key];
    if (!item || !aboutPanel) return;
    aboutPanel.innerHTML = `
      <span class="about-panel-tag">${item.tag}</span>
      <h3>${item.title}</h3>
      <p>${item.content}</p>
      <div class="about-highlights">
        ${item.highlights.map((h) => `<span class="highlight-chip">✓ ${h}</span>`).join("")}
      </div>
    `;
  }

  aboutTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      aboutTabs.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      renderAbout(btn.dataset.tab);
    });
  });
  renderAbout("overview");

  // --- Teachers Grid ---
  const teachersGrid = document.getElementById("teachersGrid");
  const teacherFilter = document.getElementById("teacherFilter");

  if (teacherFilter) {
    data.teachers.forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t.name;
      opt.textContent = `${t.name} (${data.courses.filter((c) => c.teacher === t.name).length}门)`;
      teacherFilter.appendChild(opt);
    });
  }

  function renderTeachers() {
    if (!teachersGrid) return;
    teachersGrid.innerHTML = data.teachers
      .map(
        (t) => `
      <article class="teacher-card">
        <div class="teacher-head">
          <div class="teacher-avatar ${t.avatarClass}">${t.name.slice(0, 1)}</div>
          <div>
            <h3 class="teacher-name">${t.name}</h3>
            <p class="teacher-title">${t.title}</p>
          </div>
        </div>
        <p class="teacher-bio">${t.bio}</p>
        <div class="teacher-tags">
          ${t.courses
            .slice(0, 3)
            .map(
              (cName) =>
                `<button type="button" class="course-chip-btn" data-jump-course="${cName}" title="点击查看《${cName}》详情">《${cName}》</button>`
            )
            .join("")}
        </div>
      </article>
    `
      )
      .join("");
  }
  renderTeachers();

  // --- Courses Filter & Grid ---
  const coursesGrid = document.getElementById("coursesGrid");
  const courseCountText = document.getElementById("courseCountText");
  const resetFilterBtn = document.getElementById("resetFilterBtn");
  const courseSearch = document.getElementById("courseSearch");
  const categoryTabs = Array.from(document.querySelectorAll(".cat-tab"));

  let state = {
    category: "all",
    teacher: "all",
    keyword: ""
  };

  // Update category counts dynamically
  categoryTabs.forEach((tab) => {
    const cat = tab.dataset.cat;
    if (cat !== "all") {
      const cnt = data.courses.filter((c) => c.category === cat).length;
      tab.textContent = `${data.categoryLabels[cat]} (${cnt})`;
    }
  });

  function getFilteredCourses() {
    const kw = state.keyword.trim().toLowerCase();
    return data.courses.filter((c) => {
      if (state.category !== "all" && c.category !== state.category) return false;
      if (state.teacher !== "all" && c.teacher !== state.teacher) return false;
      if (kw) {
        const hay = `${c.name} ${c.teacher} ${c.summary} ${data.categoryLabels[c.category]}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }

  function renderCourses() {
    if (!coursesGrid) return;
    const list = getFilteredCourses();
    const isFiltered = state.category !== "all" || state.teacher !== "all" || state.keyword.trim() !== "";
    if (courseCountText) {
      courseCountText.textContent = isFiltered
        ? `筛选结果：共找到 ${list.length} 门课程（总计 ${data.courses.length} 门）`
        : `共展示 ${list.length} 门课程`;
    }
    if (resetFilterBtn) {
      resetFilterBtn.hidden = !isFiltered;
    }

    if (list.length === 0) {
      coursesGrid.innerHTML = `
        <div class="empty-state">
          <p>未找到匹配的培训课程，请尝试调整筛选条件或搜索关键词。</p>
        </div>
      `;
      return;
    }

    coursesGrid.innerHTML = list
      .map(
        (c) => `
      <article class="course-card">
        <div class="course-cover">
          <div class="course-cover-top">
            <span class="course-cat-pill pill-${c.category}">${data.categoryLabels[c.category]}</span>
            <span class="course-dur-pill">${c.duration}</span>
          </div>
          <h3>${c.name}</h3>
        </div>
        <div class="course-body">
          <p class="course-summary">${c.summary}</p>
          <div class="course-meta-row">
            <span>讲师：<strong>${c.teacher}</strong></span>
            <span class="course-price">¥${c.price.toLocaleString()}</span>
          </div>
          <div class="course-actions">
            <button type="button" class="btn btn-light btn-sm" data-detail="${c.name}">查看详情</button>
            <button type="button" class="btn btn-primary btn-sm" data-enroll="${c.name}">立即报名</button>
          </div>
        </div>
      </article>
    `
      )
      .join("");
  }

  categoryTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      categoryTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      state.category = tab.dataset.cat;
      renderCourses();
    });
  });

  if (teacherFilter) {
    teacherFilter.addEventListener("change", () => {
      state.teacher = teacherFilter.value;
      renderCourses();
    });
  }

  if (courseSearch) {
    courseSearch.addEventListener("input", () => {
      state.keyword = courseSearch.value;
      renderCourses();
    });
  }

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener("click", () => {
      state = { category: "all", teacher: "all", keyword: "" };
      categoryTabs.forEach((t) => t.classList.toggle("active", t.dataset.cat === "all"));
      if (teacherFilter) teacherFilter.value = "all";
      if (courseSearch) courseSearch.value = "";
      renderCourses();
    });
  }

  renderCourses();

  // --- Modals: Detail & Enroll ---
  const detailModal = document.getElementById("detailModal");
  const detailCategoryBadge = document.getElementById("detailCategoryBadge");
  const detailModalTitle = document.getElementById("detailModalTitle");
  const detailModalBody = document.getElementById("detailModalBody");
  const detailEnrollBtn = document.getElementById("detailEnrollBtn");

  const enrollModal = document.getElementById("enrollModal");
  const enrollModalTitle = document.getElementById("enrollModalTitle");
  const enrollModalBody = document.getElementById("enrollModalBody");

  let activeCourse = null;

  function openDetail(courseName) {
    const c = data.courses.find((item) => item.name === courseName);
    if (!c || !detailModal) return;
    activeCourse = c;
    const teacherObj = data.teachers.find((t) => t.name === c.teacher);

    detailCategoryBadge.textContent = data.categoryLabels[c.category];
    detailModalTitle.textContent = c.name;
    detailModalBody.innerHTML = `
      <div class="detail-kv-grid">
        <div class="kv-item"><span>授课讲师</span><strong>${c.teacher}</strong></div>
        <div class="kv-item"><span>课程时长</span><strong>${c.duration}</strong></div>
        <div class="kv-item"><span>开班排期</span><strong>${c.schedule}</strong></div>
        <div class="kv-item"><span>培训费用</span><strong style="color:#d97706;">¥${c.price.toLocaleString()}</strong></div>
      </div>
      <div class="detail-block">
        <h4>课程概述</h4>
        <p>${c.summary}</p>
      </div>
      <div class="detail-block">
        <h4>适合人群</h4>
        <p>${c.target}</p>
      </div>
      <div class="detail-block">
        <h4>讲师简介</h4>
        <p>${teacherObj ? `${teacherObj.name}（${teacherObj.title}）— ${teacherObj.bio}` : c.teacher}</p>
      </div>
    `;
    detailModal.hidden = false;
  }

  function openEnroll(courseName) {
    const c = data.courses.find((item) => item.name === courseName);
    if (!c || !enrollModal) return;
    enrollModalTitle.textContent = `报名：《${c.name}》`;
    enrollModalBody.innerHTML = `
      <div class="enroll-price-banner">
        <div>
          <div style="font-size:12px;color:#92400e;">应付培训费用（含培训资料与考核指导）</div>
          <div style="font-size:13px;color:#78350f;margin-top:2px;">讲师：${c.teacher} · 时长：${c.duration}</div>
        </div>
        <strong>¥${c.price.toLocaleString()}</strong>
      </div>

      <div class="enroll-qr-box">
        <div class="qr-svg-wrap" aria-label="扫码支付二维码">
          <svg width="88" height="88" viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="88" height="88" fill="#FFFFFF"/>
            <rect x="6" y="6" width="24" height="24" rx="3" stroke="#0F2942" stroke-width="4"/>
            <rect x="13" y="13" width="10" height="10" fill="#0F2942"/>
            <rect x="58" y="6" width="24" height="24" rx="3" stroke="#0F2942" stroke-width="4"/>
            <rect x="65" y="13" width="10" height="10" fill="#0F2942"/>
            <rect x="6" y="58" width="24" height="24" rx="3" stroke="#0F2942" stroke-width="4"/>
            <rect x="13" y="65" width="10" height="10" fill="#0F2942"/>
            <path d="M38 10h6v6h-6zm8 8h6v6h-6zm-8 8h6v6h-6zm16 10h6v6h-6zm-16 4h8v8h-8zm12 12h8v8h-8zm14-8h10v6H64zm0 14h6v6h-6zm10 8h6v10h-6zm-26 4h10v6H48zm-10 8h8v6h-8z" fill="#0F2942"/>
          </svg>
        </div>
        <div>
          <h4 style="margin:0 0 6px;font-size:15px;">对公扫码 / 线下缴费指引</h4>
          <p style="margin:0;font-size:13px;color:#475569;line-height:1.6;">
            请使用微信或支付宝扫描左侧学校收款码，或通过下方对公银行账户转账。付款后请点击下方按钮填写报名登记表。
          </p>
        </div>
      </div>

      <div>
        <h4 style="margin:0 0 8px;font-size:14px;">对公银行转账信息</h4>
        <table class="bank-table">
          <tr><th>单位名称</th><td>枝江三宁职业技术学校</td></tr>
          <tr><th>开户银行</th><td>中国建设银行枝江支行</td></tr>
          <tr><th>银行账号</th><td><code style="font-weight:700;">42201338201050213685</code></td></tr>
          <tr><th>转账备注</th><td>${c.name}报名 - 您的姓名</td></tr>
        </table>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:4px;">
        <span style="font-size:12.5px;color:#64748b;">咨询电话：0717-7229830（工作日 8:00-17:30）</span>
        <a href="tel:0717-7229830" class="btn btn-amber btn-sm">致电教务确认报名</a>
      </div>
    `;
    enrollModal.hidden = false;
  }

  document.addEventListener("click", (e) => {
    const detailBtn = e.target.closest("[data-detail]");
    if (detailBtn) {
      openDetail(detailBtn.dataset.detail);
      return;
    }
    const enrollBtn = e.target.closest("[data-enroll]");
    if (enrollBtn) {
      openEnroll(enrollBtn.dataset.enroll);
      return;
    }
    const jumpBtn = e.target.closest("[data-jump-course]");
    if (jumpBtn) {
      const targetCourse = jumpBtn.dataset.jumpCourse;
      document.getElementById("courses")?.scrollIntoView({ behavior: "smooth" });
      openDetail(targetCourse);
      return;
    }
    const closeTarget = e.target.closest("[data-close]");
    if (closeTarget) {
      const m = document.getElementById(closeTarget.dataset.close);
      if (m) m.hidden = true;
      return;
    }
    if (e.target.classList.contains("modal-backdrop")) {
      e.target.hidden = true;
    }
  });

  if (detailEnrollBtn) {
    detailEnrollBtn.addEventListener("click", () => {
      if (detailModal) detailModal.hidden = true;
      if (activeCourse) openEnroll(activeCourse.name);
    });
  }
})();
