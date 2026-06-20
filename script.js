const USERS_KEY = "hrPortalUsers";
const LEAVES_KEY = "hrPortalLeaves";
const SESSION_KEY = "hrPortalSession";

const sampleUsers = [
  { id: 0, name: "HR Manager", email: "hr@company.com", password: "hr123", role: "hr" },
  { id: 1, name: "John Smith", email: "john@company.com", password: "john123", role: "employee" },
  { id: 2, name: "Sarah Johnson", email: "sarah@company.com", password: "sarah123", role: "employee" },
  { id: 3, name: "Michael Brown", email: "michael@company.com", password: "michael123", role: "employee" },
  { id: 4, name: "Emma Wilson", email: "emma@company.com", password: "emma123", role: "employee" },
  { id: 5, name: "David Miller", email: "david@company.com", password: "david123", role: "employee" }
];

const sampleLeaves = [
  {
    id: 1001,
    employeeId: 1,
    employeeName: "John Smith",
    leaveType: "Casual Leave",
    startDate: "2026-06-15",
    endDate: "2026-06-18",
    reason: "Family Function",
    appliedDate: "2026-06-10",
    status: "Pending"
  },
  {
    id: 1002,
    employeeId: 2,
    employeeName: "Sarah Johnson",
    leaveType: "Sick Leave",
    startDate: "2026-06-20",
    endDate: "2026-06-21",
    reason: "Medical appointment",
    appliedDate: "2026-06-12",
    status: "Approved"
  },
  {
    id: 1003,
    employeeId: 3,
    employeeName: "Michael Brown",
    leaveType: "Annual Leave",
    startDate: "2026-07-01",
    endDate: "2026-07-05",
    reason: "Vacation",
    appliedDate: "2026-06-14",
    status: "Pending"
  },
  {
    id: 1004,
    employeeId: 4,
    employeeName: "Emma Wilson",
    leaveType: "Emergency Leave",
    startDate: "2026-06-17",
    endDate: "2026-06-17",
    reason: "Urgent family matter",
    appliedDate: "2026-06-16",
    status: "Rejected"
  }
];

let users = [];
let leaves = [];
let currentUser = null;
let currentView = "dashboard";
let leaveChart = null;

// Static demo users are seeded into LocalStorage so the app keeps data across refreshes.
const loginPage = document.querySelector("#loginPage");
const appShell = document.querySelector("#appShell");
const loginForm = document.querySelector("#loginForm");
const loginEmail = document.querySelector("#loginEmail");
const loginPassword = document.querySelector("#loginPassword");
const loginError = document.querySelector("#loginError");
const mainNav = document.querySelector("#mainNav");
const viewRoot = document.querySelector("#viewRoot");
const pageTitle = document.querySelector("#pageTitle");
const pageEyebrow = document.querySelector("#pageEyebrow");
const roleLabel = document.querySelector("#roleLabel");
const currentUserName = document.querySelector("#currentUserName");
const currentUserEmail = document.querySelector("#currentUserEmail");
const logoutButton = document.querySelector("#logoutButton");
const sidebar = document.querySelector("#sidebar");
const sidebarToggle = document.querySelector("#sidebarToggle");
const toast = document.querySelector("#toast");

function seedData() {
  if (!localStorage.getItem(USERS_KEY)) {
    localStorage.setItem(USERS_KEY, JSON.stringify(sampleUsers));
  }
  if (!localStorage.getItem(LEAVES_KEY)) {
    localStorage.setItem(LEAVES_KEY, JSON.stringify(sampleLeaves));
  }
  users = JSON.parse(localStorage.getItem(USERS_KEY));
  leaves = JSON.parse(localStorage.getItem(LEAVES_KEY));
}

function saveLeaves() {
  localStorage.setItem(LEAVES_KEY, JSON.stringify(leaves));
}

