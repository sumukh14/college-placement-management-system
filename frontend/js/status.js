<<<<<<< HEAD
/**
 * CampusConnect - Application Status Controller (status.js)
 * Fetches applications from JSON-Server REST API / LocalStorage,
 * dynamically populates summary metrics and status table rows.
 */

document.addEventListener("DOMContentLoaded", function () {
  loadApplicationStatus();
});

async function loadApplicationStatus() {
  const tableBody = document.querySelector(".table-wrapper tbody");
  if (!tableBody) return;

  const user = getActiveStudentUser();

  let apps = [];
  try {
    if (typeof apiGetApplications === "function") {
      apps = await apiGetApplications(user ? user.rollNo : null);
    } else {
      apps = getApplications();
    }
  } catch (err) {
    console.error("Error loading application status:", err);
    apps = getApplications();
  }

  // Update Summary Counts
  updateSummaryMetrics(apps);

  // Render Table Rows
  renderApplicationsTable(tableBody, apps);
}

function getActiveStudentUser() {
  const raw = localStorage.getItem("currentUser");
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (e) {}
  }
  return {
    name: "Student",
    rollNo: "2415001243",
    branch: "CSE"
  };
}

function updateSummaryMetrics(apps) {
  const totalElem = document.querySelector(".summary-card:nth-child(1) strong");
  const shortlistedElem = document.querySelector(".summary-card:nth-child(2) strong");
  const interviewsElem = document.querySelector(".summary-card:nth-child(3) strong");
  const selectedElem = document.querySelector(".summary-card:nth-child(4) strong");

  const total = apps.length;
  const shortlisted = apps.filter(a => (a.status || "").toLowerCase().includes("shortlist")).length;
  const interviews = apps.filter(a => (a.status || "").toLowerCase().includes("interview")).length;
  const selected = apps.filter(a => (a.status || "").toLowerCase().includes("select")).length;

  if (totalElem) totalElem.textContent = total;
  if (shortlistedElem) shortlistedElem.textContent = shortlisted;
  if (interviewsElem) interviewsElem.textContent = interviews;
  if (selectedElem) selectedElem.textContent = selected;
}

function renderApplicationsTable(tbody, apps) {
  if (apps.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align: center; padding: 32px 16px; color: #64748B;">
          <p style="font-size: 15px; margin-bottom: 8px;">No applications submitted yet.</p>
          <a href="placement-drives.html" style="color: #1F3B5C; font-weight: 600; text-decoration: underline;">
            Explore open placement drives & apply now →
          </a>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = apps.map(app => {
    const statusClass = getStatusClass(app.status);
    const isWithdrawAllowed = (app.status || "").toLowerCase() === "applied";

    const withdrawBtnHtml = isWithdrawAllowed
      ? `<button type="button" class="withdraw-btn" onclick="handleWithdraw('${app.id}', '${escapeHtml(app.companyName)}')">Withdraw</button>`
      : `<span style="color: #94A3B8; font-size: 11px;">Locked</span>`;

    return `
      <tr>
        <td>
          <strong>${escapeHtml(app.companyName)}</strong>
          ${app.role ? `<div style="font-size: 11px; color: #64748B;">${escapeHtml(app.role)}</div>` : ''}
        </td>
        <td>${escapeHtml(app.appliedDate || 'Recent')}</td>
        <td>
          <span class="status ${statusClass}">
            ${escapeHtml(app.status || 'Applied')}
          </span>
        </td>
        <td style="text-align: right;">
          ${withdrawBtnHtml}
        </td>
      </tr>
    `;
  }).join("");
}

function getStatusClass(status) {
  if (!status) return "applied";
  const s = status.toLowerCase();
  if (s.includes("shortlist")) return "shortlisted";
  if (s.includes("interview")) return "interview";
  if (s.includes("select")) return "selected";
  if (s.includes("reject")) return "rejected";
  return "applied";
}

async function handleWithdraw(appId, companyName) {
  if (!confirm(`Are you sure you want to withdraw your application for ${companyName}?`)) {
    return;
  }

  if (typeof apiWithdrawApplication === "function") {
    await apiWithdrawApplication(appId);
  } else {
    let apps = getApplications().filter(a => a.id !== appId);
    saveApplications(apps);
  }

  alert(`Application for ${companyName} withdrawn successfully.`);
  loadApplicationStatus();
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

window.handleWithdraw = handleWithdraw;
=======


document.addEventListener("DOMContentLoaded", function () {
  renderApplicationsTable();
});

function renderApplicationsTable() {
  const apps = getApplications();
  const tbody = document.querySelector("table tbody");
  if (!tbody) return;

  // 1. Calculate Status Summary Counts
  let countTotal = apps.length;
  let countShortlisted = 0;
  let countInterview = 0;
  let countSelected = 0;

  apps.forEach(function (app) {
    const s = app.status.toLowerCase();
    if (s.includes("shortlist")) countShortlisted++;
    else if (s.includes("interview")) countInterview++;
    else if (s.includes("select")) countSelected++;
  });

  // Update Summary Cards
  const summaryCards = document.querySelectorAll(".summary-card strong");
  if (summaryCards.length >= 4) {
    summaryCards[0].textContent = countTotal;
    summaryCards[1].textContent = countShortlisted;
    summaryCards[2].textContent = countInterview;
    summaryCards[3].textContent = countSelected;
  }

  // 2. Render Table Rows
  tbody.innerHTML = "";
  if (apps.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3" style="text-align:center; padding: 20px; color:#6B7280;">No applications submitted yet. Visit Placement Drives to apply!</td></tr>`;
    return;
  }

  apps.forEach(function (app) {
    const statusClass = app.status.toLowerCase();
    const row = document.createElement("tr");

    row.innerHTML = `
      <td><strong>${escapeHtml(app.companyName)}</strong></td>
      <td>${escapeHtml(app.appliedDate)}</td>
      <td><span class="status ${statusClass}">${escapeHtml(app.status)}</span></td>
    `;
    tbody.appendChild(row);
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
