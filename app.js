(function () {
  "use strict";

  const STORAGE_KEY = "mlp_endterm_topicwise_v1";
  const THEME_KEY = "mlp-portal-theme";

  const sections = Array.isArray(window.END_TERM_SECTIONS) ? window.END_TERM_SECTIONS : [];
  const allQuestions = Array.isArray(window.END_TERM_QUESTIONS) ? window.END_TERM_QUESTIONS : [];

  // Lookups
  const sectionById = new Map();
  const subtopicById = new Map();
  const subtopicOrder = [];
  const questionsBySubtopic = new Map();
  const questionsBySection = new Map();
  const questionById = new Map();

  for (const sec of sections) {
    sectionById.set(sec.id, sec);
    questionsBySection.set(sec.id, []);
    for (const st of sec.subtopics) {
      subtopicById.set(st.id, { ...st, section: sec });
      subtopicOrder.push(st.id);
      questionsBySubtopic.set(st.id, []);
    }
  }

  for (const q of allQuestions) {
    questionById.set(q.id, q);
    if (questionsBySubtopic.has(q.subtopicId)) {
      questionsBySubtopic.get(q.subtopicId).push(q);
    }
    if (questionsBySection.has(q.topicId)) {
      questionsBySection.get(q.topicId).push(q);
    }
  }

  // ---------------- Persistence (localStorage) ----------------
  function loadProgress() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_err) {
      return {};
    }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_err) {
      // Storage unavailable (private browsing / quota) — continue in memory
    }
  }

  let progress = loadProgress();
  // UI transient state per question (survives re-renders while navigating)
  const draftAnswers = new Map(); // qId -> string[] (MCQ/MSQ) | string (NAT)
  const expandedExplain = new Set(); // qIds with Explain panel open
  const openSidebarTopics = new Set(sections.slice(0, 1).map((s) => s.id));
  const openDashboardTopics = new Set(sections.slice(0, 2).map((s) => s.id));
  const openTheorySubtopics = new Set(); // subtopicIds where Quick Theory is expanded
  const editingAfterSubmit = new Set(); // qIds where student changed answer/clicked Retry and hasn't resubmitted yet

  // ---------------- Theme ----------------
  function getTheme() {
    try {
      return window.localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
    } catch (_err) {
      return "light";
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = document.getElementById("themeToggleBtn");
    if (btn) btn.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch (_err) {
      // ignore
    }
  }

  // ---------------- Safe HTML & Rich Text Rendering ----------------
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Renders prose safely with inline code (`...`), bold (**...**), italic (*...*),
   * display/inline math ($$...$$, $...$), and line breaks / bullet lists.
   */
  function renderRichText(input) {
    if (!input) return "";
    const text = String(input);
    const tokens = [];
    const stash = (html) => {
      const idx = tokens.push(html) - 1;
      return `\u0000TOK${idx}\u0000`;
    };

    // 1. Protect inline code `...`
    let work = text.replace(/`([^`]+)`/g, (_m, code) => stash(`<code>${escapeHtml(code)}</code>`));

    // 2. Protect display math $$...$$
    work = work.replace(/\$\$([\s\S]+?)\$\$/g, (_m, math) => stash(`$$${escapeHtml(math)}$$`));

    // 3. Protect inline math $...$ (avoid matching prices like $5)
    work = work.replace(/\$([^\$\n]+?)\$/g, (_m, math) => stash(`$${escapeHtml(math)}$`));

    // 4. Escape remaining HTML safely
    work = escapeHtml(work);

    // 5. Bold and italic
    work = work.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
    work = work.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");

    // 6. Convert lines with bullet markers (- ...) into crisp <ul>
    const lines = work.split("\n");
    const out = [];
    let inList = false;

    for (const line of lines) {
      const bulletMatch = line.match(/^\s*-\s+(.*)$/);
      if (bulletMatch) {
        if (!inList) {
          out.push('<ul class="rich-list">');
          inList = true;
        }
        out.push(`<li>${bulletMatch[1]}</li>`);
      } else {
        if (inList) {
          out.push("</ul>");
          inList = false;
        }
        if (line.trim() === "") {
          out.push('<div style="height:0.45rem;"></div>');
        } else {
          out.push(`<div>${line}</div>`);
        }
      }
    }
    if (inList) out.push("</ul>");

    let html = out.join("");
    html = html.replace(/\u0000TOK(\d+)\u0000/g, (_m, idx) => tokens[Number(idx)]);
    return html;
  }

  function renderInline(input) {
    if (!input) return "";
    const text = String(input);
    const tokens = [];
    const stash = (html) => {
      const idx = tokens.push(html) - 1;
      return `\u0000TOK${idx}\u0000`;
    };
    let work = text.replace(/`([^`]+)`/g, (_m, code) => stash(`<code>${escapeHtml(code)}</code>`));
    work = work.replace(/\$\$([\s\S]+?)\$\$/g, (_m, math) => stash(`$$${escapeHtml(math)}$$`));
    work = work.replace(/\$([^\$\n]+?)\$/g, (_m, math) => stash(`$${escapeHtml(math)}$`));
    work = escapeHtml(work);
    work = work.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
    work = work.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
    return work.replace(/\u0000TOK(\d+)\u0000/g, (_m, idx) => tokens[Number(idx)]);
  }

  function typesetMath(el) {
    if (window.MathJax && typeof window.MathJax.typesetPromise === "function") {
      window.MathJax.typesetPromise([el]).catch(() => {
        // Ignore transient MathJax errors
      });
    }
  }

  // ---------------- Stats Helpers ----------------
  function computeStats(questionsList) {
    const total = questionsList.length;
    let attempted = 0;
    let correct = 0;
    let incorrect = 0;
    for (const q of questionsList) {
      const st = progress[q.id];
      if (st && st.attempted) {
        attempted += 1;
        if (st.correct) correct += 1;
        else incorrect += 1;
      }
    }
    const pct = total > 0 ? Math.round((attempted / total) * 100) : 0;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    return { total, attempted, correct, incorrect, remaining: total - attempted, pct, accuracy };
  }

  function getFilteredQuestions(filterKey) {
    if (filterKey === "unattempted") return allQuestions.filter((q) => !progress[q.id]?.attempted);
    if (filterKey === "incorrect") return allQuestions.filter((q) => progress[q.id]?.attempted && !progress[q.id]?.correct);
    if (filterKey === "correct") return allQuestions.filter((q) => progress[q.id]?.correct);
    if (filterKey === "flagged") return allQuestions.filter((q) => q.needsVerification);
    if (filterKey === "MCQ" || filterKey === "MSQ" || filterKey === "NAT") {
      return allQuestions.filter((q) => q.type === filterKey);
    }
    return allQuestions;
  }

  function filterLabel(filterKey) {
    const map = {
      unattempted: "Unattempted Questions",
      incorrect: "Needs Review — Incorrect Answers",
      correct: "Correctly Answered Questions",
      flagged: "Flagged for Manual Answer Verification",
      MCQ: "All MCQ Questions",
      MSQ: "All MSQ Questions",
      NAT: "All NAT Questions"
    };
    return map[filterKey] || "Filtered Questions";
  }

  function formatBreakdown(questionsList) {
    const counts = { MCQ: 0, MSQ: 0, NAT: 0 };
    for (const q of questionsList) {
      counts[q.type] = (counts[q.type] || 0) + 1;
    }
    return Object.entries(counts)
      .filter(([, n]) => n > 0)
      .map(([type, n]) => `<span class="chip type-${type.toLowerCase()}">${n} ${type}</span>`)
      .join("");
  }

  // ---------------- Answer Evaluation ----------------
  function evaluateAnswer(q, draft) {
    if (q.type === "MCQ" || q.type === "MSQ") {
      const selected = Array.isArray(draft) ? [...new Set(draft)].sort() : [];
      const expected = [...q.correctAnswers].sort();
      const isCorrect =
        selected.length === expected.length &&
        selected.every((k, i) => k === expected[i]);
      return { isCorrect, selected, expected };
    }
    if (q.type === "NAT") {
      const raw = String(draft ?? "").trim();
      const num = Number(raw);
      if (raw === "" || Number.isNaN(num) || !Number.isFinite(num)) {
        return { isCorrect: false, numericValue: null, invalid: true };
      }
      const tol = typeof q.tolerance === "number" ? q.tolerance : 0.01;
      const isCorrect = Math.abs(num - q.correctValue) <= tol + 1e-9;
      return { isCorrect, numericValue: num, invalid: false };
    }
    return { isCorrect: false };
  }

  function getCurrentDraft(q) {
    if (draftAnswers.has(q.id)) return draftAnswers.get(q.id);
    const st = progress[q.id];
    if (st && st.attempted) {
      if (q.type === "NAT") return st.lastSubmittedAnswer ?? "";
      return Array.isArray(st.lastSubmittedAnswer) ? [...st.lastSubmittedAnswer] : [];
    }
    return q.type === "NAT" ? "" : [];
  }

  function isShowingResult(q) {
    return Boolean(progress[q.id]?.attempted) && !editingAfterSubmit.has(q.id);
  }

  // ---------------- Routing ----------------
  function parseRoute() {
    const raw = (window.location.hash || "#/").replace(/^#\/?/, "");
    const parts = raw.split("/").filter(Boolean);
    if (parts.length === 0) return { view: "dashboard" };
    if (parts[0] === "topic" && parts[1] && subtopicById.has(parts[1])) {
      return { view: "subtopic", subtopicId: parts[1], questionId: parts[2] || null };
    }
    if (parts[0] === "filter" && parts[1]) {
      return { view: "filter", filterKey: parts[1], questionId: parts[2] || null };
    }
    return { view: "dashboard" };
  }

  function navigate(hashPath) {
    if (window.location.hash === hashPath) {
      renderApp();
    } else {
      window.location.hash = hashPath;
    }
  }

  function closeMobileSidebar() {
    document.body.classList.remove("sidebar-open");
    const btn = document.getElementById("menuToggleBtn");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  // ---------------- Sidebar & Header Updates ----------------
  function renderChrome(route) {
    const overall = computeStats(allQuestions);
    const incorrectCount = getFilteredQuestions("incorrect").length;
    const flaggedCount = getFilteredQuestions("flagged").length;

    const topText = document.getElementById("topProgressText");
    const topPct = document.getElementById("topProgressPct");
    if (topText) topText.textContent = `${overall.attempted} / ${overall.total} Attempted`;
    if (topPct) topPct.textContent = `${overall.pct}%`;

    const sPct = document.getElementById("sidebarPct");
    const sFill = document.getElementById("sidebarProgressFill");
    const sCorr = document.getElementById("sidebarCorrect");
    const sInc = document.getElementById("sidebarIncorrect");
    const sRem = document.getElementById("sidebarRemaining");
    if (sPct) sPct.textContent = `${overall.pct}%`;
    if (sFill) sFill.style.width = `${overall.pct}%`;
    if (sCorr) sCorr.textContent = `${overall.correct} correct`;
    if (sInc) sInc.textContent = `${overall.incorrect} incorrect`;
    if (sRem) sRem.textContent = `${overall.remaining} left`;

    const incChip = document.getElementById("navIncorrectCount");
    const flgChip = document.getElementById("navFlaggedCount");
    if (incChip) incChip.textContent = String(incorrectCount);
    if (flgChip) flgChip.textContent = String(flaggedCount);

    document.getElementById("navDashboard")?.classList.toggle("active", route.view === "dashboard");
    document.getElementById("navIncorrect")?.classList.toggle("active", route.view === "filter" && route.filterKey === "incorrect");
    document.getElementById("navFlagged")?.classList.toggle("active", route.view === "filter" && route.filterKey === "flagged");

    // Auto-expand active topic in sidebar
    if (route.view === "subtopic") {
      const st = subtopicById.get(route.subtopicId);
      if (st) openSidebarTopics.add(st.section.id);
    }

    const nav = document.getElementById("sidebarNav");
    if (!nav) return;

    nav.innerHTML = sections
      .map((sec) => {
        const secStats = computeStats(questionsBySection.get(sec.id) || []);
        const isOpen = openSidebarTopics.has(sec.id);
        const subLinks = sec.subtopics
          .map((st) => {
            const stQs = questionsBySubtopic.get(st.id) || [];
            const stStats = computeStats(stQs);
            const active = route.view === "subtopic" && route.subtopicId === st.id;
            const dotCls =
              stStats.attempted === 0
                ? ""
                : stStats.attempted === stStats.total
                ? "done"
                : "partial";
            return `
              <a href="#/topic/${st.id}" class="nav-subtopic-link${active ? " active" : ""}" data-st="${st.id}">
                <span class="st-label">
                  <span class="st-dot ${dotCls}" aria-hidden="true"></span>
                  <span>${escapeHtml(st.title)}</span>
                </span>
                <span class="st-count">${stStats.attempted}/${stStats.total}</span>
              </a>
            `;
          })
          .join("");

        return `
          <div class="nav-topic${isOpen ? " open" : ""}" data-topic-id="${sec.id}">
            <button type="button" class="nav-topic-btn" aria-expanded="${isOpen ? "true" : "false"}">
              <span class="nav-topic-left">
                <span class="topic-num">${sec.number}.</span>
                <span class="nav-topic-title">${escapeHtml(sec.title)}</span>
              </span>
              <span class="nav-topic-meta">
                <span>${secStats.attempted}/${secStats.total}</span>
                <span class="chevron" aria-hidden="true">&#9654;</span>
              </span>
            </button>
            <div class="nav-subtopics">${subLinks}</div>
          </div>
        `;
      })
      .join("");

    nav.querySelectorAll(".nav-topic-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const wrap = btn.closest(".nav-topic");
        const tid = wrap?.dataset.topicId;
        if (!tid) return;
        if (openSidebarTopics.has(tid)) {
          openSidebarTopics.delete(tid);
          wrap.classList.remove("open");
          btn.setAttribute("aria-expanded", "false");
        } else {
          openSidebarTopics.add(tid);
          wrap.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });

    nav.querySelectorAll(".nav-subtopic-link").forEach((link) => {
      link.addEventListener("click", () => closeMobileSidebar());
    });
  }

  // ---------------- Dashboard View ----------------
  function renderDashboard(stage) {
    const overall = computeStats(allQuestions);
    const unattCount = overall.remaining;
    const mcqCount = getFilteredQuestions("MCQ").length;
    const msqCount = getFilteredQuestions("MSQ").length;
    const natCount = getFilteredQuestions("NAT").length;
    const flaggedCount = getFilteredQuestions("flagged").length;

    const topicCardsHtml = sections
      .map((sec) => {
        const secQs = questionsBySection.get(sec.id) || [];
        const secStats = computeStats(secQs);
        const expanded = openDashboardTopics.has(sec.id);

        const rowsHtml = sec.subtopics
          .map((st) => {
            const stQs = questionsBySubtopic.get(st.id) || [];
            const stStats = computeStats(stQs);
            const hasFlag = stQs.some((q) => q.needsVerification);
            return `
              <a href="#/topic/${st.id}" class="subtopic-row">
                <div class="subtopic-info">
                  <div class="subtopic-name">${escapeHtml(st.title)}</div>
                  <div class="subtopic-badges">
                    ${formatBreakdown(stQs)}
                    ${hasFlag ? '<span class="chip flagged">Key Check</span>' : ""}
                  </div>
                </div>
                <div class="subtopic-progress">
                  <div class="subtopic-progress-text">
                    <div><strong>${stStats.attempted}/${stStats.total}</strong> attempted</div>
                    <div style="font-size:0.72rem;color:var(--text-muted);">${stStats.correct} ok &middot; ${stStats.incorrect} wrong</div>
                  </div>
                  <div style="width:70px;">
                    <div class="progress-track slim">
                      <div class="progress-fill" style="width:${stStats.pct}%;"></div>
                    </div>
                  </div>
                  <span class="btn btn-sm">Practice &rarr;</span>
                </div>
              </a>
            `;
          })
          .join("");

        return `
          <section class="topic-card${expanded ? " expanded" : ""}" data-card-topic="${sec.id}">
            <button type="button" class="topic-card-header" aria-expanded="${expanded ? "true" : "false"}">
              <div class="topic-card-title-wrap">
                <div class="topic-card-eyebrow">Section ${sec.number} &middot; ${sec.subtopics.length} subtopic${sec.subtopics.length === 1 ? "" : "s"}</div>
                <h2 class="topic-card-title">${escapeHtml(sec.title)}</h2>
                <p class="topic-card-desc">${escapeHtml(sec.description)}</p>
              </div>
              <div class="topic-card-stats">
                <span class="pct-text">${secStats.pct}% complete</span>
                <div class="progress-track slim" style="width:100%;">
                  <div class="progress-fill" style="width:${secStats.pct}%;"></div>
                </div>
                <span class="counts-line">${secStats.attempted}/${secStats.total} attempted &middot; ${secStats.correct} &#10003; &middot; ${secStats.incorrect} &#10005;</span>
              </div>
              <span class="topic-card-chevron" aria-hidden="true">&#9654;</span>
            </button>
            <div class="topic-card-body">${rowsHtml}</div>
          </section>
        `;
      })
      .join("");

    stage.innerHTML = `
      <div class="page-header">
        <h1>END TERM &ndash; Topicwise Preparation</h1>
        <p>Complete past End Term question bank mapped across 7 topics and 20 subtopics. Select an answer, submit to check correctness, and click <strong>Explain</strong> for full option-by-option reasoning.</p>
      </div>

      <section class="stats-grid" aria-label="Overall progress summary">
        <div class="stat-card">
          <div class="stat-label">Total Questions</div>
          <div class="stat-value">${overall.total}</div>
          <div class="stat-sub">${mcqCount} MCQ &middot; ${msqCount} MSQ &middot; ${natCount} NAT</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Attempted</div>
          <div class="stat-value accent">${overall.attempted}</div>
          <div class="stat-sub">${overall.remaining} remaining</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Correct / Incorrect</div>
          <div class="stat-value"><span style="color:var(--emerald);">${overall.correct}</span> <span style="color:var(--text-muted);font-weight:400;">/</span> <span style="color:var(--rose);">${overall.incorrect}</span></div>
          <div class="stat-sub">${overall.attempted > 0 ? `${overall.accuracy}% accuracy on attempted` : "No attempts yet"}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Completion</div>
          <div class="stat-value emerald">${overall.pct}%</div>
          <div class="stat-sub">Saved in localStorage</div>
        </div>
      </section>

      <div class="overall-bar-card">
        <div class="overall-bar-head">
          <span>Overall Topicwise Completion</span>
          <strong>${overall.attempted} of ${overall.total} questions (${overall.pct}%)</strong>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${overall.pct}%;"></div>
        </div>
      </div>

      <div class="quick-filters" aria-label="Quick practice filters">
        <a href="#/filter/unattempted" class="filter-link">Unattempted (${unattCount})</a>
        <a href="#/filter/incorrect" class="filter-link">Incorrect — Retry (${overall.incorrect})</a>
        <a href="#/filter/MCQ" class="filter-link">MCQs (${mcqCount})</a>
        <a href="#/filter/MSQ" class="filter-link">MSQs (${msqCount})</a>
        <a href="#/filter/NAT" class="filter-link">NATs (${natCount})</a>
        <a href="#/filter/flagged" class="filter-link">Key Check Flagged (${flaggedCount})</a>
      </div>

      <div class="topic-cards">${topicCardsHtml}</div>
    `;

    stage.querySelectorAll(".topic-card-header").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".topic-card");
        const tid = card?.dataset.cardTopic;
        if (!tid) return;
        if (openDashboardTopics.has(tid)) {
          openDashboardTopics.delete(tid);
          card.classList.remove("expanded");
          btn.setAttribute("aria-expanded", "false");
        } else {
          openDashboardTopics.add(tid);
          card.classList.add("expanded");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  // ---------------- Explanation Panel ----------------
  function renderExplanationPanel(q) {
    const exp = q.explanation;
    let partBHtml = "";

    if (q.type === "MCQ" || q.type === "MSQ") {
      const distractors = exp.distractors || {};
      const wrongOpts = q.options.filter((o) => !q.correctAnswers.includes(o.key));
      if (wrongOpts.length === 0) {
        partBHtml = `<div>All listed options are correct for this question.</div>`;
      } else {
        partBHtml = `<div class="distractor-list">${wrongOpts
          .map(
            (o) => `
            <div class="distractor-item">
              <span class="distractor-key">(${escapeHtml(o.key)})</span>
              <div>${renderRichText(distractors[o.key] || "No distractor note available.")}</div>
            </div>
          `
          )
          .join("")}</div>`;
      }
    } else {
      const traps = Array.isArray(exp.commonTraps) ? exp.commonTraps : [];
      partBHtml = traps.length
        ? `<ul class="trap-list">${traps.map((t) => `<li>${renderInline(t)}</li>`).join("")}</ul>`
        : `<div>Double-check formula order, indexing, and rounding conventions.</div>`;
    }

    const partBTitle =
      q.type === "NAT"
        ? "B. Common Mistakes & Calculation Traps"
        : "B. Why Every Incorrect Option Is Incorrect";

    return `
      <section class="explain-panel" aria-label="Detailed explanation">
        <div class="explain-header">
          <span>Detailed Explanation &mdash; ${escapeHtml(q.source)}</span>
          <button type="button" class="btn btn-sm btn-ghost" id="closeExplainBtn">Hide</button>
        </div>
        <div class="explain-sections">
          <div class="exp-block part-a">
            <div class="exp-heading">A. Why the Correct Answer Is Correct</div>
            <div>${renderRichText(exp.whyCorrect)}</div>
          </div>
          <div class="exp-block part-b">
            <div class="exp-heading">${partBTitle}</div>
            ${partBHtml}
          </div>
          <div class="exp-block part-c">
            <div class="exp-heading">C. Underlying Concept</div>
            <div>${renderRichText(exp.underlyingConcept)}</div>
          </div>
          <div class="exp-block part-d">
            <div class="exp-heading">D. Exam Takeaway</div>
            <div>${renderRichText(exp.examTakeaway)}</div>
          </div>
        </div>
      </section>
    `;
  }

  // ---------------- Question Practice View (Subtopic or Filter) ----------------
  function renderPracticeView(stage, config) {
    const { mode, title, breadcrumbsHtml, questionsList, activeQuestionId, theoryNotes, subtopicId, filterKey } = config;
    const stats = computeStats(questionsList);

    if (questionsList.length === 0) {
      stage.innerHTML = `
        ${breadcrumbsHtml}
        <div class="state-panel" style="margin-top:1rem;">
          <h2>No questions in this view right now</h2>
          <p style="color:var(--text-secondary);">Try another filter or return to the topicwise dashboard.</p>
          <a href="#/" class="btn btn-primary" style="margin-top:0.5rem;">Back to Dashboard</a>
        </div>
      `;
      return;
    }

    let currentIdx = questionsList.findIndex((q) => q.id === activeQuestionId);
    if (currentIdx === -1) currentIdx = 0;
    const q = questionsList[currentIdx];

    const routeBase = mode === "subtopic" ? `#/topic/${subtopicId}` : `#/filter/${filterKey}`;
    const qSt = progress[q.id];
    const attemptedEver = Boolean(qSt && qSt.attempted);
    const showingResult = isShowingResult(q);
    const draft = getCurrentDraft(q);
    const isExplainOpen = attemptedEver && expandedExplain.has(q.id);

    // Quick Theory Revision collapsible (subtopic mode only)
    let theoryHtml = "";
    if (mode === "subtopic" && Array.isArray(theoryNotes) && theoryNotes.length > 0) {
      const theoryOpen = openTheorySubtopics.has(subtopicId);
      theoryHtml = `
        <section class="theory-card${theoryOpen ? " open" : ""}" id="theoryCard">
          <button type="button" class="theory-toggle" id="theoryToggleBtn" aria-expanded="${theoryOpen ? "true" : "false"}">
            <span>Quick Theory Revision &mdash; ${escapeHtml(title)}</span>
            <span style="font-size:0.76rem;color:var(--accent);">${theoryOpen ? "Hide &#9650;" : "Show &#9660;"}</span>
          </button>
          <div class="theory-body">
            <ul class="theory-list">
              ${theoryNotes
                .map((item) => `<li><strong>${escapeHtml(item.label)}:</strong> ${renderInline(item.text)}</li>`)
                .join("")}
            </ul>
          </div>
        </section>
      `;
    }

    // Question navigation pills
    const pillsHtml = questionsList
      .map((item, idx) => {
        const st = progress[item.id];
        const cls = ["q-pill"];
        if (idx === currentIdx) cls.push("active");
        let icon = "";
        if (st?.attempted) {
          cls.push(st.correct ? "correct" : "incorrect");
          icon = st.correct ? "&#10003; " : "&#10005; ";
        }
        const flagDot = item.needsVerification ? `<span class="q-flag-dot" title="Flagged for manual verification"></span>` : "";
        return `<button type="button" class="${cls.join(" ")}" data-qidx="${idx}" title="${escapeHtml(item.source)} (${item.type})">${icon}Q${idx + 1}${flagDot}</button>`;
      })
      .join("");

    // Code block
    const codeHtml = q.code
      ? `<pre class="code-block"><code>${escapeHtml(q.code)}</code></pre>`
      : "";

    // Answer options / NAT input
    let answerAreaHtml = "";
    let canSubmit = false;

    if (q.type === "MCQ" || q.type === "MSQ") {
      const selectedArr = Array.isArray(draft) ? draft : [];
      canSubmit = selectedArr.length > 0;
      const isMulti = q.type === "MSQ";
      const hintLine = isMulti
        ? `<div class="format-hint">MSQ &mdash; Select <strong>all</strong> correct options, then click Submit Answer.</div>`
        : `<div class="format-hint">MCQ &mdash; Select one option, then click Submit Answer.</div>`;

      const optsHtml = q.options
        .map((opt) => {
          const isSelected = selectedArr.includes(opt.key);
          const isActualCorrect = q.correctAnswers.includes(opt.key);
          const cls = ["option-btn"];
          let tagHtml = "";
          let checkGlyph = "";

          if (showingResult) {
            if (isSelected && isActualCorrect) {
              cls.push("is-correct");
              checkGlyph = "&#10003;";
              tagHtml = `<span class="opt-status-tag">Correct</span>`;
            } else if (isSelected && !isActualCorrect) {
              cls.push("is-incorrect");
              checkGlyph = "&#10005;";
              tagHtml = `<span class="opt-status-tag">Incorrect</span>`;
            } else if (!isSelected && isActualCorrect) {
              cls.push("is-missed");
              checkGlyph = "&#10003;";
              tagHtml = `<span class="opt-status-tag">Correct Answer</span>`;
            }
          } else if (isSelected) {
            cls.push("selected");
            checkGlyph = "&#10003;";
          }

          return `
            <button type="button" class="${cls.join(" ")}" data-optkey="${escapeHtml(opt.key)}" aria-pressed="${isSelected ? "true" : "false"}">
              <span class="opt-control ${isMulti ? "checkbox" : "radio"}" aria-hidden="true">${checkGlyph}</span>
              <span class="opt-key">(${escapeHtml(opt.key)})</span>
              <span class="opt-text">${renderInline(opt.text)}</span>
              ${tagHtml}
            </button>
          `;
        })
        .join("");

      answerAreaHtml = `${hintLine}<div class="options-list" role="${isMulti ? "group" : "radiogroup"}" aria-label="Answer options">${optsHtml}</div>`;
    } else {
      const val = typeof draft === "string" ? draft : String(draft ?? "");
      canSubmit = val.trim() !== "";
      const inputCls = ["nat-input"];
      if (showingResult) inputCls.push(qSt.correct ? "correct" : "incorrect");
      answerAreaHtml = `
        <div class="format-hint">NAT &mdash; Enter your numeric answer, then click Submit Answer (or press Enter).</div>
        <div class="nat-wrap">
          <div class="nat-input-row">
            <input type="text" inputmode="decimal" class="${inputCls.join(" ")}" id="natInput" value="${escapeHtml(val)}" placeholder="Enter numeric answer" aria-label="Numeric answer" />
            ${showingResult ? `<span class="chip ${qSt.correct ? "correct" : "incorrect"}">${qSt.correct ? "Matched" : `Answer: ${escapeHtml(q.answerDisplay)}`}</span>` : ""}
          </div>
          ${q.unitHint ? `<div class="nat-hint">${escapeHtml(q.unitHint)}</div>` : ""}
        </div>
      `;
    }

    // Feedback banner after submission
    let feedbackHtml = "";
    if (showingResult) {
      let detail = "";
      if (q.type === "MSQ") {
        const sel = Array.isArray(qSt.lastSubmittedAnswer) ? qSt.lastSubmittedAnswer : [];
        const exp = q.correctAnswers;
        if (qSt.correct) {
          detail = `You selected all correct options: <strong>${exp.map((k) => `(${escapeHtml(k)})`).join(", ")}</strong>.`;
        } else {
          const missed = exp.filter((k) => !sel.includes(k));
          const wrong = sel.filter((k) => !exp.includes(k));
          const parts = [];
          if (wrong.length) parts.push(`incorrect pick${wrong.length > 1 ? "s" : ""}: <strong>${wrong.map((k) => `(${escapeHtml(k)})`).join(", ")}</strong>`);
          if (missed.length) parts.push(`missed: <strong>${missed.map((k) => `(${escapeHtml(k)})`).join(", ")}</strong>`);
          detail = `Expected <strong>${exp.map((k) => `(${escapeHtml(k)})`).join(", ")}</strong> (${parts.join("; ")}).`;
        }
      } else if (q.type === "MCQ") {
        const expKey = q.correctAnswers[0];
        detail = qSt.correct
          ? `Option <strong>(${escapeHtml(expKey)})</strong> is correct.`
          : `Correct answer is option <strong>(${escapeHtml(expKey)})</strong>. Click <strong>Explain</strong> below to see why every option is right or wrong.`;
      } else {
        detail = qSt.correct
          ? `Exact/within tolerance! Official answer: <strong>${escapeHtml(q.answerDisplay)}</strong>.`
          : `Your input (<code>${escapeHtml(qSt.lastSubmittedAnswer)}</code>) did not match. Official answer: <strong>${escapeHtml(q.answerDisplay)}</strong>.`;
      }

      const verifyHtml = q.needsVerification
        ? `<div class="verification-notice"><strong>Manual Verification Flag:</strong> ${renderInline(q.verificationNote)}</div>`
        : "";

      feedbackHtml = `
        <div class="feedback-banner ${qSt.correct ? "correct" : "incorrect"}" role="status" aria-live="polite">
          <div class="feedback-title">${qSt.correct ? "Correct Answer!" : "Incorrect Answer"}</div>
          <div>${detail}</div>
        </div>
        ${verifyHtml}
      `;
    }

    // Status chip on card header
    let statusChip = `<span class="chip">Unattempted</span>`;
    if (qSt?.attempted) {
      statusChip = qSt.correct
        ? `<span class="chip correct">&#10003; Correct</span>`
        : `<span class="chip incorrect">&#10005; Incorrect</span>`;
    }

    // Prev / Next target resolution
    const hasPrevInList = currentIdx > 0;
    const hasNextInList = currentIdx < questionsList.length - 1;
    let nextSubtopicId = null;
    if (mode === "subtopic" && !hasNextInList) {
      const stPos = subtopicOrder.indexOf(subtopicId);
      if (stPos >= 0 && stPos < subtopicOrder.length - 1) {
        nextSubtopicId = subtopicOrder[stPos + 1];
      }
    }
    let prevSubtopicId = null;
    if (mode === "subtopic" && !hasPrevInList) {
      const stPos = subtopicOrder.indexOf(subtopicId);
      if (stPos > 0) {
        prevSubtopicId = subtopicOrder[stPos - 1];
      }
    }

    const filterContextChip =
      mode === "filter"
        ? `<span class="chip">${escapeHtml(sectionById.get(q.topicId)?.title ?? q.topicId)} &rsaquo; ${escapeHtml(subtopicById.get(q.subtopicId)?.title ?? q.subtopicId)}</span>`
        : "";

    stage.innerHTML = `
      ${breadcrumbsHtml}

      <div class="subtopic-header">
        <div>
          <h1>${escapeHtml(title)}</h1>
          <div class="subtopic-stats-bar">
            <span><strong>${stats.attempted}/${stats.total}</strong> attempted (${stats.pct}%)</span>
            <span>&middot;</span>
            <span style="color:var(--emerald);font-weight:600;">${stats.correct} correct</span>
            <span>&middot;</span>
            <span style="color:var(--rose);font-weight:600;">${stats.incorrect} incorrect</span>
          </div>
        </div>
        <div style="min-width:140px;padding-top:0.35rem;">
          <div class="progress-track slim">
            <div class="progress-fill" style="width:${stats.pct}%;"></div>
          </div>
        </div>
      </div>

      ${theoryHtml}

      <div class="q-strip" aria-label="Questions in this section">${pillsHtml}</div>

      <article class="question-card" id="questionCard">
        <div class="question-meta">
          <div class="meta-left">
            <span class="q-index-label">Q${currentIdx + 1} of ${questionsList.length}</span>
            <span class="chip type-${q.type.toLowerCase()}">${escapeHtml(q.type)}</span>
            <span class="chip">${escapeHtml(q.source)}</span>
            <span class="chip">${q.marks} mark${q.marks === 1 ? "" : "s"}</span>
            ${q.needsVerification ? `<span class="chip flagged" title="This question has a key/documentation check note shown after submission">Key Check</span>` : ""}
            ${filterContextChip}
          </div>
          <div class="meta-right">
            ${statusChip}
          </div>
        </div>

        <h2 class="question-prompt">${renderInline(q.prompt)}</h2>
        ${codeHtml}
        ${answerAreaHtml}

        <div class="action-bar">
          <button type="button" class="btn btn-primary" id="submitBtn" ${!canSubmit || showingResult ? "disabled" : ""}>Submit Answer</button>
          ${showingResult ? `<button type="button" class="btn" id="retryBtn">Change / Retry</button>` : ""}
          ${attemptedEver ? `<button type="button" class="btn btn-teal" id="explainBtn" aria-expanded="${isExplainOpen ? "true" : "false"}">${isExplainOpen ? "Hide Explanation" : "Explain"}</button>` : ""}
        </div>

        ${feedbackHtml}
        ${isExplainOpen ? renderExplanationPanel(q) : ""}

        <div class="question-nav-footer">
          <button type="button" class="btn btn-sm" id="prevQBtn" ${!hasPrevInList && !prevSubtopicId ? "disabled" : ""}>
            ${hasPrevInList ? "&larr; Previous Question" : prevSubtopicId ? "&larr; Previous Subtopic" : "&larr; Previous"}
          </button>
          <span style="font-size:0.78rem;color:var(--text-muted);">${attemptedEver ? `Attempts: ${qSt.attempts || 1}` : "Not attempted yet"}</span>
          <button type="button" class="btn btn-sm" id="nextQBtn" ${!hasNextInList && !nextSubtopicId ? "disabled" : ""}>
            ${hasNextInList ? "Next Question &rarr;" : nextSubtopicId ? "Next Subtopic &rarr;" : "Next &rarr;"}
          </button>
        </div>
      </article>
    `;

    // ---- Wire event handlers ----
    // Theory toggle
    stage.querySelector("#theoryToggleBtn")?.addEventListener("click", () => {
      if (openTheorySubtopics.has(subtopicId)) openTheorySubtopics.delete(subtopicId);
      else openTheorySubtopics.add(subtopicId);
      renderPracticeView(stage, config);
    });

    // Question pills
    stage.querySelectorAll(".q-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.qidx);
        const targetQ = questionsList[idx];
        if (targetQ) navigate(`${routeBase}/${targetQ.id}`);
      });
    });

    // Option selection (NEVER reveals correct answer!)
    stage.querySelectorAll(".option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.optkey;
        if (!key) return;
        const current = Array.isArray(getCurrentDraft(q)) ? [...getCurrentDraft(q)] : [];
        let next;
        if (q.type === "MCQ") {
          next = [key];
        } else {
          if (current.includes(key)) next = current.filter((k) => k !== key);
          else next = [...current, key];
        }
        draftAnswers.set(q.id, next);
        if (progress[q.id]?.attempted) {
          editingAfterSubmit.add(q.id);
        }
        renderPracticeView(stage, config);
      });
    });

    // NAT input
    const natInput = stage.querySelector("#natInput");
    if (natInput) {
      natInput.addEventListener("input", () => {
        draftAnswers.set(q.id, natInput.value);
        if (progress[q.id]?.attempted) {
          editingAfterSubmit.add(q.id);
        }
        const submitBtn = stage.querySelector("#submitBtn");
        if (submitBtn) submitBtn.disabled = natInput.value.trim() === "";
      });
      natInput.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" && natInput.value.trim() !== "") {
          submitAnswer();
        }
      });
    }

    function submitAnswer() {
      const val = draftAnswers.has(q.id) ? draftAnswers.get(q.id) : getCurrentDraft(q);
      const res = evaluateAnswer(q, val);
      if (q.type === "NAT" && res.invalid) {
        natInput?.focus();
        return;
      }
      const prev = progress[q.id];
      progress[q.id] = {
        attempted: true,
        correct: res.isCorrect,
        lastSubmittedAnswer: q.type === "NAT" ? String(val).trim() : [...val].sort(),
        attempts: (prev?.attempts || 0) + 1,
        timestamp: new Date().toISOString()
      };
      editingAfterSubmit.delete(q.id);
      saveProgress();
      renderChrome(parseRoute());
      renderPracticeView(stage, config);
    }

    // Submit button
    stage.querySelector("#submitBtn")?.addEventListener("click", submitAnswer);

    // Retry / Change Answer
    stage.querySelector("#retryBtn")?.addEventListener("click", () => {
      editingAfterSubmit.add(q.id);
      draftAnswers.set(q.id, q.type === "NAT" ? "" : []);
      renderPracticeView(stage, config);
    });

    // Explain toggle (persists open state until hidden)
    stage.querySelector("#explainBtn")?.addEventListener("click", () => {
      if (expandedExplain.has(q.id)) expandedExplain.delete(q.id);
      else expandedExplain.add(q.id);
      renderPracticeView(stage, config);
    });

    stage.querySelector("#closeExplainBtn")?.addEventListener("click", () => {
      expandedExplain.delete(q.id);
      renderPracticeView(stage, config);
    });

    // Prev / Next navigation
    stage.querySelector("#prevQBtn")?.addEventListener("click", () => {
      if (hasPrevInList) {
        navigate(`${routeBase}/${questionsList[currentIdx - 1].id}`);
      } else if (prevSubtopicId) {
        const prevQs = questionsBySubtopic.get(prevSubtopicId) || [];
        const lastQ = prevQs[prevQs.length - 1];
        navigate(lastQ ? `#/topic/${prevSubtopicId}/${lastQ.id}` : `#/topic/${prevSubtopicId}`);
      }
    });

    stage.querySelector("#nextQBtn")?.addEventListener("click", () => {
      if (hasNextInList) {
        navigate(`${routeBase}/${questionsList[currentIdx + 1].id}`);
      } else if (nextSubtopicId) {
        navigate(`#/topic/${nextSubtopicId}`);
      }
    });

    typesetMath(stage);
  }

  // ---------------- Main Render ----------------
  function renderApp() {
    const stage = document.getElementById("appStage");
    if (!stage) return;

    const route = parseRoute();
    renderChrome(route);

    if (route.view === "dashboard") {
      renderDashboard(stage);
    } else if (route.view === "subtopic") {
      const st = subtopicById.get(route.subtopicId);
      const sec = st.section;
      const qs = questionsBySubtopic.get(st.id) || [];
      const breadcrumbsHtml = `
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="#/">Dashboard</a>
          <span aria-hidden="true">/</span>
          <span>Section ${sec.number}: ${escapeHtml(sec.title)}</span>
          <span aria-hidden="true">/</span>
          <span>${escapeHtml(st.title)}</span>
        </nav>
      `;
      renderPracticeView(stage, {
        mode: "subtopic",
        title: st.title,
        breadcrumbsHtml,
        questionsList: qs,
        activeQuestionId: route.questionId,
        theoryNotes: st.theory,
        subtopicId: st.id
      });
    } else if (route.view === "filter") {
      const qs = getFilteredQuestions(route.filterKey);
      const title = filterLabel(route.filterKey);
      const breadcrumbsHtml = `
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="#/">Dashboard</a>
          <span aria-hidden="true">/</span>
          <span>${escapeHtml(title)}</span>
        </nav>
      `;
      renderPracticeView(stage, {
        mode: "filter",
        title,
        breadcrumbsHtml,
        questionsList: qs,
        activeQuestionId: route.questionId,
        filterKey: route.filterKey
      });
    }
  }

  // ---------------- Global Controls ----------------
  function init() {
    applyTheme(getTheme());

    document.getElementById("themeToggleBtn")?.addEventListener("click", () => {
      applyTheme(getTheme() === "dark" ? "light" : "dark");
    });

    document.getElementById("dashboardBtn")?.addEventListener("click", () => {
      navigate("#/");
    });

    document.getElementById("menuToggleBtn")?.addEventListener("click", () => {
      const open = document.body.classList.toggle("sidebar-open");
      document.getElementById("menuToggleBtn")?.setAttribute("aria-expanded", open ? "true" : "false");
    });

    document.getElementById("sidebarBackdrop")?.addEventListener("click", closeMobileSidebar);

    document.getElementById("resetProgressBtn")?.addEventListener("click", () => {
      if (!window.confirm("Reset all saved END TERM – Topicwise progress? This cannot be undone.")) {
        return;
      }
      progress = {};
      draftAnswers.clear();
      expandedExplain.clear();
      editingAfterSubmit.clear();
      saveProgress();
      renderApp();
    });

    window.addEventListener("hashchange", () => {
      closeMobileSidebar();
      renderApp();
      window.scrollTo({ top: 0, behavior: "auto" });
    });

    if (allQuestions.length === 0) {
      const stage = document.getElementById("appStage");
      if (stage) {
        stage.innerHTML = `<div class="state-panel"><h2>Question bank failed to load</h2><p>Ensure the files inside <code>docs/end-term/data/</code> are present.</p></div>`;
      }
      return;
    }

    renderApp();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