function showToast(message, type = "info") {
  toast.textContent = message;
  toast.style.background = type === "error" ? "#b91c1c" : type === "success" ? "#15803d" : "#0f172a";
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function formatDate(dateValue) {
  return new Intl.DateTimeFormat("en", { year: "numeric", month: "short", day: "numeric" }).format(
    new Date(`${dateValue}T00:00:00`)
  );
}

function todayValue() {
  return new Date().toISOString().slice(0, 10);
}

function getEmployees() {
  return users.filter((user) => user.role === "employee");
}

function getCurrentUserLeaves() {
  return leaves.filter((leave) => leave.employeeId === currentUser.id);
}

function getStatusClass(status) {
  return `status-${status.toLowerCase()}`;
}

function setSession(user) {
  currentUser = { id: user.id, name: user.name, email: user.email, role: user.role };
  localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
}

function clearSession() {
  currentUser = null;
  localStorage.removeItem(SESSION_KEY);
}

function validateSession() {
  const savedSession = localStorage.getItem(SESSION_KEY);
  if (!savedSession) return false;

  try {
    const parsed = JSON.parse(savedSession);
    const matchingUser = users.find((user) => user.id === parsed.id && user.email === parsed.email);
    if (!matchingUser) return false;
    currentUser = { id: matchingUser.id, name: matchingUser.name, email: matchingUser.email, role: matchingUser.role };
    return true;
  } catch {
    clearSession();
    return false;
  }
}

function protectView(view) {
  const hrViews = ["dashboard", "employees", "leaveRequests"];
  const employeeViews = ["applyLeave", "myLeaves"];

  if (!currentUser) return null;
  if (currentUser.role === "hr") {
    return hrViews.includes(view) ? view : "dashboard";
  }
  return employeeViews.includes(view) ? view : "applyLeave";
}

function setRoute(view) {
  currentView = protectView(view);
  window.location.hash = currentView;
  renderApp();
}

function renderNav() {
  const links =
    currentUser.role === "hr"
      ? [
          ["dashboard", "Dashboard"],
          ["employees", "Employees"],
          ["leaveRequests", "Leave Requests"]
        ]
      : [
          ["applyLeave", "Apply Leave"],
          ["myLeaves", "My Leave Applications"]
        ];

  mainNav.innerHTML = "";
  links.forEach(([view, label]) => {
    const button = document.createElement("button");
    button.className = `nav-link ${currentView === view ? "active" : ""}`;
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => {
      setRoute(view);
      sidebar.classList.remove("open");
    });
    mainNav.append(button);
  });
}

function renderShell() {
  loginPage.classList.add("hidden");
  appShell.classList.remove("hidden");
  roleLabel.textContent = currentUser.role === "hr" ? "HR Dashboard" : "Employee Portal";
  currentUserName.textContent = currentUser.name;
  currentUserEmail.textContent = currentUser.email;
  renderNav();
}

function showLogin() {
  appShell.classList.add("hidden");
  loginPage.classList.remove("hidden");
  loginError.textContent = "";
}

function setPageMeta(title, eyebrow = "Leave Management") {
  pageTitle.textContent = title;
  pageEyebrow.textContent = eyebrow;
}

function metricCard(label, value) {
  return `
    <article class="metric">
      <span>${label}</span>
      <strong>${value}</strong>
    </article>
  `;
}

function renderHrDashboard() {
  setPageMeta("HR Dashboard", "Overview");
  const employees = getEmployees();
  const pending = leaves.filter((leave) => leave.status === "Pending").length;
  const approved = leaves.filter((leave) => leave.status === "Approved").length;
  const rejected = leaves.filter((leave) => leave.status === "Rejected").length;

  viewRoot.innerHTML = `
    <section class="metrics-grid">
      ${metricCard("Total Employees", employees.length)}
      ${metricCard("Total Leave Requests", leaves.length)}
      ${metricCard("Pending Requests", pending)}
      ${metricCard("Approved Requests", approved)}
      ${metricCard("Rejected Requests", rejected)}
    </section>
    <section class="chart-panel">
      <div class="card-title-row">
        <h2 class="section-title">Leave Request Status</h2>
      </div>
      <canvas id="leaveChart" height="110"></canvas>
    </section>
  `;

  renderLeaveChart([pending, approved, rejected]);
}

function renderLeaveChart(values) {
  const canvas = document.querySelector("#leaveChart");
  if (!canvas) return;

  if (leaveChart) {
    leaveChart.destroy();
    leaveChart = null;
  }

  if (!window.Chart) {
    const context = canvas.getContext("2d");
    context.fillStyle = "#64748b";
    context.font = "16px Arial";
    context.fillText("Chart.js is loading. Refresh if the chart does not appear.", 20, 40);
    return;
  }

  leaveChart = new Chart(canvas, {
    type: "doughnut",
    data: {
      labels: ["Pending", "Approved", "Rejected"],
      datasets: [
        {
          data: values,
          backgroundColor: ["#d97706", "#15803d", "#dc2626"],
          borderWidth: 0
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom"
        }
      }
    }
  });
}

