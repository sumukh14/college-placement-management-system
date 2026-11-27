<<<<<<< HEAD
/**
 * CampusConnect - Placement Drives Controller (drives.js)
 * Manages dynamic rendering, search bar filtering, criteria eligibility,
 * and applying for company drives via REST API / LocalStorage.
 * Now fully supporting B.Tech, BCA, MCA, and M.Tech student streams!
 */

document.addEventListener("DOMContentLoaded", function () {
  initDrivesPage();
});

let allCompanies = [];
let studentApplications = [];
let currentFilter = "all";
let searchDebounceTimer = null;

async function initDrivesPage() {
  const container = document.getElementById("companyGridContainer");
  if (!container) return;

  // 1. Get Logged-in Student Info
  const user = getActiveUser();

  // 2. Fetch Companies & Applications
  try {
    if (typeof apiGetCompanies === "function") {
      allCompanies = await apiGetCompanies();
    } else {
      allCompanies = getCompanies();
    }

    if (typeof apiGetApplications === "function") {
      studentApplications = await apiGetApplications(user ? user.rollNo : null);
    } else {
      studentApplications = getApplications();
    }
  } catch (err) {
    console.error("Error loading drives data:", err);
    allCompanies = getCompanies();
    studentApplications = getApplications();
  }

  // 3. Setup Search Bar & Filter Listeners
  setupSearchAndFilters();

  // 4. Render Initial Companies
  renderCompanies(allCompanies);
}

function getActiveUser() {
  const raw = localStorage.getItem("currentUser");
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (e) {}
  }
  return {
    name: "Student",
    rollNo: "2415001243",
    email: "student@college.edu",
    degree: "B.Tech",
    branch: "CSE",
    cpi: 7.8,
    backlogs: 0
  };
}

/* ================= 1. Render Company Cards ================= */
function renderCompanies(list) {
  const container = document.getElementById("companyGridContainer");
  const countDisplay = document.getElementById("driveCountDisplay");
  const subtleCount = document.getElementById("subtleDriveCount");
  const user = getActiveUser();

  if (!container) return;

  // Update Counters
  if (countDisplay) countDisplay.textContent = list.length;
  if (subtleCount) subtleCount.textContent = `Showing ${list.length} of ${allCompanies.length} drives`;

  if (list.length === 0) {
    container.innerHTML = `
      <div class="empty-results">
        <h3>🔍 No Placement Drives Found</h3>
        <p>We couldn't find any drives matching your search keywords or filter.</p>
        <button type="button" class="reset-search-btn" onclick="resetDriveFilters()">Reset Filters</button>
      </div>
    `;
    return;
  }

  // Render Cards
  container.innerHTML = list.map(comp => {
    // Check if applied
    const isApplied = studentApplications.some(app => 
      app.companyId === comp.id || app.companyName?.toLowerCase() === comp.name?.toLowerCase()
    );

    // Calculate Eligibility (Compatible with B.Tech, BCA, MCA, M.Tech)
    const userCpi = parseFloat(user.cpi) || 7.0;
    const userBacklogs = parseInt(user.backlogs, 10) || 0;
    const userBranch = (user.branch || "CSE").toUpperCase();
    const userDegree = (user.degree || "B.Tech").toUpperCase();

    const minCpi = comp.minCpi || 6.0;
    const maxBacklogs = typeof comp.maxBacklogs === "number" ? comp.maxBacklogs : 0;
    const branches = comp.branches || ["CSE", "IT"];

    const isCgpaOk = userCpi >= minCpi;
    const isBacklogOk = userBacklogs <= maxBacklogs;

    // Branch / Course check:
    // If degree is BCA or MCA, allow for companies accepting CSE/IT/BCA/MCA
    const isBranchOk = branches.includes(userBranch) || 
                       branches.includes(userDegree) || 
                       (userDegree === "BCA" && (branches.includes("CSE") || branches.includes("IT") || branches.includes("BCA"))) ||
                       (userDegree === "MCA" && (branches.includes("CSE") || branches.includes("IT") || branches.includes("MCA")));

    const isEligible = isCgpaOk && isBacklogOk && isBranchOk;

    // Eligibility Badge & Button State
    let badgeHtml = "";
    let actionBtnHtml = "";

    if (isApplied) {
      badgeHtml = `<span class="badge applied-badge">Applied ✓</span>`;
      actionBtnHtml = `<button class="primary-btn applied-btn" disabled>Already Applied ✓</button>`;
    } else if (isEligible) {
      badgeHtml = `<span class="badge eligible">Eligible · Criteria Met</span>`;
      actionBtnHtml = `
        <button class="primary-btn" onclick="handleApplyClick('${comp.id}')">
          Apply for role <span>→</span>
        </button>
      `;
    } else {
      let reason = "";
      if (!isCgpaOk) reason = `CGPA < ${minCpi}`;
      else if (!isBacklogOk) reason = "Active backlogs";
      else if (!isBranchOk) reason = "Course/Branch criteria";

      badgeHtml = `<span class="badge not-eligible">Not Eligible (${reason})</span>`;
      actionBtnHtml = `
        <button class="primary-btn not-eligible-btn" disabled title="Eligibility criteria not met: ${reason}">
          Not Eligible
        </button>
      `;
    }

    const branchesText = branches.join(", ");
    const openingsText = comp.openings || 50;

    return `
      <article class="company-card" data-company-id="${comp.id}">
        <div class="card-top">
          <div class="company-logo ${comp.logoClass || 'custom'}">${comp.logoText || comp.name.substring(0, 2).toUpperCase()}</div>
          ${badgeHtml}
        </div>

        <h3>${escapeHtml(comp.name)}</h3>
        <p class="role">${escapeHtml(comp.role || 'Software Engineer')}</p>

        <div class="highlights">
          <div><span>Package</span><strong>${escapeHtml(comp.pkg || '₹6.0 LPA')}</strong></div>
          <div><span>Location</span><strong>${escapeHtml(comp.location || 'Pan India')}</strong></div>
          <div><span>Openings</span><strong>${openingsText}</strong></div>
        </div>

        <div class="criteria">
          <h4>Eligibility criteria</h4>
          <ul>
            <li><span>Minimum CGPA</span><b>${minCpi.toFixed(1)} / 10</b></li>
            <li><span>Backlogs</span><b>${escapeHtml(comp.backlogs || 'No active backlogs')}</b></li>
            <li><span>Eligible branches</span><b>${escapeHtml(branchesText)}</b></li>
            <li><span>Drive Date</span><b>${escapeHtml(comp.driveDate || 'TBD')}</b></li>
          </ul>
        </div>

        <div class="card-actions">
          ${actionBtnHtml}
          <a href="#" class="text-link" onclick="event.preventDefault(); alert('Job description for ${escapeHtml(comp.name)} - Package: ${escapeHtml(comp.pkg)}. Drive Date: ${escapeHtml(comp.driveDate)}.');">View JD Summary</a>
        </div>
      </article>
    `;
  }).join("");
}

