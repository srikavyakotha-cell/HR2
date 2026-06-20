const STORAGE_KEY = "leaveDeskRequests50";

const employees = [
  { id: "EMP-001", name: "Aarav Mehta", department: "Finance" },
  { id: "EMP-002", name: "Riya Nair", department: "Finance" },
  { id: "EMP-003", name: "Omar Khan", department: "Finance" },
  { id: "EMP-004", name: "Nina Patel", department: "Finance" },
  { id: "EMP-005", name: "Daniel Reed", department: "Finance" },
  { id: "EMP-006", name: "Sara Ali", department: "Human Resources" },
  { id: "EMP-007", name: "Maya Shah", department: "Human Resources" },
  { id: "EMP-008", name: "Chen Wu", department: "Human Resources" },
  { id: "EMP-009", name: "Priya Menon", department: "Human Resources" },
  { id: "EMP-010", name: "Noah Brooks", department: "Human Resources" },
  { id: "EMP-011", name: "Leah Thomas", department: "Operations" },
  { id: "EMP-012", name: "Vikram Rao", department: "Operations" },
  { id: "EMP-013", name: "Fatima Hassan", department: "Operations" },
  { id: "EMP-014", name: "Ethan Clark", department: "Operations" },
  { id: "EMP-015", name: "Anika Iyer", department: "Operations" },
  { id: "EMP-016", name: "Lucas Martin", department: "Sales" },
  { id: "EMP-017", name: "Zara Ahmed", department: "Sales" },
  { id: "EMP-018", name: "Kabir Singh", department: "Sales" },
  { id: "EMP-019", name: "Emily Carter", department: "Sales" },
  { id: "EMP-020", name: "Hana Kim", department: "Sales" },
  { id: "EMP-021", name: "Mateo Garcia", department: "Technology" },
  { id: "EMP-022", name: "Isha Kapoor", department: "Technology" },
  { id: "EMP-023", name: "Liam Wilson", department: "Technology" },
  { id: "EMP-024", name: "Aisha Rahman", department: "Technology" },
  { id: "EMP-025", name: "Ryan Cooper", department: "Technology" },
  { id: "EMP-026", name: "Sofia Rossi", department: "Finance" },
  { id: "EMP-027", name: "Arjun Verma", department: "Finance" },
  { id: "EMP-028", name: "Grace Lee", department: "Human Resources" },
  { id: "EMP-029", name: "Khalid Mansoor", department: "Human Resources" },
  { id: "EMP-030", name: "Meera Joshi", department: "Operations" },
  { id: "EMP-031", name: "James Evans", department: "Operations" },
  { id: "EMP-032", name: "Lina Haddad", department: "Sales" },
  { id: "EMP-033", name: "Aditya Das", department: "Sales" },
  { id: "EMP-034", name: "Mia Johnson", department: "Technology" },
  { id: "EMP-035", name: "Yusuf Farooq", department: "Technology" },
  { id: "EMP-036", name: "Isabella Brown", department: "Finance" },
  { id: "EMP-037", name: "Tariq Osman", department: "Finance" },
  { id: "EMP-038", name: "Neha Sharma", department: "Human Resources" },
  { id: "EMP-039", name: "Oscar Miller", department: "Human Resources" },
  { id: "EMP-040", name: "Layla Saeed", department: "Operations" },
  { id: "EMP-041", name: "Benjamin Scott", department: "Operations" },
  { id: "EMP-042", name: "Amara Yusuf", department: "Sales" },
  { id: "EMP-043", name: "Haruto Sato", department: "Sales" },
  { id: "EMP-044", name: "Elena Petrova", department: "Technology" },
  { id: "EMP-045", name: "Dev Malhotra", department: "Technology" },
  { id: "EMP-046", name: "Clara Hughes", department: "Finance" },
  { id: "EMP-047", name: "Samir Qureshi", department: "Operations" },
  { id: "EMP-048", name: "Olivia White", department: "Sales" },
  { id: "EMP-049", name: "Farah Noor", department: "Technology" },
  { id: "EMP-050", name: "Hugo Silva", department: "Human Resources" }
];