function renderEmployeeHome() {
  setPageMeta("Apply Leave", "Employee");
  viewRoot.innerHTML = `
    <section class="welcome-panel">
      <h2>Welcome, ${currentUser.name}</h2>
      <p>${currentUser.email}</p>
    </section>
    <section class="panel">
      <div class="card-title-row">
        <h2 class="section-title">Apply Leave</h2>
      </div>
      <form id="leaveForm" class="form-grid">
        <label>
          Leave Type
          <select id="leaveType" required>
            <option value="">Select leave type</option>
            <option>Casual Leave</option>
            <option>Sick Leave</option>
            <option>Annual Leave</option>
            <option>Emergency Leave</option>
          </select>
        </label>
        <label>
          Start Date
          <input id="startDate" type="date" required />
        </label>
        <label>
          End Date
          <input id="endDate" type="date" required />
        </label>
        <label class="full-span">
          Reason
          <textarea id="reason" placeholder="Enter reason for leave" required></textarea>
        </label>
        <p id="leaveFormError" class="form-error full-span"></p>
        <button class="primary-button" type="submit">Submit Leave Request</button>
      </form>
    </section>
  `;

  document.querySelector("#leaveForm").addEventListener("submit", submitLeaveRequest);
}

function submitLeaveRequest(event) {
  event.preventDefault();
  const leaveType = document.querySelector("#leaveType").value;
  const startDate = document.querySelector("#startDate").value;
  const endDate = document.querySelector("#endDate").value;
  const reason = document.querySelector("#reason").value.trim();
  const error = document.querySelector("#leaveFormError");

  if (!leaveType || !startDate || !endDate || !reason) {
    error.textContent = "Please complete all leave fields.";
    return;
  }
  if (new Date(`${endDate}T00:00:00`) < new Date(`${startDate}T00:00:00`)) {
    error.textContent = "End date cannot be before start date.";
    return;
  }

  const nextId = leaves.length ? Math.max(...leaves.map((leave) => leave.id)) + 1 : 1001;
  leaves.push({
    id: nextId,
    employeeId: currentUser.id,
    employeeName: currentUser.name,
    leaveType,
    startDate,
    endDate,
    reason,
    appliedDate: todayValue(),
    status: "Pending"
  });
  saveLeaves();
  showToast("Leave request submitted successfully.", "success");
  setRoute("myLeaves");
}

function statusPill(status) {
  return `<span class="status-pill ${getStatusClass(status)}">${status}</span>`;
}

function renderMyLeaves() {
  setPageMeta("My Leave Applications", "Employee");
  const myLeaves = getCurrentUserLeaves();
  viewRoot.innerHTML = `
    <section class="welcome-panel">
      <h2>${currentUser.name}</h2>
      <p>${currentUser.email}</p>
    </section>
    <section class="panel">
      <div class="card-title-row">
        <h2 class="section-title">My Leave Applications</h2>
      </div>
      ${renderLeaveTable(myLeaves, false, true)}
    </section>
  `;
  bindEmployeeLeaveActions();
}

function renderEmployees() {
  setPageMeta("Employees", "HR");
  const employees = getEmployees();
  viewRoot.innerHTML = `
    <section class="panel">
      <div class="toolbar">
        <h2 class="section-title">Employee Management</h2>
        <input id="employeeSearch" class="search-input" type="search" placeholder="Search employee..." />
      </div>
      <div id="employeeTableRoot">${renderEmployeeTable(employees)}</div>
    </section>
  `;

  document.querySelector("#employeeSearch").addEventListener("input", (event) => {
    const query = event.target.value.toLowerCase();
    const filtered = employees.filter(
      (employee) => employee.name.toLowerCase().includes(query) || employee.email.toLowerCase().includes(query)
    );
    document.querySelector("#employeeTableRoot").innerHTML = renderEmployeeTable(filtered);
  });
}

