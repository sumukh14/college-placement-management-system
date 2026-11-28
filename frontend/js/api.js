

const API_CONFIG = {
  BASE_URL: "http://localhost:3000",
  TIMEOUT_MS: 1500
};

// Check if JSON Server is alive
let isServerAvailable = null;

async function checkServerStatus() {
  if (isServerAvailable !== null) return isServerAvailable;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT_MS);
    const res = await fetch(`${API_CONFIG.BASE_URL}/companies`, {
      method: "GET",
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    isServerAvailable = res.ok;
    if (isServerAvailable) {
      console.log("%c✓ [CampusConnect API] Connected to JSON Server at http://localhost:3000", "color: #10B981; font-weight: bold;");
    }
    return isServerAvailable;
  } catch (err) {
    isServerAvailable = false;
    console.warn("[CampusConnect API] JSON Server is offline. Running seamlessly in LocalStorage fallback mode.");
    return false;
  }
}

/* ================= 1. COMPANIES API ================= */

/**
 * Fetch all placement drive companies
 */
async function apiGetCompanies() {
  const online = await checkServerStatus();
  if (online) {
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/companies`);
      if (res.ok) {
        const data = await res.json();
        // Update local cache
        localStorage.setItem("cc_companies", JSON.stringify(data));
        return data;
      }
    } catch (err) {
      console.error("Error fetching companies from API:", err);
    }
  }
  // Fallback to local storage or defaults
  return getCompanies();
}

/**
 * Add a new company (Admin)
 */
async function apiAddCompany(newCompany) {
  // Always update local cache
  const localList = addCompany(newCompany);

  const online = await checkServerStatus();
  if (online) {
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/companies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCompany)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.error("Error posting company to API:", err);
    }
  }
  return newCompany;
}

/**
 * Update an existing company (Admin)
 */
async function apiUpdateCompany(updatedCompany) {
  if (typeof updateCompany === "function") {
    updateCompany(updatedCompany);
  }

  const online = await checkServerStatus();
  if (online) {
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/companies/${updatedCompany.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedCompany)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn("Could not update company on JSON server:", err);
    }
  }
  return updatedCompany;
}

/**
 * Delete a company drive (Admin)
 */
async function apiDeleteCompany(companyId) {
  if (typeof deleteCompany === "function") {
    deleteCompany(companyId);
  }

  const online = await checkServerStatus();
  if (online) {
    try {
      await fetch(`${API_CONFIG.BASE_URL}/companies/${companyId}`, {
        method: "DELETE"
      });
    } catch (err) {
      console.warn("Could not delete company on JSON server:", err);
    }
  }
  return true;
}

/* ================= 2. APPLICATIONS API ================= */

/**
 * Get all applications (optionally filtered by student roll number)
 */
async function apiGetApplications(rollNo = null) {
  const online = await checkServerStatus();
  let apps = [];

  if (online) {
    try {
      const url = rollNo 
        ? `${API_CONFIG.BASE_URL}/applications?rollNo=${encodeURIComponent(rollNo)}`
        : `${API_CONFIG.BASE_URL}/applications`;
      const res = await fetch(url);
      if (res.ok) {
        apps = await res.json();
      }
    } catch (err) {
      console.error("Error fetching applications from API:", err);
    }
  }

  if (!apps || apps.length === 0) {
    const allApps = getApplications();
    const userApps = rollNo ? allApps.filter(a => String(a.rollNo) === String(rollNo)) : [];
    apps = userApps.length > 0 ? userApps : allApps;
  }

  return apps;
}

/**
 * Submit a new application for a company
 */
async function apiSubmitApplication(appData) {
  // 1. Save to local storage
  const apps = getApplications();
  apps.push(appData);
  saveApplications(apps);

  // 2. Post to JSON-Server
  const online = await checkServerStatus();
  if (online) {
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(appData)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.error("Error posting application to API:", err);
    }
  }
  return appData;
}

/**
 * Withdraw / Delete an application
 */
async function apiWithdrawApplication(appId) {
  // Local storage update
  let apps = getApplications();
  apps = apps.filter(a => a.id !== appId);
  saveApplications(apps);

  const online = await checkServerStatus();
  if (online) {
    try {
      await fetch(`${API_CONFIG.BASE_URL}/applications/${appId}`, {
        method: "DELETE"
      });
    } catch (err) {
      console.error("Error deleting application from API:", err);
    }
  }
  return true;
}

/* ================= 3. STUDENTS AUTH & REGISTRATION API ================= */

/**
 * Register a new student
 */
async function apiRegisterStudent(studentData) {
  // Save in local storage students list
  let students = JSON.parse(localStorage.getItem("cc_students_list")) || [];
  // Avoid duplicate roll number
  const exists = students.some(s => String(s.rollNo) === String(studentData.rollNo));
  if (!exists) {
    students.push(studentData);
    localStorage.setItem("cc_students_list", JSON.stringify(students));
  }

  const online = await checkServerStatus();
  if (online) {
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(studentData)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.error("Error registering student to API:", err);
    }
  }
  return studentData;
}

/**
 * Verify student credentials on login
 */
async function apiAuthenticateStudent(identifier, password) {
  const online = await checkServerStatus();
  const isEmail = String(identifier).includes("@");

  if (online) {
    try {
      const url = isEmail
        ? `${API_CONFIG.BASE_URL}/students?email=${encodeURIComponent(identifier)}`
        : `${API_CONFIG.BASE_URL}/students?rollNo=${encodeURIComponent(identifier)}`;
      const res = await fetch(url);
      if (res.ok) {
        const matchingStudents = await res.json();
        if (matchingStudents.length > 0) {
          const matched = matchingStudents[0];
          if (matched.password === password) {
            return { success: true, user: matched };
          } else {
            return { success: false, message: "⚠️ Incorrect password. Please try again." };
          }
        }
      }
    } catch (err) {
      console.error("Error authenticating student via API:", err);
    }
  }

  // Fallback check in local registered students list
  const localStudents = JSON.parse(localStorage.getItem("cc_students_list")) || [];
  const found = localStudents.find(s => 
    String(s.rollNo) === String(identifier) || 
    (s.email && s.email.toLowerCase() === String(identifier).toLowerCase())
  );
  if (found) {
    if (found.password === password) {
      return { success: true, user: found };
    } else {
      return { success: false, message: "⚠️ Incorrect password. Please try again." };
    }
  }

  // If new user and no match found, allow first-time demo login
  return { success: true, user: null };
}

// Export / Attach to window
window.apiGetCompanies = apiGetCompanies;
window.apiAddCompany = apiAddCompany;
window.apiUpdateCompany = apiUpdateCompany;
window.apiDeleteCompany = apiDeleteCompany;
window.apiGetApplications = apiGetApplications;
window.apiSubmitApplication = apiSubmitApplication;
window.apiWithdrawApplication = apiWithdrawApplication;
window.apiRegisterStudent = apiRegisterStudent;
window.apiAuthenticateStudent = apiAuthenticateStudent;
window.checkServerStatus = checkServerStatus;