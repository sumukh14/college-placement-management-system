<<<<<<< HEAD
/**
 * CampusConnect - Student Dashboard Controller (dashboard.js)
 * Updates real-time metrics for available drives, submitted applications,
 * shortlisted offers, and upcoming calendar drives.
 */

document.addEventListener("DOMContentLoaded", function () {
  initDashboardMetrics();
});

async function initDashboardMetrics() {
  const user = getActiveStudentUser();

  let companies = [];
  let apps = [];

  try {
    if (typeof apiGetCompanies === "function") {
      companies = await apiGetCompanies();
    } else {
      companies = getCompanies();
    }

    if (typeof apiGetApplications === "function") {
      apps = await apiGetApplications(user ? user.rollNo : null);
    } else {
      apps = getApplications();
    }
  } catch (err) {
    console.error("Dashboard data load error:", err);
    companies = getCompanies();
    apps = getApplications();
  }

  // 1. Update Activity Cards
  const drivesCountElem = document.querySelector(".activity-cards .card:nth-child(1) p");
  const appsCountElem = document.querySelector(".activity-cards .card:nth-child(2) p");
  const shortlistedElem = document.querySelector(".activity-cards .card:nth-child(3) p");

  if (drivesCountElem) drivesCountElem.textContent = companies.length;
  if (appsCountElem) appsCountElem.textContent = apps.length;

  if (shortlistedElem) {
    const shortlistedCount = apps.filter(a => 
      (a.status || "").toLowerCase().includes("shortlist") || 
      (a.status || "").toLowerCase().includes("interview") || 
      (a.status || "").toLowerCase().includes("select")
    ).length;
    shortlistedElem.textContent = shortlistedCount;
  }

  // 2. Upcoming Drive Preview
  const upcomingCard = document.querySelector(".upcoming-drives .drive-card");
  if (upcomingCard && companies.length > 0) {
    // Pick first open or upcoming drive
    const nextDrive = companies.find(c => 
      (c.statusBadge || "").toLowerCase().includes("open") || 
      (c.statusBadge || "").toLowerCase().includes("upcoming")
    ) || companies[0];

    const h3 = upcomingCard.querySelector("h3");
    const roleP = upcomingCard.querySelectorAll("p")[0];
    const dateP = upcomingCard.querySelectorAll("p")[1];
    const btn = upcomingCard.querySelector("button");

    if (h3) h3.textContent = nextDrive.name;
    if (roleP) roleP.textContent = `${nextDrive.role || 'Software Engineer'} · ${nextDrive.pkg || '₹6 LPA'}`;
    if (dateP) dateP.textContent = `Drive Date: ${nextDrive.driveDate || 'Upcoming'}`;
    if (btn) {
      btn.onclick = function () {
        window.location.href = "placement-drives.html";
      };
    }
  }

  // 3. Fix Quick Links hrefs
  const quickLinks = document.querySelectorAll(".quick-links-container .quick-link");
  if (quickLinks.length >= 3) {
    quickLinks[0].href = "profile.html";
    quickLinks[1].href = "placement-drives.html";
    quickLinks[2].href = "application-status.html";
  }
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
    rollNo: "2415001243"
  };
=======

document.addEventListener("DOMContentLoaded", function () {
  syncStudentDashboard();
  syncAdminDashboard();
});

// Student Dashboard Counts
function syncStudentDashboard() {
  const activityCards = document.querySelectorAll(".activity-cards .card");
  if (!activityCards || activityCards.length < 3) return;

  const companies = getCompanies();
  const applications = getApplications();
  const shortlistedCount = applications.filter(a => a.status.toLowerCase() === "shortlisted").length;

  // Available drives count
  activityCards[0].querySelector("p").textContent = companies.length;

  // Submitted applications count
  activityCards[1].querySelector("p").textContent = applications.length;

  // Shortlisted count
  activityCards[2].querySelector("p").textContent = shortlistedCount;
}

// Admin Dashboard Counts
function syncAdminDashboard() {
  const statCards = document.querySelectorAll(".stat-card .value");
  if (!statCards || statCards.length < 2) return;

  const applications = getApplications();
  const companies = getCompanies();

  // Selected / Placed students
  const placed = applications.filter(a => a.status.toLowerCase() === "selected").length + 248;
  statCards[0].textContent = placed;

  // Average package calculation from companies
  let totalPkg = 0;
  companies.forEach(function (c) {
    const num = parseFloat(c.pkg.replace(/[^0-9.]/g, ""));
    if (!isNaN(num)) totalPkg += num;
  });
  const avgPkg = (totalPkg / (companies.length || 1)).toFixed(1);
  statCards[1].textContent = `₹${avgPkg} LPA`;
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
}