const leaveTypes = ["Annual Leave", "Sick Leave", "Personal Leave", "Work From Home", "Unpaid Leave"];
const requestReasons = [
  "Family commitment already scheduled.",
  "Medical appointment and recovery time.",
  "Personal appointment during business hours.",
  "Remote work request for focused project delivery.",
  "Short break requested after project completion."
];
const requestStatuses = ["Pending", "Approved", "Pending", "Rejected", "Pending"];

function toDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const demoRequests = employees.map((employee, index) => {
  const startDate = new Date(2026, 5, 21 + (index % 28));
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + (index % 5));
  const submittedAt = new Date(Date.UTC(2026, 5, 1 + (index % 18), 8 + (index % 8), (index * 7) % 60));
  const handover = employees[(index + 1) % employees.length];

  return {
    id: `REQ-${String(1001 + index).padStart(4, "0")}`,
    employeeId: employee.id,
    employeeName: employee.name,
    department: employee.department,
    leaveType: leaveTypes[index % leaveTypes.length],
    startDate: toDateValue(startDate),
    endDate: toDateValue(endDate),
    handover: handover.name,
    reason: requestReasons[index % requestReasons.length],
    status: requestStatuses[index % requestStatuses.length],
    submittedAt: submittedAt.toISOString()
  };
});

let requests = loadRequests();
let currentFilter = "All";

const leaveForm = document.querySelector("#leaveForm");
const employeeNameInput = document.querySelector("#employeeName");
const departmentSelect = document.querySelector("#department");
const employeeOptions = document.querySelector("#employeeOptions");
const requestList = document.querySelector("#requestList");
const historyTable = document.querySelector("#historyTable");
const formMessage = document.querySelector("#formMessage");
const resetDemo = document.querySelector("#resetDemo");
const filterButtons = document.querySelectorAll(".filter-button");

function loadRequests() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoRequests));
    return [...demoRequests];
  }

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [...demoRequests];
  } catch {
    return [...demoRequests];
  }
}

function saveRequests() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}

function renderEmployeeOptions() {
  employeeOptions.innerHTML = "";
  employees.forEach((employee) => {
    const option = document.createElement("option");
    option.value = employee.name;
    option.label = `${employee.id} - ${employee.department}`;
    employeeOptions.append(option);
  });
}

function findEmployeeByName(name) {
  return employees.find((employee) => employee.name.toLowerCase() === name.trim().toLowerCase());
}

function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function getLeaveDays(startDate, endDate) {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  const difference = end.getTime() - start.getTime();
  return Math.floor(difference / 86400000) + 1;
}

function formatDate(dateValue) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(`${dateValue}T00:00:00`));
}

function formatDateRange(request) {
  if (request.startDate === request.endDate) {
    return formatDate(request.startDate);
  }

  return `${formatDate(request.startDate)} - ${formatDate(request.endDate)}`;
}

function setStatus(id, status) {
  requests = requests.map((request) =>
    request.id === id ? { ...request, status, decidedAt: new Date().toISOString() } : request
  );
  saveRequests();
  render();
}

function statusClass(status) {
  return `status-${status.toLowerCase()}`;
}

function renderMetrics() {
  const pending = requests.filter((request) => request.status === "Pending").length;
  const approved = requests.filter((request) => request.status === "Approved").length;
  const rejected = requests.filter((request) => request.status === "Rejected").length;
  const totalDays = requests.reduce((sum, request) => sum + getLeaveDays(request.startDate, request.endDate), 0);

  document.querySelector("#pendingCount").textContent = pending;
  document.querySelector("#approvedCount").textContent = approved;
  document.querySelector("#rejectedCount").textContent = rejected;
  document.querySelector("#employeeCount").textContent = employees.length;
  document.querySelector("#totalDays").textContent = totalDays;
}

