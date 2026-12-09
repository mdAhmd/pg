
(function () {
  "use strict";

  const config = window.STUDENT_RESOURCE_DATA;
  const root = document.querySelector(".student-resources");

  if (!config || !root) return;

  const departmentSelect = root.querySelector("#sr-department");
  const programmeSelect = root.querySelector("#sr-programme");
  const yearSelect = root.querySelector("#sr-year");
  const searchInput = root.querySelector("#sr-search");
  const subjectsNode = root.querySelector("#sr-subjects");
  const bundleNode = root.querySelector("#sr-bundle");
  const contextNode = root.querySelector("#sr-context");
  const modal = root.querySelector("#sr-modal");
  const modalContent = root.querySelector("#sr-modal-content");
  const modalDialog = root.querySelector(".sr-modal-dialog");
  const tabs = Array.from(root.querySelectorAll("[data-resource-type]"));

  if (
    !programmeSelect ||
    !yearSelect ||
    !searchInput ||
    !subjectsNode ||
    !bundleNode ||
    !contextNode
  ) return;

  const departments = config.departments || {};
  const departmentIds = Object.keys(departments);

  let departmentId =
    root.dataset.department ||
    departmentSelect?.value ||
    departmentIds[0];

  let department = departments[departmentId];
  let selectedType = "important";
  let lastFocus = null;

  if (!department) return;

  // ----------------------------------
  // BASIC HELPERS
  // ----------------------------------

  const typeLabel = type =>
    type === "pyq" ? "Previous-year questions" : "Important PDFs";

  const folderName = type =>
    type === "pyq" ? "pyq" : "important-pdfs";

  const slug = value =>
    String(value)
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const escapeHTML = value =>
    String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);

  const currentProgram = () =>
    department.programs.find(
      item => item.id === programmeSelect.value
    ) || department.programs[0];

  const currentYear = () =>
    Number(yearSelect.value || 1);

  // ----------------------------------
  // GET SUBJECTS
  // ----------------------------------

  const currentSubjects = () => {
    const program = currentProgram();

    if (!program) return [];

    const year = currentYear();

    const key =
      `${departmentId}|${program.id}|${year}`;

    // Priority 1: Year-specific subjects
    const yearSubjects = config.subjectsByYear?.[key];

    if (Array.isArray(yearSubjects) && yearSubjects.length) {
      return yearSubjects.filter(
        subject =>
          typeof subject === "string" &&
          subject.trim()
      );
    }

    // Priority 2: Programme-specific subjects
    if (
      Array.isArray(program.subjects) &&
      program.subjects.length
    ) {
      return program.subjects.filter(
        subject =>
          typeof subject === "string" &&
          subject.trim()
      );
    }

    // Priority 3: Department-level subjects
    if (Array.isArray(department.subjects)) {
      return department.subjects.filter(
        subject =>
          typeof subject === "string" &&
          subject.trim()
      );
    }

    return [];
  };

  // ----------------------------------
  // PDF PATHS AND PASSWORD KEYS
  // ----------------------------------

  const resourceKey = (program, year, type, subject) =>
    `${departmentId}|${program.id}|${year}|${type}|${slug(subject)}`;

  const bundleKey = (program, year, type) =>
    `${departmentId}|${program.id}|${year}|${type}`;

  const fileRoot = (program, year, type) =>
    `assets/pdfs/${departmentId}/${program.id}/year-${year}/${folderName(type)}`;

  const subjectFile = (program, year, type, subject) =>
    `${fileRoot(program, year, type)}/${slug(subject)}.pdf`;

  // ----------------------------------
  // FILL DEPARTMENTS
  // ----------------------------------

  function fillDepartments() {
    if (!departmentSelect) return;

    departmentSelect.innerHTML = departmentIds.map(id =>
      `<option value="${escapeHTML(id)}">
        ${escapeHTML(departments[id].name || id)}
      </option>`
    ).join("");

    departmentSelect.value = departmentId;
  }

  // ----------------------------------
  // FILL PROGRAMMES
  // ----------------------------------

  function fillProgrammes() {
    department = departments[departmentId];

    if (!department) return;

    programmeSelect.innerHTML =
      (department.programs || []).map(item =>
        `<option value="${escapeHTML(item.id)}">
          ${escapeHTML(item.name)}
        </option>`
      ).join("");

    fillYears();
  }

  // ----------------------------------
  // FILL YEARS
  // ----------------------------------

  function fillYears() {
    const program = currentProgram();

    if (!program) return;

    yearSelect.innerHTML =
      (program.years || []).map(year =>
        `<option value="${year}">Year ${year}</option>`
      ).join("");

    render();
  }

  // ----------------------------------
  // RENDER SUBJECTS AND BUNDLE
  // ----------------------------------

  function render() {
    const program = currentProgram();

    if (!program) return;

    const year = currentYear();
    const type = selectedType;

    const otherType =
      type === "pyq" ? "important" : "pyq";

    const search =
      searchInput.value.trim().toLowerCase();

    const visibleSubjects = currentSubjects().filter(
      subject => subject.toLowerCase().includes(search)
    );

    contextNode.textContent =
      `${department.name} · ${program.name} · Year ${year} · ${typeLabel(type)}`;

    tabs.forEach(tab => {
      const active = tab.dataset.resourceType === type;

      tab.classList.toggle("is-active", active);

      tab.setAttribute(
        "aria-selected",
        String(active)
      );
    });

    // Bundle section
    bundleNode.innerHTML = `
      <div>
        <div class="sr-kicker">Complete year bundle</div>

        <h3>All subjects · ${escapeHTML(typeLabel(type))}</h3>

        <p>
          One bundle for ${escapeHTML(program.name)},
          Year ${year}. Includes all subject files
          in this category.
        </p>

        <div class="sr-price-line">
          <span class="sr-price">₹100</span>
          <span class="sr-saving"><del>₹200</del></span>
        </div>
      </div>

      <div class="sr-bundle-action">

        <button
          class="sr-button"
          type="button"
          data-open-bundle>
          Get the ₹100 bundle
        </button>

        <div class="sr-bundle-unlock">

          <input
            id="sr-bundle-password"
            class="sr-password"
            type="password"
            autocomplete="off"
            placeholder="Enter bundle password"
            aria-label="Enter bundle password">

          <button
            class="sr-button secondary small"
            type="button"
            data-unlock-bundle>
            Unlock full set
          </button>

          <p
            class="sr-feedback"
            id="sr-bundle-feedback"
            aria-live="polite">
          </p>

        </div>
      </div>

      <div class="sr-related" style="grid-column:1/-1">
        Also available for the same course and year:

        <button
          type="button"
          data-switch-type="${otherType}">
          Complete ${escapeHTML(typeLabel(otherType))} set
        </button>
      </div>
    `;

    if (!visibleSubjects.length) {
      subjectsNode.innerHTML = `
        <div class="sr-empty">
          No subjects match "${escapeHTML(search)}".
          Try another search.
        </div>
      `;

      return;
    }

    subjectsNode.innerHTML = visibleSubjects.map(subject => {
      const subjectSlug = slug(subject);

      return `
        <article
          class="sr-subject-card"
          data-subject-card="${escapeHTML(subjectSlug)}">

          <div class="sr-subject-top">
            <h3>${escapeHTML(subject)}</h3>
            <span class="sr-unit-price">₹20 / PDF</span>
          </div>

          <div class="sr-resource-label">
            ${escapeHTML(typeLabel(type))}
          </div>

          <div class="sr-unlock-row">

            <input
              class="sr-password"
              type="password"
              autocomplete="off"
              aria-label="Password for ${escapeHTML(subject)}"
              placeholder="Enter password"
              data-password-subject="${escapeHTML(subjectSlug)}">

            <button
              class="sr-button small"
              type="button"
              data-unlock-subject="${escapeHTML(subjectSlug)}">
              Unlock PDF
            </button>

          </div>

          <div class="sr-card-actions">

            <button
              class="sr-button secondary small"
              type="button"
              data-get-password="${escapeHTML(subjectSlug)}">
              Get password · ₹20
            </button>

          </div>

          <p
            class="sr-feedback"
            data-feedback-subject="${escapeHTML(subjectSlug)}"
            aria-live="polite">
          </p>

          <div class="sr-related">
            Also available:

            <button
              type="button"
              data-switch-type="${otherType}"
              data-focus-subject="${escapeHTML(subjectSlug)}">

              ${escapeHTML(typeLabel(otherType))}
              for ${escapeHTML(subject)}

            </button>
          </div>

        </article>
      `;
    }).join("");
  }

  // ----------------------------------
  // SUBJECT FEEDBACK
  // ----------------------------------

  function setFeedback(subjectSlug, message, success) {
    const feedback = root.querySelector(
      `[data-feedback-subject="${CSS.escape(subjectSlug)}"]`
    );

    if (!feedback) return;

    feedback.textContent = message;

    feedback.classList.toggle(
      "success",
      Boolean(success)
    );
  }

  // ----------------------------------
  // MODAL
  // ----------------------------------

  function openModal(html) {
    if (!modal || !modalContent || !modalDialog) return;

    lastFocus = document.activeElement;

    modalContent.innerHTML = html;
    modal.hidden = false;

    document.body.style.overflow = "hidden";

    modalDialog.focus();
  }

  function closeModal() {
    if (!modal || !modalContent) return;

    modal.hidden = true;
    modalContent.innerHTML = "";

    document.body.style.overflow = "";

    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }

  // ----------------------------------
  // WHATSAPP LINK
  // ----------------------------------

  function whatsappLink(message) {
    const number =
      String(config.whatsappNumber || "").replace(/\D/g, "");

    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  }

  // ----------------------------------
  // QR CODE
  // ----------------------------------

  function qrMarkup(src, label) {
    return `
      <div class="sr-qr-wrap">

        <img
          src="${escapeHTML(src)}"
          alt="${escapeHTML(label)}"
          onerror="this.style.display='none';this.nextElementSibling.style.display='block'">

        <span
          class="sr-qr-missing"
          style="display:none">
          QR code image is not available.
        </span>

      </div>
    `;
  }

  // ----------------------------------
  // INDIVIDUAL PAYMENT
  // ----------------------------------

  function openIndividualPayment(subject) {
    const program = currentProgram();
    const year = currentYear();

    const message =
      `Hello, I want the password for this ₹20 study resource: ${department.name} | ${program.name} | Year ${year} | ${subject} | ${typeLabel(selectedType)}. I have paid and am attaching my receipt.`;

    openModal(`
      <div class="sr-kicker">Individual resource</div>

      <h3 id="sr-modal-title">Get password · ₹20</h3>

      <p>
        <b>${escapeHTML(subject)}</b><br>
        ${escapeHTML(program.name)} · Year ${year} ·
        ${escapeHTML(typeLabel(selectedType))}
      </p>

      ${qrMarkup(config.individualQr, "₹20 payment QR code")}

      <div class="sr-upi">

        <span>
          Payment number:
          <b>${escapeHTML(config.paymentNumber || "")}</b>
        </span>

        <button
          class="sr-button secondary small"
          type="button"
          data-copy-upi>
          Copy
        </button>

      </div>

      <div class="sr-modal-actions">

        <a
          class="sr-button"
          href="${whatsappLink(message)}"
          target="_blank"
          rel="noopener">
          Send receipt &amp; get password on WhatsApp
        </a>

      </div>

      <p class="sr-manual-note">
        After WhatsApp opens, attach your payment screenshot.
      </p>
    `);
  }

  // ----------------------------------
  // BUNDLE PAYMENT
  // ----------------------------------

  function openBundlePayment() {
    const program = currentProgram();
    const year = currentYear();
    const type = selectedType;

    const message =
      `Hello, I want the password for the ₹100 complete bundle: ${department.name} | ${program.name} | Year ${year} | All subjects | ${typeLabel(type)}. I have paid and am attaching my receipt screenshot.`;

    openModal(`
      <div class="sr-kicker">Complete year bundle</div>

      <h3 id="sr-modal-title">All subjects for ₹100</h3>

      <p>
        <b>${escapeHTML(program.name)}</b> · Year ${year}<br>
        ${escapeHTML(typeLabel(type))} ·
        All subjects in this resource category
      </p>

      <div class="sr-price-line">
        <span class="sr-price">₹100</span>
        <span class="sr-saving"><del>₹200</del></span>
      </div>

      ${qrMarkup(config.bundleQr, "₹100 complete bundle payment QR code")}

      <div class="sr-upi">

        <span>
          Payment number:
          <b>${escapeHTML(config.paymentNumber || "")}</b>
        </span>

        <button
          class="sr-button secondary small"
          type="button"
          data-copy-upi>
          Copy
        </button>

      </div>

      <div class="sr-modal-actions">

        <a
          class="sr-button"
          href="${whatsappLink(message)}"
          target="_blank"
          rel="noopener">
          Get bundle password on WhatsApp
        </a>

      </div>

      <p class="sr-manual-note">
        Pay using this QR, then attach your payment receipt screenshot in WhatsApp.
      </p>

      <p class="sr-manual-note">
        Only for ₹100 <del>₹200</del>
      </p>
    `);
  }

  // ----------------------------------
  // UNLOCK INDIVIDUAL PDF
  // ----------------------------------

  function unlockSubject(subjectSlug) {
    const program = currentProgram();
    const year = currentYear();

    const subject = currentSubjects().find(
      item => slug(item) === subjectSlug
    );

    if (!subject) return;

    const key = resourceKey(
      program,
      year,
      selectedType,
      subject
    );

    const input = root.querySelector(
      `[data-password-subject="${CSS.escape(subjectSlug)}"]`
    );

    const expected = config.individualPasswords?.[key];

    if (!expected) {
      setFeedback(
        subjectSlug,
        "Password not configured yet. Check student-resources-data.js.",
        false
      );

      return;
    }

    if (!input || input.value !== expected) {
      setFeedback(
        subjectSlug,
        "That password does not match. Check it and try again.",
        false
      );

      return;
    }

    setFeedback(
      subjectSlug,
      "Password accepted. Opening your PDF...",
      true
    );

    window.open(
      subjectFile(program, year, selectedType, subject),
      "_blank",
      "noopener"
    );
  }

  // ----------------------------------
  // UNLOCK COMPLETE BUNDLE
  // DOWNLOAD PDFs INDIVIDUALLY
  // ----------------------------------

  function unlockBundle() {
    const program = currentProgram();
    const year = currentYear();

    const input = root.querySelector("#sr-bundle-password");
    const feedback = root.querySelector("#sr-bundle-feedback");

    if (!program || !input || !feedback) return;

    const expected = config.bundlePasswords?.[
      bundleKey(program, year, selectedType)
    ];

    if (!expected) {
      feedback.textContent =
        "Bundle password not configured for this course, year and resource type.";

      return;
    }

    if (input.value.trim() !== String(expected)) {
      feedback.textContent =
        "Incorrect password. Please try again.";

      return;
    }

    const subjects = currentSubjects();

    if (!subjects.length) {
      feedback.textContent =
        "No subjects are configured for this selection. Check student-resources-data.js.";

      return;
    }

    const files = subjects.map(subject => ({
      name: `${slug(subject)}.pdf`,
      url: subjectFile(
        program,
        year,
        selectedType,
        subject
      )
    }));

    // Trigger all downloads immediately.
    // No HEAD requests, async functions or delays.

    files.forEach(file => {
      const link = document.createElement("a");

      link.href = file.url;
      link.download = file.name;
      link.style.display = "none";

      document.body.appendChild(link);

      link.click();

      link.remove();
    });

    feedback.textContent =
      `${files.length} individual PDF download(s) requested. If Chrome asks, allow multiple downloads for this site. Check that every PDF exists in ${fileRoot(program, year, selectedType)}/.`;
  }

  // ----------------------------------
  // CLICK EVENTS
  // ----------------------------------

  root.addEventListener("click", event => {

    const tab = event.target.closest("[data-resource-type]");

    if (tab) {
      selectedType = tab.dataset.resourceType;
      render();
      return;
    }

    const switchButton =
      event.target.closest("[data-switch-type]");

    if (switchButton) {
      const subjectSlug = switchButton.dataset.focusSubject;

      selectedType = switchButton.dataset.switchType;

      render();

      if (subjectSlug) {
        root.querySelector(
          `[data-subject-card="${CSS.escape(subjectSlug)}"]`
        )?.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
      }

      return;
    }

    if (event.target.closest("[data-open-bundle]")) {
      return openBundlePayment();
    }

    const getPassword =
      event.target.closest("[data-get-password]");

    if (getPassword) {
      const subject = currentSubjects().find(
        item => slug(item) === getPassword.dataset.getPassword
      );

      if (subject) openIndividualPayment(subject);

      return;
    }

    const unlock =
      event.target.closest("[data-unlock-subject]");

    if (unlock) {
      return unlockSubject(unlock.dataset.unlockSubject);
    }

    if (event.target.closest("[data-unlock-bundle]")) {
      return unlockBundle();
    }

    if (event.target.closest("[data-sr-close]")) {
      return closeModal();
    }

    if (event.target.closest("[data-copy-upi]")) {
      const button = event.target.closest("[data-copy-upi]");

      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(
          config.paymentNumber || ""
        ).then(() => {
          button.textContent = "Copied";
        }).catch(() => {
          button.textContent =
            config.paymentNumber || "";
        });
      } else {
        button.textContent =
          config.paymentNumber || "";
      }
    }

  });

  // ----------------------------------
  // ENTER KEY SUPPORT
  // ----------------------------------

  root.addEventListener("keydown", event => {

    if (
      event.key === "Enter" &&
      event.target.matches(".sr-password[data-password-subject]")
    ) {
      const card = event.target.closest("[data-subject-card]");

      card?.querySelector("[data-unlock-subject]")?.click();

    } else if (
      event.key === "Enter" &&
      event.target.matches("#sr-bundle-password")
    ) {
      root.querySelector("[data-unlock-bundle]")?.click();
    }

  });

  // ----------------------------------
  // CLOSE MODAL
  // ----------------------------------

  if (modal) {

    modal.addEventListener("click", event => {
      if (event.target === modal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });

  }

  // ----------------------------------
  // SELECT CHANGE EVENTS
  // ----------------------------------

  departmentSelect?.addEventListener("change", () => {
    departmentId = departmentSelect.value;
    fillProgrammes();
  });

  programmeSelect.addEventListener("change", fillYears);

  yearSelect.addEventListener("change", render);

  searchInput.addEventListener("input", render);

  // ----------------------------------
  // INITIALIZE WEBSITE
  // ----------------------------------

  fillDepartments();
  fillProgrammes();

})();
