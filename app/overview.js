document.addEventListener('DOMContentLoaded', () => {
  // =========================================================
  // 1. SAMPLE DATA (Replace with Firebase / Database API later)
  // =========================================================
  let departmentFees = [
    { id: 'FEE-01', name: 'ICS Organization Fee', amount: 150.00, target: 'ALL', datePosted: '2026-08-15' },
    { id: 'FEE-02', name: 'ICS Intramurals Jersey', amount: 350.00, target: 'ALL', datePosted: '2026-09-01' },
    { id: 'FEE-03', name: 'Capstone Defense Fee', amount: 500.00, target: '4th Year', datePosted: '2026-10-10' }
  ];

  let students = [
    { id: '2023-00142', name: 'Juan Dela Cruz', year: '4th Year' },
    { id: '2024-00518', name: 'Maria Clara Santos', year: '3rd Year' },
    { id: '2025-00891', name: 'Jose Rizalino', year: '2nd Year' },
    { id: '2026-01104', name: 'Gabriela Silang', year: '1st Year' }
  ];

  let paymentRecords = [
    { recordId: 'REC-1', studentId: '2023-00142', feeId: 'FEE-01', status: 'Paid' },
    { recordId: 'REC-2', studentId: '2023-00142', feeId: 'FEE-02', status: 'Paid' },
    { recordId: 'REC-3', studentId: '2023-00142', feeId: 'FEE-03', status: 'Paid' },
    { recordId: 'REC-4', studentId: '2024-00518', feeId: 'FEE-01', status: 'Paid' },
    { recordId: 'REC-5', studentId: '2024-00518', feeId: 'FEE-02', status: 'Unpaid' },
    { recordId: 'REC-6', studentId: '2025-00891', feeId: 'FEE-01', status: 'Unpaid' },
    { recordId: 'REC-7', studentId: '2025-00891', feeId: 'FEE-02', status: 'Unpaid' },
    { recordId: 'REC-8', studentId: '2026-01104', feeId: 'FEE-01', status: 'Paid' },
    { recordId: 'REC-9', studentId: '2026-01104', feeId: 'FEE-02', status: 'Paid' }
  ];

  // =========================================================
  // 2. UPPER-LEFT HAMBURGER & SIDEBAR NAVIGATION
  // =========================================================
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const sidebar = document.getElementById('sidebar');
  const navItems = document.querySelectorAll('.nav-item');
  const viewSections = document.querySelectorAll('.view-section');

  hamburgerBtn.addEventListener('click', () => {
    const isOpen = sidebar.classList.toggle('open');
    hamburgerBtn.setAttribute('aria-expanded', isOpen);
  });

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');

      const targetId = item.getAttribute('data-target');
      viewSections.forEach(section => {
        section.classList.toggle('active', section.id === targetId);
      });
    });
  });

  // =========================================================
  // 3. UPPER-RIGHT "MY ACCOUNT" DROPDOWN & LOGOUT
  // =========================================================
  const accountDropdown = document.getElementById('accountDropdown');
  const accountBtn = document.getElementById('accountBtn');
  const logoutBtn = document.getElementById('logoutBtn');

  accountBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = accountDropdown.classList.toggle('open');
    accountBtn.setAttribute('aria-expanded', isOpen);
  });

  document.addEventListener('click', (e) => {
    if (!accountDropdown.contains(e.target)) {
      accountDropdown.classList.remove('open');
      accountBtn.setAttribute('aria-expanded', 'false');
    }
  });

  logoutBtn.addEventListener('click', () => {
    window.location.href = 'index.html';
  });

  // =========================================================
  // 4. LAST LOGIN TIMESTAMP DISPLAY
  // =========================================================
  function loadLastLogin() {
  const dateElement = document.getElementById('lastLoginDate');
  const timeElement = document.getElementById('lastLoginTime');

  // Ensure a session timestamp exists even if overview.html is opened directly
  if (!localStorage.getItem('spots_current_session')) {
    localStorage.setItem('spots_current_session', new Date().toISOString());
  }

  const savedLastLogin = localStorage.getItem('spots_last_login');

  if (savedLastLogin) {
    const loginDate = new Date(savedLastLogin);

    // Format Date (e.g., "November 30, 2026")
    dateElement.textContent = loginDate.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

    // Format Time (e.g., "5:47 AM")
    timeElement.textContent = loginDate.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  } else {
    // Shown only on the very first login ever
    dateElement.textContent = 'First Login';
    timeElement.textContent = 'Current Session';
  }
}

  // =========================================================
  // 5. US1: SEARCH, FILTER & UPDATE FEE STATUS (PAID/UNPAID)
  // =========================================================
  function renderPaymentTable() {
    const tbody = document.getElementById('paymentTableBody');
    const searchTerm = document.getElementById('studentSearch').value.toLowerCase();
    const yearFilter = document.getElementById('yearFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;

    tbody.innerHTML = '';

    paymentRecords.forEach(record => {
      const student = students.find(s => s.id === record.studentId);
      const fee = departmentFees.find(f => f.id === record.feeId);
      if (!student || !fee) return;

      const matchesSearch =
        student.name.toLowerCase().includes(searchTerm) ||
        student.id.toLowerCase().includes(searchTerm);
      const matchesYear = yearFilter === 'ALL' || student.year === yearFilter;
      const matchesStatus = statusFilter === 'ALL' || record.status === statusFilter;

      if (matchesSearch && matchesYear && matchesStatus) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${student.id}</td>
          <td>${student.name}</td>
          <td>${student.year}</td>
          <td>${fee.name}</td>
          <td>₱${fee.amount.toFixed(2)}</td>
          <td>
            <select class="status-select ${record.status.toLowerCase()}" data-record-id="${record.recordId}">
              <option value="Paid" ${record.status === 'Paid' ? 'selected' : ''}>Paid</option>
              <option value="Unpaid" ${record.status === 'Unpaid' ? 'selected' : ''}>Unpaid</option>
            </select>
          </td>
        `;
        tbody.appendChild(tr);
      }
    });

    document.querySelectorAll('.status-select').forEach(select => {
      select.addEventListener('change', (e) => {
        const recId = e.target.getAttribute('data-record-id');
        updatePaymentStatus(recId, e.target.value);
      });
    });
  }

  function updatePaymentStatus(recordId, newStatus) {
    const record = paymentRecords.find(r => r.recordId === recordId);
    if (record) {
      record.status = newStatus;
      renderPaymentTable();
      renderClearanceTable(); // Automatically refreshes US3 clearance status
    }
  }

  // =========================================================
  // 6. US2: POST DEPARTMENT OR YEAR-LEVEL FEES
  // =========================================================
  document.getElementById('postFeeForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('feeName').value.trim();
    const amount = parseFloat(document.getElementById('feeAmount').value);
    const target = document.getElementById('feeTarget').value;
    const today = new Date().toISOString().split('T')[0];

    const newFeeId = `FEE-0${departmentFees.length + 1}`;
    departmentFees.push({ id: newFeeId, name, amount, target, datePosted: today });

    // Bill applicable students automatically as 'Unpaid'
    students.forEach(student => {
      if (target === 'ALL' || student.year === target) {
        paymentRecords.push({
          recordId: `REC-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          studentId: student.id,
          feeId: newFeeId,
          status: 'Unpaid'
        });
      }
    });

    e.target.reset();
    updateDashboardStats();
    renderPostedFeesTable();
    renderPaymentTable();
    renderClearanceTable();
    alert(`"${name}" has been posted and billed to ${target === 'ALL' ? 'All ICS Students' : target}.`);
  });

  function renderPostedFeesTable() {
    const tbody = document.getElementById('postedFeesTableBody');
    tbody.innerHTML = departmentFees.map(fee => `
      <tr>
        <td>${fee.id}</td>
        <td>${fee.name}</td>
        <td>₱${fee.amount.toFixed(2)}</td>
        <td>${fee.target === 'ALL' ? 'All ICS Students' : fee.target}</td>
        <td>${fee.datePosted}</td>
      </tr>
    `).join('');
  }

  // =========================================================
  // 7. US3: REAL-TIME STUDENT CLEARANCE LIST
  // =========================================================
  function renderClearanceTable() {
    const tbody = document.getElementById('clearanceTableBody');
    const searchTerm = document.getElementById('clearanceSearch').value.toLowerCase();
    const clearanceFilter = document.getElementById('clearanceStatusFilter').value;

    tbody.innerHTML = '';

    students.forEach(student => {
      const matchesSearch =
        student.name.toLowerCase().includes(searchTerm) ||
        student.id.toLowerCase().includes(searchTerm);
      if (!matchesSearch) return;

      const studentRecords = paymentRecords.filter(r => r.studentId === student.id);
      const totalRequired = studentRecords.length;
      const totalPaid = studentRecords.filter(r => r.status === 'Paid').length;
      const isCleared = totalRequired > 0 && totalPaid === totalRequired;
      const statusLabel = isCleared ? 'Cleared' : 'Not Cleared';

      if (clearanceFilter !== 'ALL' && statusLabel !== clearanceFilter) return;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${student.id}</td>
        <td>${student.name}</td>
        <td>${student.year}</td>
        <td>${totalPaid} / ${totalRequired} Paid</td>
        <td>
          <span class="badge ${isCleared ? 'badge-cleared' : 'badge-pending'}">
            ${statusLabel}
          </span>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  function updateDashboardStats() {
    document.getElementById('statFeeCount').textContent = departmentFees.length;
  }

  // =========================================================
  // 8. FILTER EVENT LISTENERS & INITIALIZATION
  // =========================================================
  document.getElementById('studentSearch').addEventListener('input', renderPaymentTable);
  document.getElementById('yearFilter').addEventListener('change', renderPaymentTable);
  document.getElementById('statusFilter').addEventListener('change', renderPaymentTable);
  document.getElementById('clearanceSearch').addEventListener('input', renderClearanceTable);
  document.getElementById('clearanceStatusFilter').addEventListener('change', renderClearanceTable);

  loadLastLogin();
  updateDashboardStats();
  renderPostedFeesTable();
  renderPaymentTable();
  renderClearanceTable();

  
});