function renderRequests() {
  const template = document.querySelector("#requestCardTemplate");
  const visibleRequests =
    currentFilter === "All" ? requests : requests.filter((request) => request.status === currentFilter);

  requestList.innerHTML = "";

  if (!visibleRequests.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No leave requests match this view.";
    requestList.append(empty);
    return;
  }

  visibleRequests
    .slice()
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
    .forEach((request) => {
      const card = template.content.firstElementChild.cloneNode(true);
      const status = card.querySelector(".status-pill");
      const approveButton = card.querySelector(".approve-button");
      const rejectButton = card.querySelector(".reject-button");

      card.querySelector(".card-avatar").textContent = getInitials(request.employeeName);
      card.querySelector("h4").textContent = request.employeeName;
      card.querySelector(".employee-block p").textContent = request.department;
      status.textContent = request.status;
      status.classList.add(statusClass(request.status));
      card.querySelector('[data-field="type"]').textContent = request.leaveType;
      card.querySelector('[data-field="dates"]').textContent = formatDateRange(request);
      card.querySelector('[data-field="days"]').textContent = getLeaveDays(request.startDate, request.endDate);
      card.querySelector('[data-field="handover"]').textContent = request.handover;
      card.querySelector(".reason-text").textContent = request.reason;

      approveButton.classList.toggle("selected", request.status === "Approved");
      rejectButton.classList.toggle("selected", request.status === "Rejected");
      approveButton.setAttribute("aria-pressed", request.status === "Approved");
      rejectButton.setAttribute("aria-pressed", request.status === "Rejected");
      approveButton.addEventListener("click", () => setStatus(request.id, "Approved"));
      rejectButton.addEventListener("click", () => setStatus(request.id, "Rejected"));

      requestList.append(card);
    });
}

function renderHistory() {
  historyTable.innerHTML = "";

  requests
    .slice()
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
    .forEach((request) => {
      const row = document.createElement("tr");
      const employeeCell = document.createElement("td");
      const employeeName = document.createTextNode(request.employeeName);
      const department = document.createElement("small");
      department.textContent = request.department;
      employeeCell.append(employeeName, document.createElement("br"), department);

      const typeCell = document.createElement("td");
      typeCell.textContent = request.leaveType;

      const datesCell = document.createElement("td");
      datesCell.textContent = formatDateRange(request);

      const daysCell = document.createElement("td");
      daysCell.textContent = getLeaveDays(request.startDate, request.endDate);

      const statusCell = document.createElement("td");
      const status = document.createElement("span");
      status.className = `status-pill ${statusClass(request.status)}`;
      status.textContent = request.status;
      statusCell.append(status);

      row.append(employeeCell, typeCell, datesCell, daysCell, statusCell);
      historyTable.append(row);
    });
}

function render() {
  renderMetrics();
  renderRequests();
  renderHistory();
}

leaveForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(leaveForm);
  const startDate = data.get("startDate");
  const endDate = data.get("endDate");
  const selectedEmployee = findEmployeeByName(data.get("employeeName"));

  if (new Date(`${endDate}T00:00:00`) < new Date(`${startDate}T00:00:00`)) {
    formMessage.textContent = "End date must be after the start date.";
    formMessage.style.color = "var(--danger)";
    return;
  }

  const request = {
    id: `REQ-${Date.now()}`,
    employeeId: selectedEmployee ? selectedEmployee.id : "",
    employeeName: data.get("employeeName").trim(),
    department: selectedEmployee ? selectedEmployee.department : data.get("department"),
    leaveType: data.get("leaveType"),
    startDate,
    endDate,
    handover: data.get("handover").trim(),
    reason: data.get("reason").trim(),
    status: "Pending",
    submittedAt: new Date().toISOString()
  };

  requests = [request, ...requests];
  saveRequests();
  leaveForm.reset();
  formMessage.textContent = "Leave request submitted for approval.";
  formMessage.style.color = "var(--success)";
  currentFilter = "All";
  filterButtons.forEach((button) => button.classList.toggle("active", button.dataset.filter === currentFilter));
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    renderRequests();
  });
});

employeeNameInput.addEventListener("input", () => {
  const selectedEmployee = findEmployeeByName(employeeNameInput.value);
  if (selectedEmployee) {
    departmentSelect.value = selectedEmployee.department;
  }
});

resetDemo.addEventListener("click", () => {
  requests = [...demoRequests];
  currentFilter = "All";
  filterButtons.forEach((button) => button.classList.toggle("active", button.dataset.filter === currentFilter));
  saveRequests();
  render();
});

renderEmployeeOptions();
render();