function renderEmployeeTable(employeeRows) {
  if (!employeeRows.length) return `<div class="empty-state">No employees found.</div>`;

  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Employee ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          ${employeeRows
            .map(
              (employee) => `
                <tr>
                  <td>${employee.id}</td>
                  <td>${employee.name}</td>
                  <td>${employee.email}</td>
                  <td>${employee.role}</td>
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderLeaveRequests() {
  setPageMeta("Leave Requests", "HR");
  viewRoot.innerHTML = `
    <section class="panel">
      <div class="toolbar">
        <h2 class="section-title">Leave Request Management</h2>
        <div class="toolbar-actions">
          <input id="leaveSearch" class="search-input" type="search" placeholder="Search leave requests..." />
          <select id="statusFilter">
            <option value="All">All Status</option>
            <option>Pending</option>
            <option>Approved</option>
            <option>Rejected</option>
          </select>
          <button id="exportCsv" class="secondary-button" type="button">Export CSV</button>
        </div>
      </div>
      <div id="leaveTableRoot">${renderLeaveTable(leaves, true, false)}</div>
    </section>
  `;

  document.querySelector("#leaveSearch").addEventListener("input", updateLeaveRequestTable);
  document.querySelector("#statusFilter").addEventListener("change", updateLeaveRequestTable);
  document.querySelector("#exportCsv").addEventListener("click", exportLeaveCsv);
  bindApprovalActions();
}

function getFilteredLeaves() {
  const search = document.querySelector("#leaveSearch")?.value.toLowerCase() || "";
  const status = document.querySelector("#statusFilter")?.value || "All";
  return leaves.filter((leave) => {
    const matchesStatus = status === "All" || leave.status === status;
    const matchesSearch =
      leave.employeeName.toLowerCase().includes(search) ||
      leave.leaveType.toLowerCase().includes(search) ||
      leave.reason.toLowerCase().includes(search);
    return matchesStatus && matchesSearch;
  });
}

function updateLeaveRequestTable() {
  document.querySelector("#leaveTableRoot").innerHTML = renderLeaveTable(getFilteredLeaves(), true, false);
  bindApprovalActions();
}

function renderLeaveTable(leaveRows, includeEmployeeAndActions, includeEmployeeControls = false) {
  if (!leaveRows.length) return `<div class="empty-state">No leave requests found.</div>`;

  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Leave ID</th>
            ${includeEmployeeAndActions ? "<th>Employee Name</th>" : ""}
            <th>Leave Type</th>
            <th>Start Date</th>
            <th>End Date</th>
            <th>Reason</th>
            ${includeEmployeeAndActions ? "" : "<th>Applied Date</th>"}
            <th>Status</th>
            ${includeEmployeeAndActions || includeEmployeeControls ? "<th>Actions</th>" : ""}
          </tr>
        </thead>
        <tbody>
          ${leaveRows
            .map(
              (leave) => `
                <tr>
                  <td>${leave.id}</td>
                  ${includeEmployeeAndActions ? `<td>${leave.employeeName}</td>` : ""}
                  <td>${leave.leaveType}</td>
                  <td>${formatDate(leave.startDate)}</td>
                  <td>${formatDate(leave.endDate)}</td>
                  <td>${leave.reason}</td>
                  ${includeEmployeeAndActions ? "" : `<td>${formatDate(leave.appliedDate)}</td>`}
                  <td>${statusPill(leave.status)}</td>
                  ${
                    includeEmployeeAndActions
                      ? `<td>
                          <div class="status-actions">
                            <button class="approve-button" data-action="Approved" data-id="${leave.id}" type="button" ${
                              leave.status === "Approved" ? "disabled" : ""
                            }>Approve</button>
                            <button class="reject-button" data-action="Rejected" data-id="${leave.id}" type="button" ${
                              leave.status === "Rejected" ? "disabled" : ""
                            }>Reject</button>
                            <button class="delete-button" data-delete-id="${leave.id}" type="button">Delete</button>
                          </div>
                        </td>`
                      : ""
                  }
                  ${
                    includeEmployeeControls
                      ? `<td>
                          <div class="status-actions">
                            <button class="delete-button" data-cancel-id="${leave.id}" type="button" ${
                              leave.status !== "Pending" ? "disabled" : ""
                            }>Cancel</button>
                          </div>
                        </td>`
                      : ""
                  }
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function bindApprovalActions() {
  document.querySelectorAll("[data-action][data-id]").forEach((button) => {
    button.addEventListener("click", () => {
      updateLeaveStatus(Number(button.dataset.id), button.dataset.action);
    });
  });
  document.querySelectorAll("[data-delete-id]").forEach((button) => {
    button.addEventListener("click", () => {
      deleteLeaveRequest(Number(button.dataset.deleteId), true);
    });
  });
}

function bindEmployeeLeaveActions() {
  document.querySelectorAll("[data-cancel-id]").forEach((button) => {
    button.addEventListener("click", () => {
      deleteLeaveRequest(Number(button.dataset.cancelId), false);
    });
  });
}

function updateLeaveStatus(id, status) {
  leaves = leaves.map((leave) => (leave.id === id ? { ...leave, status } : leave));
  saveLeaves();
  showToast(`Leave request ${status.toLowerCase()}.`, "success");
  updateLeaveRequestTable();
}

function deleteLeaveRequest(id, isHrAction) {
  const leave = leaves.find((item) => item.id === id);
  if (!leave) {
    showToast("Leave request was not found.", "error");
    return;
  }

  if (!isHrAction && (leave.employeeId !== currentUser.id || leave.status !== "Pending")) {
    showToast("Only your pending requests can be cancelled.", "error");
    return;
  }

  leaves = leaves.filter((item) => item.id !== id);
  saveLeaves();
  showToast(isHrAction ? "Leave request deleted." : "Pending leave request cancelled.", "success");

  if (isHrAction) {
    updateLeaveRequestTable();
    return;
  }
  renderMyLeaves();
}

function exportLeaveCsv() {
  const rows = getFilteredLeaves();
  const headers = ["Leave ID", "Employee Name", "Leave Type", "Start Date", "End Date", "Reason", "Applied Date", "Status"];
  const csvRows = [
    headers,
    ...rows.map((leave) => [
      leave.id,
      leave.employeeName,
      leave.leaveType,
      leave.startDate,
      leave.endDate,
      leave.reason,
      leave.appliedDate,
      leave.status
    ])
  ];
  const csv = csvRows
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "leave-requests.csv";
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("CSV export created.", "success");
}

function renderApp() {
  if (!currentUser) {
    showLogin();
    return;
  }

  currentView = protectView(currentView || window.location.hash.replace("#", ""));
  renderShell();

  const views = {
    dashboard: renderHrDashboard,
    employees: renderEmployees,
    leaveRequests: renderLeaveRequests,
    applyLeave: renderEmployeeHome,
    myLeaves: renderMyLeaves
  };

  viewRoot.innerHTML = `<div class="loading">Loading view...</div>`;
  window.setTimeout(() => {
    views[currentView]();
    renderNav();
  }, 120);
}

// Authentication and routing are intentionally centralized to protect direct hash access.
loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = loginEmail.value.trim().toLowerCase();
  const password = loginPassword.value;
  const user = users.find((item) => item.email.toLowerCase() === email && item.password === password);

  if (!user) {
    loginError.textContent = "Invalid email or password.";
    showToast("Login failed. Check your credentials.", "error");
    return;
  }

  setSession(user);
  currentView = user.role === "hr" ? "dashboard" : "applyLeave";
  showToast(`Welcome, ${user.name}.`, "success");
  setRoute(currentView);
});

document.querySelectorAll("[data-fill-login]").forEach((button) => {
  button.addEventListener("click", () => {
    const [email, password] = button.dataset.fillLogin.split("|");
    loginEmail.value = email;
    loginPassword.value = password;
  });
});

logoutButton.addEventListener("click", () => {
  clearSession();
  window.location.hash = "";
  showLogin();
  showToast("Logged out successfully.", "success");
});

sidebarToggle.addEventListener("click", () => {
  sidebar.classList.toggle("open");
});

window.addEventListener("hashchange", () => {
  if (!currentUser) return;
  const requestedView = window.location.hash.replace("#", "");
  currentView = protectView(requestedView);
  if (requestedView !== currentView) {
    window.location.hash = currentView;
    showToast("Access restricted for your role.", "error");
    return;
  }
  renderApp();
});

seedData();
if (validateSession()) {
  currentView = protectView(window.location.hash.replace("#", ""));
  renderApp();
} else {
  showLogin();
}
