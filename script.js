document.addEventListener("DOMContentLoaded", function () {
  const STORAGE_KEY = "spots_school_wide_fees";
  const PAYMENTS_KEY = "spots_fee_payments";
  const LAST_LOGIN_KEY = "spots_last_login";
  const BASE_SCHOOL_FEES = 0;
  const DEPT_FEES = 3;
  const SEMESTER = "1st Semester A.Y. 2026-2027";
  const DEPT_STUDENT_COUNTS = { ICS: 300, IBM: 300, ITE: 300, ALL: 900 };

  const STUDENTS_LIST = [
    { name: "LEYSON, KLAIRE MARIE", id: "20250000", yearSection: "2nd Year - BSIT", department: "ICS" },
    { name: "DELA CRUZ, MARCO ANTONIO", id: "20250001", yearSection: "2nd Year - BSCS", department: "ICS" },
    { name: "REYES, HANNAH MAE", id: "20250002", yearSection: "2nd Year - BSBA", department: "IBM" },
    { name: "SANTOS, JOSHUA PAUL", id: "20250003", yearSection: "2nd Year - BSED", department: "ITE" }
  ];

  const STUDENT = STUDENTS_LIST[0];

  // Shared localStorage helpers
  function readJsonArray(key) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getSavedFees() { return readJsonArray(STORAGE_KEY); }
  function getSavedPayments() { return readJsonArray(PAYMENTS_KEY); }

  function saveFee(fee) {
    const fees = getSavedFees();
    fees.push(fee);
    writeJson(STORAGE_KEY, fees);
  }

  function deleteFeeAtIndex(index) {
    const fees = getSavedFees();
    if (index >= 0 && index < fees.length) {
      fees.splice(index, 1);
      writeJson(STORAGE_KEY, fees);
    }
  }

  function getFeeKey(fee, idx) {
    return fee.createdAt || ((fee.feeDescription || "School-Wide Fee") + "_" + idx);
  }

  function getFeePaymentRecord(studentId, feeKey) {
    return getSavedPayments().find(function (p) {
      return p.studentId === studentId && p.feeKey === feeKey;
    });
  }

  function updateFeePaymentStatusForStudent(studentId, feeKey, nextStatus) {
    const payments = getSavedPayments();
    const isPaid = String(nextStatus).toUpperCase() === "PAID";
    const now = new Date();
    const record = {
      studentId: studentId,
      feeKey: feeKey,
      status: isPaid ? "PAID" : "UNPAID",
      datePaid: isPaid ? now.toLocaleDateString("en-CA") : "-",
      timePaid: isPaid ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "-"
    };

    const idx = payments.findIndex(function (p) {
      return p.studentId === studentId && p.feeKey === feeKey;
    });
    if (idx >= 0) payments[idx] = record;
    else payments.push(record);
    writeJson(PAYMENTS_KEY, payments);
  }

  // Scope and filter helpers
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

  // Current login display & storage on load (app.html & overview.html)
  const lastLoginDateEl = document.getElementById("last-login-date");
  const lastLoginTimeEl = document.getElementById("last-login-time");
  if (lastLoginDateEl || lastLoginTimeEl) {
    const now = new Date();
    const currentLogin = {
      date: now.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
      time: now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    };
    writeJson(LAST_LOGIN_KEY, currentLogin);
    if (lastLoginDateEl) lastLoginDateEl.textContent = currentLogin.date;
    if (lastLoginTimeEl) lastLoginTimeEl.textContent = currentLogin.time;
  }

  // Navigation & account dropdown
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
    accountBtn.addEventListener("click", function () {
      const nextHidden = !accountDropdown.hidden;
      accountDropdown.hidden = nextHidden;
      accountBtn.setAttribute("aria-expanded", String(!nextHidden));
    });
  }

  if (logoutLink) {
    logoutLink.addEventListener("click", function () { sessionStorage.clear(); });
  }

  // Student profile & overview summary
  const savedFees = getSavedFees();
  const studentApplicableFees = savedFees.filter(function (fee) {
    return feeAppliesToStudent(fee.departmentScope, STUDENT.department);
  });
  const totalSchoolFees = BASE_SCHOOL_FEES + studentApplicableFees.length;
  const hasUnpaid = studentApplicableFees.some(function (fee, idx) {
    const payment = getFeePaymentRecord(STUDENT.id, getFeeKey(fee, idx));
    return !(payment && payment.status === "PAID");
  });

  const textMap = {
    "student-name": STUDENT.name,
    "student-id": STUDENT.id,
    "student-year-section": STUDENT.yearSection,
    "current-semester": SEMESTER,
    "school-fees-count": String(totalSchoolFees),
    "department-fees-count": String(DEPT_FEES),
    "clearance-status": hasUnpaid ? "Not Cleared" : "Cleared",
    "announcement-text": "Welcome to SPOT System! You currently have " + totalSchoolFees +
      " school fees and " + DEPT_FEES + " department fees for " + SEMESTER + "."
  };

  Object.keys(textMap).forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.textContent = textMap[id];
  });

  // Dynamic school-wide fee rows on app.html
  const schoolFeesBody = document.getElementById("school-fees-body");
  if (schoolFeesBody) {
    schoolFeesBody.innerHTML = "";
    studentApplicableFees.forEach(function (fee, idx) {
      const feeName = fee.feeDescription || "School-Wide Fee";
      const amount = fee.feeAmount !== undefined ? "₱ " + fee.feeAmount : "₱ 0";
      const payment = getFeePaymentRecord(STUDENT.id, getFeeKey(fee, idx));
      const isPaid = payment && payment.status === "PAID";

      const row = document.createElement("tr");
      row.innerHTML =
        "<td>" + feeName + "</td>" +
        "<td>" + amount + "</td>" +
        "<td>" + (isPaid && payment.datePaid ? payment.datePaid : "-") + "</td>" +
        "<td>" + (isPaid && payment.timePaid ? payment.timePaid : "-") + "</td>" +
        '<td><span class="status-badge ' + (isPaid ? "status-paid" : "status-unpaid") + '">' +
          (isPaid ? "PAID" : "UNPAID") + "</span></td>" +
        "<td>" + (isPaid ? '<button type="button" class="view-receipt-btn">View</button>' : "-") + "</td>";
      schoolFeesBody.appendChild(row);
    });
  }

  // Clearance banner on app.html
  const banner = document.getElementById("clearance-banner");
  const bannerLabel = document.getElementById("clearance-banner-label");
  const bannerDetail = document.getElementById("clearance-banner-detail");
  if (banner && bannerLabel) {
    const unpaidRows = Array.from(document.querySelectorAll("#school-fees-body tr, #department-fees-body tr"))
      .filter(function (row) {
        const badge = row.querySelector(".status-badge");
        return badge && badge.textContent.trim().toUpperCase() === "UNPAID";
      }).length;

    const cleared = unpaidRows === 0;
    banner.classList.toggle("clearance-paid", cleared);
    banner.classList.toggle("clearance-unpaid", !cleared);
    bannerLabel.textContent = cleared ? "CLEARED" : "NOT CLEARED";
    if (bannerDetail) {
      bannerDetail.textContent = cleared
        ? "All school-wide and department fees have been settled."
        : "You currently have " + unpaidRows + " unpaid fee(s) remaining.";
    }
  }

  // Admin overview & manageable fee list
  const overviewFilter = document.getElementById("overview-dept-filter");
  const overviewReset = document.getElementById("overview-reset-filter-btn");
  const manageFilter = document.getElementById("manage-dept-filter");
  const manageReset = document.getElementById("manage-reset-filter-btn");
  const feeBreakdownList = document.getElementById("fee-breakdown-list");
  const postedFeesManageList = document.getElementById("posted-fees-manage-list");

  function getFilterVal(selectEl) { return selectEl ? normalizeScope(selectEl.value) : "ALL"; }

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
        '<button type="button" class="remove-fee-btn" data-index="' + item.i + '">Delete</button>';
      postedFeesManageList.appendChild(box);
    });

    postedFeesManageList.querySelectorAll(".remove-fee-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        deleteFeeAtIndex(Number(btn.getAttribute("data-index")));
        const updated = getSavedFees();
        renderManageableFees(updated);
        renderAdminOverview(updated);
      });
    });
  }

  function refreshAdminViews() {
    const fees = getSavedFees();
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

  // Add school-wide fee form
  const form = document.getElementById("school-wide-fee-form");
  const errorEl = document.getElementById("fee-form-error");
  const resetBtn = document.getElementById("delete-form");

  function toggleError(el, msg) {
    if (!el) return;
    el.textContent = msg || "";
    el.hidden = !msg;
  }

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
      form.reset();
      alert("School-wide fee added! Open or refresh the student or admin overview pages to see it.");
    });
  }

  if (resetBtn) resetBtn.addEventListener("click", function () { toggleError(errorEl, ""); });

  // Student lookup & payment status toggle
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
    const clearanceBadgeClass = isCleared ? "status-paid" : "status-unpaid";
    const clearanceText = isCleared
      ? "Cleared in School-Wide Fees"
      : "Not Yet Cleared in School-Wide Fees (" + unpaidCount + " remaining fee" + (unpaidCount > 1 ? "s" : "") + ")";

    lookupResult.innerHTML =
      '<div class="student-match-card">' +
        "<p><strong>Student Name:</strong> " + student.name + "</p>" +
        "<p><strong>Student ID:</strong> " + student.id + "</p>" +
        "<p><strong>Department:</strong> " + dept + "</p>" +
        "<p><strong>Year &amp; Section:</strong> " + student.yearSection + "</p>" +
        '<p><strong>Clearance Status:</strong> <span class="status-badge ' + clearanceBadgeClass + '">' + clearanceText + "</span></p>" +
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
      if (lookupResult) {
        lookupResult.hidden = true;
        lookupResult.innerHTML = "";
      }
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
      const enteredId = idInput ? idInput.value.trim() : "";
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
        return s.id === enteredId && normalizeScope(s.department) === selectedDept;
      });
      if (!match) {
        toggleError(lookupError, 'No student found with ID "' + enteredId + '" in department ' + selectedDept + ".");
        if (lookupResult) lookupResult.hidden = true;
        return;
      }

      renderStudentLookup(match, selectedDept);
    });
  }

  // Receipt modal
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
});