/* ================= 2. Search & Filter Engine ================= */
function setupSearchAndFilters() {
  const searchInput = document.getElementById("companySearchInput");
  const clearBtn = document.getElementById("clearSearchBtn");
  const chips = document.querySelectorAll(".quick-filter-chips .chip");

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      const query = this.value.trim();
      if (clearBtn) clearBtn.style.display = query ? "grid" : "none";

      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        applyFilters();
      }, 150);
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      if (searchInput) searchInput.value = "";
      this.style.display = "none";
      applyFilters();
      if (searchInput) searchInput.focus();
    });
  }

  chips.forEach(chip => {
    chip.addEventListener("click", function () {
      chips.forEach(c => c.classList.remove("active"));
      this.classList.add("active");
      currentFilter = this.getAttribute("data-filter") || "all";
      applyFilters();
    });
  });
}

function applyFilters() {
  const searchInput = document.getElementById("companySearchInput");
  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
  const user = getActiveUser();

  const userCpi = parseFloat(user.cpi) || 7.0;
  const userBacklogs = parseInt(user.backlogs, 10) || 0;
  const userBranch = (user.branch || "CSE").toUpperCase();
  const userDegree = (user.degree || "B.Tech").toUpperCase();

  const filtered = allCompanies.filter(comp => {
    // 1. Text Search matching
    let matchesQuery = true;
    if (query) {
      const nameMatch = comp.name.toLowerCase().includes(query);
      const roleMatch = (comp.role || "").toLowerCase().includes(query);
      const locMatch = (comp.location || "").toLowerCase().includes(query);
      const pkgMatch = (comp.pkg || "").toLowerCase().includes(query);
      const branchMatch = (comp.branches || []).some(b => b.toLowerCase().includes(query));

      matchesQuery = nameMatch || roleMatch || locMatch || pkgMatch || branchMatch;
    }

    if (!matchesQuery) return false;

    // 2. Chip Filter matching
    if (currentFilter === "eligible") {
      const minCpi = comp.minCpi || 6.0;
      const maxBacklogs = typeof comp.maxBacklogs === "number" ? comp.maxBacklogs : 0;
      const branches = comp.branches || ["CSE", "IT"];

      const isCgpaOk = userCpi >= minCpi;
      const isBacklogOk = userBacklogs <= maxBacklogs;
      const isBranchOk = branches.includes(userBranch) || 
                         branches.includes(userDegree) || 
                         (userDegree === "BCA" && (branches.includes("CSE") || branches.includes("IT") || branches.includes("BCA"))) ||
                         (userDegree === "MCA" && (branches.includes("CSE") || branches.includes("IT") || branches.includes("MCA")));

      return isCgpaOk && isBacklogOk && isBranchOk;
    }

    if (currentFilter === "open") {
      return (comp.statusBadge || "").toLowerCase().includes("open") || (comp.badgeClass === "open");
    }

    if (currentFilter === "high") {
      // Package >= 6 LPA
      const numMatch = (comp.pkg || "").match(/(\d+(\.\d+)?)/);
      const pkgVal = numMatch ? parseFloat(numMatch[1]) : 0;
      return pkgVal >= 6.0;
    }

    return true;
  });

  renderCompanies(filtered);
}

