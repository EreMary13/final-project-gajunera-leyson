document.addEventListener("DOMContentLoaded", function () {
  // =========================================================
  // 1. STORAGE HELPERS & SHARED DATA
  // =========================================================
  const STORAGE_KEY = "spots_school_wide_fees";
  const PAYMENTS_KEY = "spots_fee_payments";
  const LAST_LOGIN_KEY = "spots_last_login";
  const BASE_SCHOOL_FEES = 0;
  const SEMESTER = "1st Semester A.Y. 2026-2027";
  const DEPARTMENTS = ["ICS", "IBM", "ITE"];
  const DEPT_STUDENT_COUNTS = { ICS: 300, IBM: 300, ITE: 300, ALL: 900 };

  const STUDENTS_LIST = [
    { name: "LEYSON, KLAIRE MARIE", id: "20250000", yearSection: "2nd Year - BSIT", year: "2nd Year", department: "ICS" },
    { name: "DELA CRUZ, MARCO ANTONIO", id: "20250001", yearSection: "2nd Year - BSCS", year: "2nd Year", department: "ICS" },
    { name: "REYES, HANNAH MAE", id: "20250002", yearSection: "2nd Year - BSBA", year: "2nd Year", department: "IBM" },
    { name: "SANTOS, JOSHUA PAUL", id: "20250003", yearSection: "2nd Year - BSED", year: "2nd Year", department: "ITE" }
  ];
  const STUDENT = STUDENTS_LIST[0];

  function stripDashes(value) {
    return String(value || "").replace(/-/g, "").trim();
  }

  function loadJson(key, fallback) {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      return data !== null ? data : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getSavedFees() {
    const fees = loadJson(STORAGE_KEY, []);
    return Array.isArray(fees) ? fees : [];
  }

  function getSavedPayments() {
    const payments = loadJson(PAYMENTS_KEY, []);
    return Array.isArray(payments) ? payments : [];
  }

  function saveFee(fee) {
    const fees = getSavedFees();
    fees.push(fee);
    saveJson(STORAGE_KEY, fees);
  }

  function deleteFeeAtIndex(index) {
    const fees = getSavedFees();
    if (index >= 0 && index < fees.length) {
      fees.splice(index, 1);
      saveJson(STORAGE_KEY, fees);
    }
  }

  function getFeeKey(fee, idx) {
    return fee.createdAt || ((fee.feeDescription || "School-Wide Fee") + "_" + idx);
  }

  function getFeePaymentRecord(studentId, feeKey) {
    const cleanId = stripDashes(studentId);
    return getSavedPayments().find(function (p) {
      return stripDashes(p.studentId) === cleanId && p.feeKey === feeKey;
    });
  }

  function updateFeePaymentStatusForStudent(studentId, feeKey, nextStatus) {
    const cleanId = stripDashes(studentId);
    const payments = getSavedPayments();
    const isPaid = String(nextStatus).toUpperCase() === "PAID";
    const now = new Date();
    const record = {
      studentId: cleanId,
      feeKey: feeKey,
      status: isPaid ? "PAID" : "UNPAID",
      datePaid: isPaid ? now.toLocaleDateString("en-CA") : "-",
      timePaid: isPaid ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "-"
    };

    const idx = payments.findIndex(function (p) {
      return stripDashes(p.studentId) === cleanId && p.feeKey === feeKey;
    });
    if (idx >= 0) payments[idx] = record;
    else payments.push(record);
    saveJson(PAYMENTS_KEY, payments);
  }

  function normalizeScope(scope) {
    const clean = scope ? String(scope).toUpperCase().trim() : "ALL";
    return Object.prototype.hasOwnProperty.call(DEPT_STUDENT_COUNTS, clean) ? clean : "ALL";
  }

  function feeAppliesToStudent(feeScope, studentDept) {
    const s = normalizeScope(feeScope);
    return s === "ALL" || s === normalizeScope(studentDept);
  }

  function feeMatchesFilter(feeScope, filter) {
    const f = normalizeScope(filter);
    return f === "ALL" || normalizeScope(feeScope) === f;
  }

  function getFilteredStudentCount(feeScope, filter) {
    const f = normalizeScope(filter);
    return DEPT_STUDENT_COUNTS[f === "ALL" ? normalizeScope(feeScope) : f];
  }

  function toggleError(el, msg) {
    if (!el) return;
    el.textContent = msg || "";
    el.hidden = !msg;
  }

  // =========================================================
  // 2. HEADER, SIDEBAR & LAST LOGIN
  // =========================================================
  const lastLoginDateEl = document.getElementById("last-login-date");
  const lastLoginTimeEl = document.getElementById("last-login-time");
  if (lastLoginDateEl || lastLoginTimeEl) {
    const now = new Date();
    const currentLogin = {
      date: now.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
      time: now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    };
    saveJson(LAST_LOGIN_KEY, currentLogin);
    if (lastLoginDateEl) lastLoginDateEl.textContent = currentLogin.date;
    if (lastLoginTimeEl) lastLoginTimeEl.textContent = currentLogin.time;
  }

  const menuBtn = document.getElementById("menu-toggle-btn");
  const sideNav = document.getElementById("side-nav");
  const accountBtn = document.getElementById("account-toggle-btn");
  const accountDropdown = document.getElementById("account-dropdown");
  const logoutLink = document.getElementById("logout-link");

  if (menuBtn && sideNav) {
    menuBtn.addEventListener("click", function () {
      menuBtn.setAttribute("aria-expanded", String(sideNav.classList.toggle("open")));
    });
  }

  if (accountBtn && accountDropdown) {
    accountBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      const nextHidden = !accountDropdown.hidden;
      accountDropdown.hidden = nextHidden;
      accountBtn.setAttribute("aria-expanded", String(!nextHidden));
    });

    document.addEventListener("click", function (event) {
      if (!accountDropdown.hidden && !accountDropdown.contains(event.target) && !accountBtn.contains(event.target)) {
        accountDropdown.hidden = true;
        accountBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  if (logoutLink) {
    logoutLink.addEventListener("click", function () {
      sessionStorage.clear();
    });
  }

  // =========================================================
  // 3. TREASURER DASHBOARD STATE & HELPERS
  // =========================================================
  const TREASURER_SESSION_KEY = "spots_treasurer_current_session";
  const TREASURER_LAST_LOGIN_KEY = "spots_treasurer_last_login";
  const TREASURER_FEES_KEY = "spots_treasurer_fees";
  const TREASURER_STUDENTS_KEY = "spots_treasurer_students";
  const TREASURER_PAYMENTS_KEY = "spots_treasurer_payments";

  const DEFAULT_TREASURER_STUDENTS = [
    { id: "20250000", name: "LEYSON, KLAIRE MARIE", year: "2nd Year" },
    { id: "202300142", name: "Juan Dela Cruz", year: "4th Year" },
    { id: "202400518", name: "Maria Clara Santos", year: "3rd Year" },
    { id: "202500891", name: "Jose Rizalino", year: "2nd Year" },
    { id: "202601104", name: "Gabriela Silang", year: "1st Year" }
  ];

  let departmentFees = loadJson(TREASURER_FEES_KEY, [
    { name: "ICS Organization Fee", amount: 150, target: "ALL", dueDate: "2026-09-15" },
    { name: "ICS Intramurals Jersey", amount: 350, target: "ALL", dueDate: "2026-10-01" },
    { name: "Capstone Defense Fee", amount: 500, target: "4th Year", dueDate: "2026-11-10" }
  ]);
  if (!Array.isArray(departmentFees)) departmentFees = [];

  let students = loadJson(TREASURER_STUDENTS_KEY, DEFAULT_TREASURER_STUDENTS);
  if (!Array.isArray(students)) students = DEFAULT_TREASURER_STUDENTS.slice();

  students = students
    .map(function (s) {
      return Object.assign({}, s, { id: stripDashes(s.id) });
    })
    .filter(function (s, idx, arr) {
      return s.id && arr.findIndex(function (item) { return item.id === s.id; }) === idx;
    });

  DEFAULT_TREASURER_STUDENTS.forEach(function (def) {
    const cleanId = stripDashes(def.id);
    if (!students.some(function (s) { return s.id === cleanId; })) {
      students.push(Object.assign({}, def, { id: cleanId }));
    }
  });

  let paymentRecords = loadJson(TREASURER_PAYMENTS_KEY, [
    { recordId: "REC-KL-1", studentId: "20250000", feeName: "ICS Organization Fee", status: "Unpaid", datePaid: "-", timePaid: "-" },
    { recordId: "REC-KL-2", studentId: "20250000", feeName: "ICS Intramurals Jersey", status: "Unpaid", datePaid: "-", timePaid: "-" },
    { recordId: "REC-1", studentId: "202300142", feeName: "ICS Organization Fee", status: "Paid", datePaid: "-", timePaid: "-" },
    { recordId: "REC-2", studentId: "202300142", feeName: "ICS Intramurals Jersey", status: "Paid", datePaid: "-", timePaid: "-" },
    { recordId: "REC-3", studentId: "202300142", feeName: "Capstone Defense Fee", status: "Paid", datePaid: "-", timePaid: "-" },
    { recordId: "REC-4", studentId: "202400518", feeName: "ICS Organization Fee", status: "Paid", datePaid: "-", timePaid: "-" },
    { recordId: "REC-5", studentId: "202400518", feeName: "ICS Intramurals Jersey", status: "Unpaid", datePaid: "-", timePaid: "-" },
    { recordId: "REC-6", studentId: "202500891", feeName: "ICS Organization Fee", status: "Unpaid", datePaid: "-", timePaid: "-" },
    { recordId: "REC-7", studentId: "202500891", feeName: "ICS Intramurals Jersey", status: "Unpaid", datePaid: "-", timePaid: "-" },
    { recordId: "REC-8", studentId: "202601104", feeName: "ICS Organization Fee", status: "Paid", datePaid: "-", timePaid: "-" },
    { recordId: "REC-9", studentId: "202601104", feeName: "ICS Intramurals Jersey", status: "Paid", datePaid: "-", timePaid: "-" }
  ]);
  if (!Array.isArray(paymentRecords)) paymentRecords = [];

  paymentRecords = paymentRecords.map(function (rec) {
    return Object.assign({}, rec, { studentId: stripDashes(rec.studentId) });
  });

  function getOrCreatePaymentRecord(studentId, feeName) {
    const cleanId = stripDashes(studentId);
    let record = paymentRecords.find(function (r) {
      return stripDashes(r.studentId) === cleanId && r.feeName === feeName;
    });
    if (!record) {
      record = {
        recordId: "REC-" + cleanId + "-" + feeName,
        studentId: cleanId,
        feeName: feeName,
        status: "Unpaid",
        datePaid: "-",
        timePaid: "-"
      };
      paymentRecords.push(record);
    }
    return record;
  }

  function getApplicableDepartmentFeesForStudent(student) {
    return departmentFees.filter(function (fee) {
      return fee.target === "ALL" || fee.target === student.year;
    });
  }

  function isStudentDepartmentCleared(student) {
    const applicable = getApplicableDepartmentFeesForStudent(student);
    return applicable.every(function (fee) {
      const rec = getOrCreatePaymentRecord(student.id, fee.name);
      return String(rec.status).toLowerCase() === "paid";
    });
  }

  function saveTreasurerState() {
    saveJson(TREASURER_FEES_KEY, departmentFees);
    saveJson(TREASURER_STUDENTS_KEY, students);
    saveJson(TREASURER_PAYMENTS_KEY, paymentRecords);
  }

  // =========================================================
  // 4. STUDENT VIEW (app.html & overview.html) & CLEARANCE
  // =========================================================
  function renderStudentPortalViews() {
    const savedFees = getSavedFees();
    const studentApplicableSchoolFees = savedFees.filter(function (fee) {
      return feeAppliesToStudent(fee.departmentScope, STUDENT.department);
    });
    const studentApplicableDeptFees = getApplicableDepartmentFeesForStudent(STUDENT);

    const totalSchoolFees = BASE_SCHOOL_FEES + studentApplicableSchoolFees.length;
    const totalDeptFees = studentApplicableDeptFees.length;

    const hasUnpaidSchool = studentApplicableSchoolFees.some(function (fee, idx) {
      const payment = getFeePaymentRecord(STUDENT.id, getFeeKey(fee, idx));
      return !(payment && payment.status === "PAID");
    });

    const hasUnpaidDept = studentApplicableDeptFees.some(function (fee) {
      const rec = getOrCreatePaymentRecord(STUDENT.id, fee.name);
      return String(rec.status).toLowerCase() !== "paid";
    });

    const isOverallCleared = !hasUnpaidSchool && !hasUnpaidDept;

    const textMap = {
      "student-name": STUDENT.name,
      "student-id": STUDENT.id,
      "student-year-section": STUDENT.yearSection,
      "current-semester": SEMESTER,
      "school-fees-count": String(totalSchoolFees),
      "department-fees-count": String(totalDeptFees),
      "clearance-status": isOverallCleared ? "Cleared" : "Not Cleared",
      "announcement-text": "Welcome to SPOT System! You currently have " + totalSchoolFees +
        " school fees and " + totalDeptFees + " department fees for " + SEMESTER + "."
    };

    Object.keys(textMap).forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.textContent = textMap[id];
    });

    const schoolFeesBody = document.getElementById("school-fees-body");
    if (schoolFeesBody) {
      schoolFeesBody.innerHTML = "";
      studentApplicableSchoolFees.forEach(function (fee, idx) {
        const payment = getFeePaymentRecord(STUDENT.id, getFeeKey(fee, idx));
        const isPaid = payment && payment.status === "PAID";
        const row = document.createElement("tr");
        row.innerHTML =
          "<td>" + (fee.feeDescription || "School-Wide Fee") + "</td>" +
          "<td>" + (fee.feeAmount !== undefined ? "₱ " + fee.feeAmount : "₱ 0") + "</td>" +
          "<td>" + (isPaid && payment.datePaid ? payment.datePaid : "-") + "</td>" +
          "<td>" + (isPaid && payment.timePaid ? payment.timePaid : "-") + "</td>" +
          '<td><span class="status-badge ' + (isPaid ? "status-paid" : "status-unpaid") + '">' +
            (isPaid ? "PAID" : "UNPAID") + "</span></td>" +
          "<td>" + (isPaid ? '<button type="button" class="view-receipt-btn">View</button>' : "-") + "</td>";
        schoolFeesBody.appendChild(row);
      });
    }

    const deptFeesBody = document.getElementById("department-fees-body");
    if (deptFeesBody) {
      deptFeesBody.innerHTML = "";
      if (!studentApplicableDeptFees.length) {
        deptFeesBody.innerHTML = '<tr><td colspan="6">No department fees assigned yet.</td></tr>';
      } else {
        studentApplicableDeptFees.forEach(function (fee) {
          const rec = getOrCreatePaymentRecord(STUDENT.id, fee.name);
          const isPaid = String(rec.status).toLowerCase() === "paid";
          const row = document.createElement("tr");
          row.innerHTML =
            "<td>" + fee.name + "</td>" +
            "<td>₱ " + Number(fee.amount) + "</td>" +
            "<td>" + (isPaid && rec.datePaid && rec.datePaid !== "-" ? rec.datePaid : "—") + "</td>" +
            "<td>" + (isPaid && rec.timePaid && rec.timePaid !== "-" ? rec.timePaid : "—") + "</td>" +
            '<td><span class="status-badge ' + (isPaid ? "status-paid" : "status-unpaid") + '">' +
              (isPaid ? "PAID" : "UNPAID") + "</span></td>" +
            "<td>" + (isPaid ? '<button type="button" class="view-receipt-btn">View</button>' : "—") + "</td>";
          deptFeesBody.appendChild(row);
        });
      }
    }

    const banner = document.getElementById("clearance-banner");
    const bannerLabel = document.getElementById("clearance-banner-label");
    const bannerDetail = document.getElementById("clearance-banner-detail");
    if (banner && bannerLabel) {
      const unpaidRows = Array.from(document.querySelectorAll("#school-fees-body tr, #department-fees-body tr"))
        .filter(function (row) {
          const badge = row.querySelector(".status-badge");
          return badge && badge.textContent.trim().toUpperCase() === "UNPAID";
        }).length;

      banner.classList.toggle("clearance-paid", isOverallCleared);
      banner.classList.toggle("clearance-unpaid", !isOverallCleared);
      bannerLabel.textContent = isOverallCleared ? "CLEARED" : "NOT CLEARED";
      if (bannerDetail) {
        bannerDetail.textContent = isOverallCleared
          ? "All school-wide and department fees have been settled."
          : "You currently have " + unpaidRows + " unpaid fee(s) remaining.";
      }
    }
  }

  // =========================================================
  // 5. SCHOOL ADMIN FEES, LOOKUP & RECEIPT
  // =========================================================
  const overviewFilter = document.getElementById("overview-dept-filter");
  const overviewReset = document.getElementById("overview-reset-filter-btn");
  const manageFilter = document.getElementById("manage-dept-filter");
  const manageReset = document.getElementById("manage-reset-filter-btn");
  const feeBreakdownList = document.getElementById("fee-breakdown-list");
  const postedFeesManageList = document.getElementById("posted-fees-manage-list");

  function getFilterVal(selectEl) { return selectEl ? normalizeScope(selectEl.value) : "ALL"; }

  function renderAdminSchoolFeeSummary(fees) {
    const semEl = document.getElementById("admin-current-semester");
    const studentsEl = document.getElementById("admin-total-students");
    const feeCountEl = document.getElementById("admin-school-fees-count");
    const deptListEl = document.getElementById("admin-departments-list");

    if (semEl) semEl.textContent = SEMESTER;
    if (studentsEl) studentsEl.textContent = String(DEPT_STUDENT_COUNTS.ALL || 900);
    if (feeCountEl) feeCountEl.textContent = String(fees.length);
    if (deptListEl) deptListEl.textContent = DEPARTMENTS.join(", ");
  }

  function renderAdminOverview(fees) {
    if (!feeBreakdownList) return;
    const filter = getFilterVal(overviewFilter);
    feeBreakdownList.innerHTML = "";

    if (!fees.length) {
      feeBreakdownList.innerHTML = '<div class="empty-state-banner" role="status"><p><strong>No school-wide fees posted yet.</strong> <a href="school-admin.html">Post a school-wide fee</a> to view student counts and expected collections per fee.</p></div>';
      return;
    }

    const matches = fees.filter(function (f) { return feeMatchesFilter(f.departmentScope, filter); });
    if (!matches.length) {
      feeBreakdownList.innerHTML = '<div class="empty-state-banner" role="status"><p><strong>No posted fees found for ' + filter + '.</strong> Select another department or click Reset to view all units.</p></div>';
      return;
    }

    matches.forEach(function (fee) {
      const amount = Number(fee.feeAmount) || 0;
      const scope = normalizeScope(fee.departmentScope);
      const count = getFilteredStudentCount(scope, filter);
      const card = document.createElement("div");
      card.className = "summary-card fee-box";
      card.innerHTML =
        '<div class="fee-box-header"><h3 class="fee-box-title">' + (fee.feeDescription || "School-Wide Fee") +
        '</h3><span class="fee-box-due">Due: ' + (fee.feeDeadline || "Not set") + "</span></div>" +
        '<div class="fee-box-grid">' +
          '<div><p class="fee-stat-value">₱ ' + amount + '</p><p class="fee-stat-label">Fee Amount per Student</p></div>' +
          '<div><p class="fee-stat-value">' + scope + '</p><p class="fee-stat-label">Department / Institute</p></div>' +
          '<div><p class="fee-stat-value">' + count + '</p><p class="fee-stat-label">Number of Students</p></div>' +
          '<div class="fee-stat-highlight"><p class="fee-stat-value">₱ ' + (amount * count) + '</p><p class="fee-stat-label">Expected Amount Paid by Students</p></div>' +
        "</div>";
      feeBreakdownList.appendChild(card);
    });
  }

  function renderManageableFees(fees) {
    if (!postedFeesManageList) return;
    const filter = getFilterVal(manageFilter);
    postedFeesManageList.innerHTML = "";

    if (!fees.length) {
      postedFeesManageList.innerHTML = '<div class="empty-state-banner" role="status"><p><strong>No added school-wide fees yet.</strong> Use the form below to post your first fee.</p></div>';
      return;
    }

    const matches = fees
      .map(function (fee, i) { return { fee: fee, i: i }; })
      .filter(function (item) { return feeMatchesFilter(item.fee.departmentScope, filter); });

    if (!matches.length) {
      postedFeesManageList.innerHTML = '<div class="empty-state-banner" role="status"><p><strong>No added fees match ' + filter + '.</strong> Select another unit or click Reset to show all units.</p></div>';
      return;
    }

    matches.forEach(function (item) {
      const amount = Number(item.fee.feeAmount) || 0;
      const scope = normalizeScope(item.fee.departmentScope);
      const count = getFilteredStudentCount(scope, filter);
      const box = document.createElement("div");
      box.className = "added-fee-item";
      box.innerHTML =
        '<div class="added-fee-info"><strong>' + (item.fee.feeDescription || "School-Wide Fee") +
        "</strong><span>Amount: ₱ " + amount + " | Due: " + (item.fee.feeDeadline || "Not set") +
        " | Scope: " + scope + " | Students: " + count + " | Expected: ₱ " + (amount * count) + "</span></div>" +
        '<button type="button" class="remove-fee-btn" data-index="' + item.i + '">Remove Fee</button>';
      postedFeesManageList.appendChild(box);
    });

    postedFeesManageList.querySelectorAll(".remove-fee-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        deleteFeeAtIndex(Number(btn.getAttribute("data-index")));
        refreshAdminViews();
      });
    });
  }

  function refreshAdminViews() {
    const fees = getSavedFees();
    renderAdminSchoolFeeSummary(fees);
    renderAdminOverview(fees);
    renderManageableFees(fees);
  }

  if (overviewFilter) overviewFilter.addEventListener("change", refreshAdminViews);
  if (manageFilter) manageFilter.addEventListener("change", refreshAdminViews);
  if (overviewReset) {
    overviewReset.addEventListener("click", function () {
      if (overviewFilter) overviewFilter.value = "ALL";
      refreshAdminViews();
    });
  }
  if (manageReset) {
    manageReset.addEventListener("click", function () {
      if (manageFilter) manageFilter.value = "ALL";
      refreshAdminViews();
    });
  }

  refreshAdminViews();

  const form = document.getElementById("school-wide-fee-form");
  const errorEl = document.getElementById("fee-form-error");
  const resetBtn = document.getElementById("delete-form");

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      toggleError(errorEl, "");

      const descInput = document.getElementById("fee-description");
      const amountInput = document.getElementById("fee-amount");
      const deadlineInput = document.getElementById("fee-deadline");
      const scopeInput = document.getElementById("fee-department-scope");

      const desc = descInput ? descInput.value.trim() : "";
      const amount = amountInput ? Number(amountInput.value) : NaN;

      if (!desc) {
        toggleError(errorEl, "Please enter a fee description.");
        if (descInput) descInput.focus();
        return;
      }
      if (isNaN(amount) || amount <= 0) {
        toggleError(errorEl, "Please enter a valid amount greater than 0.");
        if (amountInput) amountInput.focus();
        return;
      }

      saveFee({
        feeDescription: desc,
        feeAmount: amount,
        feeDeadline: deadlineInput ? deadlineInput.value : "",
        departmentScope: scopeInput ? scopeInput.value : "",
        createdAt: new Date().toISOString()
      });

      refreshAdminViews();
      renderStudentPortalViews();
      form.reset();
      alert("School-wide fee added! Open or refresh the student or admin overview pages to see it.");
    });
  }

  if (resetBtn) resetBtn.addEventListener("click", function () { toggleError(errorEl, ""); });

  const lookupForm = document.getElementById("student-lookup-form");
  const lookupError = document.getElementById("lookup-error");
  const lookupResult = document.getElementById("student-lookup-result");
  const resetLookupBtn = document.getElementById("reset-lookup-btn");

  function renderStudentLookup(student, dept) {
    if (!lookupResult) return;
    const applicable = getSavedFees().filter(function (f) { return feeAppliesToStudent(f.departmentScope, dept); });
    let unpaidCount = 0;
    let feesHtml = "";

    if (!applicable.length) {
      feesHtml = '<div class="empty-state-banner" role="status"><p>No posted fees currently apply to <strong>' + dept + "</strong>.</p></div>";
    } else {
      applicable.forEach(function (fee, idx) {
        const feeKey = getFeeKey(fee, idx);
        const payment = getFeePaymentRecord(student.id, feeKey);
        const isPaid = payment && payment.status === "PAID";
        if (!isPaid) unpaidCount++;
        const statusClass = isPaid ? "status-paid" : "status-unpaid";

        feesHtml +=
          '<div class="student-fee-row">' +
            '<div class="student-fee-meta">' +
              "<strong>" + (fee.feeDescription || "School-Wide Fee") + "</strong>" +
              "<span>Amount: ₱ " + (Number(fee.feeAmount) || 0) +
              " | Scope: " + normalizeScope(fee.departmentScope) +
              " | Date Paid: " + (isPaid && payment.datePaid ? payment.datePaid : "-") +
              " | Time Paid: " + (isPaid && payment.timePaid ? payment.timePaid : "-") +
              " | Receipt: " + (isPaid ? "View" : "-") + "</span>" +
              '<span>Current Status: <span class="status-badge ' + statusClass + '">' + (isPaid ? "PAID" : "UNPAID") + "</span></span>" +
            "</div>" +
            '<div class="student-fee-actions">' +
              '<label for="status-select-' + idx + '">Status:</label>' +
              '<select id="status-select-' + idx + '" class="fee-status-select ' + statusClass + '" data-fee-key="' + feeKey + '">' +
                '<option value="UNPAID"' + (!isPaid ? " selected" : "") + ">UNPAID</option>" +
                '<option value="PAID"' + (isPaid ? " selected" : "") + ">PAID</option>" +
              "</select>" +
            "</div>" +
          "</div>";
      });
    }

    const isCleared = unpaidCount === 0;
    const badgeClass = isCleared ? "status-paid" : "status-unpaid";
    const clearanceText = isCleared
      ? "Cleared in School-Wide Fees"
      : "Not Yet Cleared in School-Wide Fees (" + unpaidCount + " remaining fee" + (unpaidCount > 1 ? "s" : "") + ")";

    lookupResult.innerHTML =
      '<div class="student-match-card">' +
        "<p><strong>Student Name:</strong> " + student.name + "</p>" +
        "<p><strong>Student ID:</strong> " + student.id + "</p>" +
        "<p><strong>Department:</strong> " + dept + "</p>" +
        "<p><strong>Year &amp; Section:</strong> " + student.yearSection + "</p>" +
        '<p><strong>Clearance Status:</strong> <span class="status-badge ' + badgeClass + '">' + clearanceText + "</span></p>" +
      "</div><h3>Applicable Fees</h3>" + feesHtml;
    lookupResult.hidden = false;

    lookupResult.querySelectorAll(".fee-status-select").forEach(function (sel) {
      sel.addEventListener("change", function () {
        updateFeePaymentStatusForStudent(student.id, sel.getAttribute("data-fee-key"), sel.value);
        renderStudentLookup(student, dept);
      });
    });
  }

  if (resetLookupBtn) {
    resetLookupBtn.addEventListener("click", function () {
      if (lookupForm) lookupForm.reset();
      toggleError(lookupError, "");
      if (lookupResult) { lookupResult.hidden = true; lookupResult.innerHTML = ""; }
      const idInput = document.getElementById("lookup-student-id");
      if (idInput) idInput.focus();
    });
  }

  if (lookupForm) {
    lookupForm.addEventListener("submit", function (event) {
      event.preventDefault();
      toggleError(lookupError, "");

      const idInput = document.getElementById("lookup-student-id");
      const deptSelect = document.getElementById("lookup-department");
      const enteredId = idInput ? stripDashes(idInput.value) : "";
      const selectedDept = deptSelect ? normalizeScope(deptSelect.value) : "";

      if (!enteredId) {
        toggleError(lookupError, "Please enter a Student ID.");
        if (lookupResult) lookupResult.hidden = true;
        if (idInput) idInput.focus();
        return;
      }
      if (!selectedDept || selectedDept === "ALL") {
        toggleError(lookupError, "Please select a Department (ICS, IBM, or ITE).");
        if (lookupResult) lookupResult.hidden = true;
        if (deptSelect) deptSelect.focus();
        return;
      }

      const match = STUDENTS_LIST.find(function (s) {
        return stripDashes(s.id) === enteredId && normalizeScope(s.department) === selectedDept;
      });
      if (!match) {
        toggleError(lookupError, 'No student found with ID "' + enteredId + '" in department ' + selectedDept + ".");
        if (lookupResult) lookupResult.hidden = true;
        return;
      }

      renderStudentLookup(match, selectedDept);
    });
  }

  const receiptSection = document.getElementById("receipt-section");
  const receiptDetails = document.getElementById("receipt-details");
  const printBtn = document.getElementById("print-receipt-btn");
  const printMsg = document.getElementById("print-status-msg");
  const closeBtn = document.getElementById("close-receipt-btn");

  if (receiptSection && receiptDetails) {
    document.addEventListener("click", function (event) {
      const btn = event.target.closest(".view-receipt-btn");
      const row = btn ? btn.closest("tr") : null;
      if (!row) return;

      const cells = row.querySelectorAll("td");
      const labels = ["Fee", "Amount", "Date Paid", "Time Paid", "Status"];
      receiptDetails.innerHTML =
        "<p><strong>Student:</strong> " + STUDENT.name + "</p>" +
        "<p><strong>ID:</strong> " + STUDENT.id + "</p>" +
        labels.map(function (label, i) {
          return "<p><strong>" + label + ":</strong> " + (cells[i] ? cells[i].textContent.trim() : "") + "</p>";
        }).join("");

      if (printMsg) { printMsg.hidden = true; printMsg.textContent = ""; }
      receiptSection.hidden = false;
    });
  }

  if (printBtn && printMsg) {
    printBtn.addEventListener("click", function () {
      printMsg.textContent = "Printing is not available in this prototype.";
      printMsg.hidden = false;
    });
  }

  if (closeBtn && receiptSection) {
    closeBtn.addEventListener("click", function () {
      if (printMsg) { printMsg.hidden = true; printMsg.textContent = ""; }
      receiptSection.hidden = true;
    });
  }

  // =========================================================
  // 6. TREASURER DASHBOARD RENDERING & CONTROLS
  // =========================================================
  const dateElement = document.getElementById("lastLoginDate") || document.getElementById("last-login-date");
  const timeElement = document.getElementById("lastLoginTime") || document.getElementById("last-login-time");
  if (dateElement || timeElement) {
    const prevSession = localStorage.getItem(TREASURER_SESSION_KEY);
    if (prevSession) localStorage.setItem(TREASURER_LAST_LOGIN_KEY, prevSession);
    localStorage.setItem(TREASURER_SESSION_KEY, new Date().toISOString());

    const savedLastLogin = localStorage.getItem(TREASURER_LAST_LOGIN_KEY);
    if (savedLastLogin) {
      const d = new Date(savedLastLogin);
      if (dateElement) dateElement.textContent = d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
      if (timeElement) timeElement.textContent = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
    } else {
      if (dateElement) dateElement.textContent = "First Login";
      if (timeElement) timeElement.textContent = "Current Session";
    }
  }

  function renderPaymentTable() {
    const tbody = document.getElementById("paymentTableBody");
    if (!tbody) return;

    const searchInput = document.getElementById("studentSearch");
    const yearSelect = document.getElementById("yearFilter");
    const statusSelect = document.getElementById("statusFilter");
    const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const yearFilter = yearSelect ? yearSelect.value : "ALL";
    const statusFilter = statusSelect ? statusSelect.value : "ALL";

    tbody.innerHTML = "";
    students.forEach(function (student) {
      const cleanStudentId = stripDashes(student.id);
      if (yearFilter !== "ALL" && student.year !== yearFilter) return;
      if (searchTerm && !(student.name.toLowerCase().includes(searchTerm) || cleanStudentId.toLowerCase().includes(searchTerm))) {
        return;
      }

      const applicableFees = getApplicableDepartmentFeesForStudent(student);
      applicableFees.forEach(function (fee) {
        const record = getOrCreatePaymentRecord(cleanStudentId, fee.name);
        if (statusFilter !== "ALL" && record.status !== statusFilter) return;

        const isPaid = String(record.status).toLowerCase() === "paid";
        const tr = document.createElement("tr");
        tr.innerHTML =
          "<td>" + cleanStudentId + "</td>" +
          "<td>" + student.name + "</td>" +
          "<td>" + student.year + "</td>" +
          "<td>" + fee.name + "</td>" +
          "<td>₱" + Number(fee.amount).toFixed(2) + "</td>" +
          "<td>" +
            '<select class="status-select ' + (isPaid ? "paid" : "unpaid") + '" data-record-id="' + record.recordId + '">' +
              '<option value="Paid"' + (isPaid ? " selected" : "") + ">Paid</option>" +
              '<option value="Unpaid"' + (!isPaid ? " selected" : "") + ">Unpaid</option>" +
            "</select>" +
          "</td>";
        tbody.appendChild(tr);
      });
    });

    tbody.querySelectorAll(".status-select").forEach(function (sel) {
      sel.addEventListener("change", function () {
        const recId = sel.getAttribute("data-record-id");
        const rec = paymentRecords.find(function (r) { return r.recordId === recId; });
        if (!rec) return;

        const now = new Date();
        const paidNow = sel.value === "Paid";
        rec.status = paidNow ? "Paid" : "Unpaid";
        rec.datePaid = paidNow ? now.toLocaleDateString("en-CA") : "-";
        rec.timePaid = paidNow ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "-";
        refreshTreasurerUI();
      });
    });
  }

  function renderClearanceTable() {
    const tbody = document.getElementById("clearanceTableBody");
    if (!tbody) return;

    const searchInput = document.getElementById("clearanceSearch");
    const statusSelect = document.getElementById("clearanceStatusFilter");
    const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const statusFilter = statusSelect ? statusSelect.value : "ALL";

    tbody.innerHTML = "";
    students.forEach(function (student) {
      const cleanStudentId = stripDashes(student.id);
      if (searchTerm && !(student.name.toLowerCase().includes(searchTerm) || cleanStudentId.toLowerCase().includes(searchTerm))) {
        return;
      }

      const applicable = getApplicableDepartmentFeesForStudent(student);
      const paidCount = applicable.filter(function (fee) {
        const rec = getOrCreatePaymentRecord(cleanStudentId, fee.name);
        return String(rec.status).toLowerCase() === "paid";
      }).length;
      const cleared = applicable.length === 0 || paidCount === applicable.length;
      const clearanceLabel = cleared ? "Cleared" : "Not Cleared";

      if (statusFilter !== "ALL" && clearanceLabel !== statusFilter) return;

      const tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" + cleanStudentId + "</td>" +
        "<td>" + student.name + "</td>" +
        "<td>" + student.year + "</td>" +
        "<td>" + paidCount + " / " + applicable.length + "</td>" +
        '<td><span class="badge ' + (cleared ? "badge-cleared" : "badge-pending") + '">' + clearanceLabel + "</span></td>";
      tbody.appendChild(tr);
    });
  }

  function renderPostedFeesManageList() {
    const listEl = document.getElementById("postedFeesManageList");
    if (!listEl) return;

    listEl.innerHTML = "";
    if (!departmentFees.length) {
      listEl.innerHTML = '<div class="empty-state-banner" role="status"><p><strong>No department fees posted yet.</strong> Use the form below to create one.</p></div>';
      return;
    }

    departmentFees.forEach(function (fee, idx) {
      const item = document.createElement("div");
      item.className = "added-fee-item";
      item.innerHTML =
        '<div class="added-fee-info">' +
          "<strong>" + fee.name + "</strong>" +
          "<span>Amount: ₱" + Number(fee.amount).toFixed(2) +
          " | Target: " + (fee.target || "ALL") +
          " | Due: " + (fee.dueDate || "Not set") + "</span>" +
        "</div>" +
        '<button type="button" class="remove-fee-btn" data-dept-fee-index="' + idx + '">Remove Fee</button>';
      listEl.appendChild(item);
    });

    listEl.querySelectorAll(".remove-fee-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const idx = Number(btn.getAttribute("data-dept-fee-index"));
        if (idx >= 0 && idx < departmentFees.length) {
          departmentFees.splice(idx, 1);
          refreshTreasurerUI();
        }
      });
    });
  }

  function refreshTreasurerUI() {
    saveTreasurerState();
    const statEl = document.getElementById("statFeeCount");
    if (statEl) statEl.textContent = String(departmentFees.length);
    renderPostedFeesManageList();
    renderPaymentTable();
    renderClearanceTable();
    renderStudentPortalViews();
  }

  const postFeeForm = document.getElementById("postFeeForm");
  const treasurerFeeError = document.getElementById("fee-form-error");
  if (postFeeForm) {
    postFeeForm.addEventListener("submit", function (event) {
      event.preventDefault();
      toggleError(treasurerFeeError, "");

      const descEl = document.getElementById("fee-description");
      const amountEl = document.getElementById("fee-amount");
      const deadlineEl = document.getElementById("fee-deadline");
      const targetEl = document.getElementById("feeTarget");

      const desc = descEl ? descEl.value.trim() : "";
      const amount = amountEl ? Number(amountEl.value) : NaN;
      const dueDate = deadlineEl ? deadlineEl.value : "";
      const target = targetEl ? targetEl.value : "ALL";

      if (!desc) {
        toggleError(treasurerFeeError, "Please enter a fee description.");
        if (descEl) descEl.focus();
        return;
      }
      if (isNaN(amount) || amount <= 0) {
        toggleError(treasurerFeeError, "Please enter a valid amount greater than 0.");
        if (amountEl) amountEl.focus();
        return;
      }

      departmentFees.push({
        name: desc,
        amount: amount,
        target: target,
        dueDate: dueDate
      });

      refreshTreasurerUI();
      postFeeForm.reset();
    });
  }

  ["studentSearch", "yearFilter", "statusFilter"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) {
      const evt = el.tagName === "INPUT" ? "input" : "change";
      el.addEventListener(evt, renderPaymentTable);
    }
  });

  ["clearanceSearch", "clearanceStatusFilter"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) {
      const evt = el.tagName === "INPUT" ? "input" : "change";
      el.addEventListener(evt, renderClearanceTable);
    }
  });

  refreshTreasurerUI();
});