document.addEventListener("DOMContentLoaded", function () {
  const menuToggleBtn = document.getElementById("menu-toggle-btn");
  const sideNav = document.getElementById("side-nav");
  const accountToggleBtn = document.getElementById("account-toggle-btn");
  const accountDropdown = document.getElementById("account-dropdown");

  const currentSemesterEl = document.getElementById("current-semester");
  const schoolFeesCountEl = document.getElementById("school-fees-count");
  const departmentFeesCountEl = document.getElementById("department-fees-count");
  const clearanceStatusEl = document.getElementById("clearance-status");
  const announcementTextEl = document.getElementById("announcement-text");
  const logoutLink = document.getElementById("logout-link");

  const studentNameEl = document.getElementById("student-name");
  const studentIdEl = document.getElementById("student-id");
  const studentYearSectionEl = document.getElementById("student-year-section");

  const receiptSection = document.getElementById("receipt-section");
  const receiptDetailsEl = document.getElementById("receipt-details");
  const printReceiptBtn = document.getElementById("print-receipt-btn");
  const printStatusMsg = document.getElementById("print-status-msg");
  const closeReceiptBtn = document.getElementById("close-receipt-btn");
  const viewReceiptBtns = document.querySelectorAll(".view-receipt-btn");

  if (menuToggleBtn && sideNav) {
    menuToggleBtn.addEventListener("click", function () {
      const isOpen = sideNav.classList.toggle("open");
      menuToggleBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  if (accountToggleBtn && accountDropdown) {
    accountToggleBtn.addEventListener("click", function () {
      const isNowHidden = !accountDropdown.hidden;
      accountDropdown.hidden = isNowHidden;
      accountToggleBtn.setAttribute("aria-expanded", String(!isNowHidden));
    });
  }

  const studentProfile = {
    name: "LEYSON, KLAIRE MARIE",
    id: "20250000",
    yearSection: "2nd Year - BSIT"
  };

  if (studentNameEl) {
    studentNameEl.textContent = studentProfile.name;
  }

  if (studentIdEl) {
    studentIdEl.textContent = studentProfile.id;
  }

  if (studentYearSectionEl) {
    studentYearSectionEl.textContent = studentProfile.yearSection;
  }

  const semesterName = "1st Semester";
  const academicYear = "A.Y. 2026-2027";
  const schoolFeesCount = 2;
  const departmentFeesCount = 3;
  const isCleared = false;

  if (currentSemesterEl) {
    currentSemesterEl.textContent = semesterName + " " + academicYear;
  }

  if (schoolFeesCountEl) {
    schoolFeesCountEl.textContent = String(schoolFeesCount);
  }

  if (departmentFeesCountEl) {
    departmentFeesCountEl.textContent = String(departmentFeesCount);
  }

  if (clearanceStatusEl) {
    if (isCleared) {
      clearanceStatusEl.textContent = "Cleared";
    } else {
      clearanceStatusEl.textContent = "Not Cleared";
    }
  }

  if (announcementTextEl) {
    announcementTextEl.textContent =
      "Welcome to SPOT System! You currently have " +
      schoolFeesCount +
      " school fees and " +
      departmentFeesCount +
      " department fees for " +
      semesterName +
      " " +
      academicYear +
      ".";
  }

  if (receiptSection && receiptDetailsEl) {
    viewReceiptBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const row = btn.closest("tr");
        if (!row) {
          return;
        }

        const cells = row.querySelectorAll("td");
        const feeName = cells[0] ? cells[0].textContent.trim() : "";
        const amount = cells[1] ? cells[1].textContent.trim() : "";
        const datePaid = cells[2] ? cells[2].textContent.trim() : "";
        const timePaid = cells[3] ? cells[3].textContent.trim() : "";
        const status = cells[4] ? cells[4].textContent.trim() : "";

        receiptDetailsEl.innerHTML =
          "<p><strong>Student:</strong> " + studentProfile.name + "</p>" +
          "<p><strong>ID:</strong> " + studentProfile.id + "</p>" +
          "<p><strong>Fee:</strong> " + feeName + "</p>" +
          "<p><strong>Amount:</strong> " + amount + "</p>" +
          "<p><strong>Date Paid:</strong> " + datePaid + "</p>" +
          "<p><strong>Time Paid:</strong> " + timePaid + "</p>" +
          "<p><strong>Status:</strong> " + status + "</p>";

        if (printStatusMsg) {
          printStatusMsg.hidden = true;
          printStatusMsg.textContent = "";
        }

        receiptSection.hidden = false;
      });
    });
  }

  if (printReceiptBtn && printStatusMsg) {
    printReceiptBtn.addEventListener("click", function () {
      printStatusMsg.textContent = "Printing is not available in this prototype.";
      printStatusMsg.hidden = false;
    });
  }

  if (closeReceiptBtn && receiptSection) {
    closeReceiptBtn.addEventListener("click", function () {
      if (printStatusMsg) {
        printStatusMsg.hidden = true;
        printStatusMsg.textContent = "";
      }
      receiptSection.hidden = true;
    });
  }

  if (logoutLink) {
    logoutLink.addEventListener("click", function () {
      localStorage.clear();
      sessionStorage.clear();
    });
  }
});