function resetDriveFilters() {
  const searchInput = document.getElementById("companySearchInput");
  const clearBtn = document.getElementById("clearSearchBtn");
  if (searchInput) searchInput.value = "";
  if (clearBtn) clearBtn.style.display = "none";

  document.querySelectorAll(".quick-filter-chips .chip").forEach(c => {
    c.classList.toggle("active", c.getAttribute("data-filter") === "all");
  });
  currentFilter = "all";

  renderCompanies(allCompanies);
}

/* ================= 3. Handle Apply to Company (REST API) ================= */
async function handleApplyClick(companyId) {
  const comp = allCompanies.find(c => c.id === companyId);
  if (!comp) return;

  const user = getActiveUser();

  const newApp = {
    id: "app-" + Date.now(),
    companyId: comp.id,
    companyName: comp.name,
    role: comp.role || "Software Engineer",
    studentName: user.name,
    rollNo: user.rollNo,
    appliedDate: new Date().toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: 'numeric' }),
    status: "Applied"
  };

  // Add to in-memory list
  studentApplications.push(newApp);

  // Submit via API / LocalStorage
  if (typeof apiSubmitApplication === "function") {
    await apiSubmitApplication(newApp);
  } else {
    const list = getApplications();
    list.push(newApp);
    saveApplications(list);
  }

  // Refresh current filtered view
  applyFilters();

  // Show Toast
  showToast(`✓ Applied successfully to ${comp.name}! Check Application Status.`);
}

function showToast(message) {
  const existing = document.querySelector(".app-toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.className = "app-toast success";
  toast.innerHTML = `<span>🚀</span> <span>${escapeHtml(message)}</span>`;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(20px)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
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

// Window attachments for inline triggers
window.handleApplyClick = handleApplyClick;
window.resetDriveFilters = resetDriveFilters;
=======


document.addEventListener("DOMContentLoaded", function () {
  setupInteractiveDrives();
});

function setupInteractiveDrives() {
  const profile = getStudentProfile();
  const applications = getApplications();
  const appliedCompanyNames = applications.map(a => a.companyName.toLowerCase());

  const cards = document.querySelectorAll(".company-card");
  if (!cards.length) return;

  cards.forEach(function (card) {
    const titleElem = card.querySelector("h3");
    if (!titleElem) return;

    const companyName = titleElem.textContent.trim();
    const isAlreadyApplied = appliedCompanyNames.includes(companyName.toLowerCase());

 
    const badge = card.querySelector(".badge");
    const isEligible = profile.cpi >= 6.5;

    if (badge) {
      if (isEligible) {
        badge.className = "badge eligible";
        badge.textContent = "Eligible";
      } else {
        badge.className = "badge not-eligible";
        badge.textContent = "Not Eligible";
        badge.style.background = "#FEE2E2";
        badge.style.color = "#DC2626";
      }
    }

    // 2. Button State & Action
    const actionsContainer = card.querySelector(".card-actions") || card;
    const registerToggle = card.querySelector(".register-toggle");
    const registerLabel = card.querySelector(".register-btn");

    if (isAlreadyApplied) {
      if (registerLabel) {
        registerLabel.textContent = "✓ Applied";
        registerLabel.style.pointerEvents = "none";
        registerLabel.style.opacity = "0.7";
        registerLabel.style.background = "#22C55E";
      }
    } else {
      if (registerToggle && registerLabel) {
        registerToggle.addEventListener("change", function () {
          if (this.checked) {
            handleApply(companyName, registerLabel);
          }
        });
      }
    }
  });
}

function handleApply(companyName, buttonElem) {
  const currentApps = getApplications();
  const today = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  // Add new application with initial status
  currentApps.push({
    id: "app-" + Date.now(),
    companyName: companyName,
    appliedDate: today,
    status: "Applied"
  });

  saveApplications(currentApps);

  if (buttonElem) {
    buttonElem.textContent = "✓ Applied";
    buttonElem.style.background = "#22C55E";
    buttonElem.style.pointerEvents = "none";
  }
}
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
