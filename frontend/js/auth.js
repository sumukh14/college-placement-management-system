<<<<<<< HEAD
/**
 * CampusConnect - Authentication & Global Dynamic User Sync (auth.js)
 * Updates user name, avatar initials, roll number, email, course, and CGPA across ALL pages:
 * Navbar, Profile page, Resume page, Application Status page, and Dashboard!
 * Now supporting Multi-Course Registration & Real-time 10th/12th/Skills syncing!
 */

document.addEventListener("DOMContentLoaded", function () {
  setupAuthTabs();
  handleStudentLoginForm();
  handleStudentRegisterForm();
=======

document.addEventListener("DOMContentLoaded", function () {
  handleStudentLoginForm();
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
  handleAdminLoginForm();
  syncDynamicUser();
  setupLogout();
});

<<<<<<< HEAD
/* ================= 0. Auth Tab Switcher (Login / Register) ================= */
function setupAuthTabs() {
  const tabLogin = document.getElementById("tabLoginBtn");
  const tabRegister = document.getElementById("tabRegisterBtn");
  const loginForm = document.getElementById("studentLoginForm");
  const registerForm = document.getElementById("studentRegisterForm");
  const portalSubheading = document.getElementById("portalSubheading");
  const linkToRegister = document.getElementById("linkToRegister");
  const linkToLogin = document.getElementById("linkToLogin");
  const alertBox = document.getElementById("authAlert");

  if (!tabLogin || !tabRegister || !loginForm || !registerForm) return;

  function switchToLogin() {
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    tabLogin.setAttribute("aria-selected", "true");
    tabRegister.setAttribute("aria-selected", "false");
    loginForm.style.display = "block";
    registerForm.style.display = "none";
    if (portalSubheading) portalSubheading.textContent = "Student Portal Sign In";
    if (alertBox) alertBox.style.display = "none";
  }

  function switchToRegister() {
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
    tabRegister.setAttribute("aria-selected", "true");
    tabLogin.setAttribute("aria-selected", "false");
    loginForm.style.display = "none";
    registerForm.style.display = "block";
    if (portalSubheading) portalSubheading.textContent = "Create Student Profile";
    if (alertBox) alertBox.style.display = "none";
  }

  tabLogin.addEventListener("click", switchToLogin);
  tabRegister.addEventListener("click", switchToRegister);

  if (linkToRegister) {
    linkToRegister.addEventListener("click", function (e) {
      e.preventDefault();
      switchToRegister();
    });
  }

  if (linkToLogin) {
    linkToLogin.addEventListener("click", function (e) {
      e.preventDefault();
      switchToLogin();
    });
  }
}

/* ================= 1. Student Login Form Validation ================= */
function handleStudentLoginForm() {
  const form = document.getElementById("studentLoginForm");
  const nameInput = document.getElementById("studentName");
  const rollInput = document.getElementById("rollNo");
  const passInput = document.getElementById("password");
  const alertBox = document.getElementById("authAlert");

  if (!form || !rollInput) return;

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    const name = nameInput ? nameInput.value.trim() : "";
    const roll = rollInput.value.trim();
    const pass = passInput ? passInput.value.trim() : "";

    // 1. Validation: 6 to 12 digits for Roll Number
    if (!/^\d{6,12}$/.test(roll)) {
      showAuthAlert(alertBox, "⚠️ Roll Number must be between 6 and 12 digits.", "error");
=======
/* ================= 1. Student Login Form Validation ================= */
function handleStudentLoginForm() {
  const form = document.querySelector('form[action="dashboard.html"]') || document.querySelector("form");
  const nameInput = document.getElementById("studentName");
  const rollInput = document.getElementById("rollNo");
  const passInput = document.getElementById("password");

  if (!form || !nameInput || !rollInput) return;

  // Error message placeholder
  let errorMsg = document.getElementById("loginError");
  if (!errorMsg) {
    errorMsg = document.createElement("p");
    errorMsg.id = "loginError";
    errorMsg.style.cssText = "color: #EF4444; font-size: 13px; font-weight: 600; text-align: center; margin: 12px 0; display: none; background: #FEE2E2; padding: 8px 12px; border-radius: 6px;";
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) form.insertBefore(errorMsg, submitBtn);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const name = nameInput.value.trim();
    const roll = rollInput.value.trim();
    const pass = passInput ? passInput.value.trim() : "";

    // Validation: Letters and spaces only
    const nameRegex = /^[a-zA-Z\s]+$/;
    if (!nameRegex.test(name) || name.length < 2) {
      showError(errorMsg, "⚠️ Name must contain letters only (minimum 2 characters).");
      nameInput.focus();
      return;
    }

    // Validation: 6 to 12 digits for Roll Number
    if (!/^\d{6,12}$/.test(roll)) {
      showError(errorMsg, "⚠️ Roll Number must be between 6 and 12 digits.");
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
      rollInput.focus();
      return;
    }

<<<<<<< HEAD
    // 2. Validation: Letters only for name if provided
    if (name) {
      const nameRegex = /^[a-zA-Z\s]+$/;
      if (!nameRegex.test(name) || name.length < 2) {
        showAuthAlert(alertBox, "⚠️ Name must contain letters only (minimum 2 characters).", "error");
        nameInput.focus();
        return;
      }
    }

    // 3. Validation: Password Pattern Check
    const passCheck = checkPasswordPattern(pass);
    if (!passCheck.valid) {
      showAuthAlert(alertBox, passCheck.message, "error");
=======
        // Validation: Strong Password Pattern (min 8 chars, letters, numbers, and special character)
    const passCheck = checkPasswordPattern(pass);
    if (!passCheck.valid) {
      showError(errorMsg, passCheck.message);
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
      if (passInput) passInput.focus();
      return;
    }

<<<<<<< HEAD
    // 4. API Authentication Verification against registered database
    if (typeof apiAuthenticateStudent === "function") {
      const authResult = await apiAuthenticateStudent(roll, pass);
      if (!authResult.success) {
        showAuthAlert(alertBox, authResult.message, "error");
        return;
      }

      // If matched registered user in API / LocalStore
      if (authResult.user) {
        const u = authResult.user;
        const userSession = Object.assign({
          role: "student",
          id: u.id || `stu-${u.rollNo}`,
          name: u.name || name || "Student User",
          rollNo: u.rollNo,
          email: u.email || `${(u.name || "student").toLowerCase().replace(/\s+/g, ".")}@college.edu`,
          degree: u.degree || "B.Tech",
          branch: u.branch || "CSE",
          cpi: parseFloat(u.cpi) || 7.8,
          backlogs: parseInt(u.backlogs, 10) || 0
        }, u);

        localStorage.setItem("currentUser", JSON.stringify(userSession));
        localStorage.setItem("cc_student_profile", JSON.stringify(userSession));
        window.location.href = "dashboard.html";
        return;
      }
    }

    // Fallback if not previously registered in DB
    const finalName = name || "Student User";
    const emailFormatted = `${finalName.toLowerCase().replace(/\s+/g, ".")}@college.edu`;
    const userSession = {
      role: "student",
      name: finalName,
=======
    // Save Active Session in localStorage
    const emailFormatted = `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`;
    const userSession = {
      role: "student",
      name: name,
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
      rollNo: roll,
      email: emailFormatted,
      degree: "B.Tech",
      branch: "CSE",
<<<<<<< HEAD
      cpi: 7.8,
=======
      cpi: 7.6,
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
      backlogs: 0
    };

    localStorage.setItem("currentUser", JSON.stringify(userSession));
    localStorage.setItem("cc_student_profile", JSON.stringify(userSession));
<<<<<<< HEAD
=======

    // Redirect to Dashboard
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
    window.location.href = "dashboard.html";
  });
}

<<<<<<< HEAD
/* ================= 2. Student Registration Form ================= */
function handleStudentRegisterForm() {
  const form = document.getElementById("studentRegisterForm");
  const alertBox = document.getElementById("authAlert");

  if (!form) return;

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const name = document.getElementById("regName").value.trim();
    const course = document.getElementById("regCourse") ? document.getElementById("regCourse").value.trim() : "B.Tech";
    const branch = document.getElementById("regBranch").value.trim();
    const rollNo = document.getElementById("regRollNo").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const cpiStr = document.getElementById("regCpi").value.trim();
    const backlogsStr = document.getElementById("regBacklogs").value.trim();
    const pass = document.getElementById("regPassword").value.trim();
    const confirmPass = document.getElementById("regConfirmPassword").value.trim();

    // 1. Name Check
    if (!/^[a-zA-Z\s]+$/.test(name) || name.length < 2) {
      showAuthAlert(alertBox, "⚠️ Full Name must contain letters only (minimum 2 characters).", "error");
      document.getElementById("regName").focus();
      return;
    }

    // 2. Roll No Check
    if (!/^\d{6,12}$/.test(rollNo)) {
      showAuthAlert(alertBox, "⚠️ Roll Number must be between 6 and 12 digits.", "error");
      document.getElementById("regRollNo").focus();
      return;
    }

    // 3. Email Check
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showAuthAlert(alertBox, "⚠️ Please enter a valid college email address.", "error");
      document.getElementById("regEmail").focus();
      return;
    }

    // 4. CGPA Check
    const cpi = parseFloat(cpiStr);
    if (isNaN(cpi) || cpi < 0 || cpi > 10) {
      showAuthAlert(alertBox, "⚠️ CGPA must be a valid number between 0.0 and 10.0.", "error");
      document.getElementById("regCpi").focus();
      return;
    }

    // 5. Backlogs Check
    const backlogs = parseInt(backlogsStr, 10);
    if (isNaN(backlogs) || backlogs < 0) {
      showAuthAlert(alertBox, "⚠️ Backlogs cannot be negative.", "error");
      document.getElementById("regBacklogs").focus();
      return;
    }

    // 6. Password Policy Check
    const passCheck = checkPasswordPattern(pass);
    if (!passCheck.valid) {
      showAuthAlert(alertBox, passCheck.message, "error");
      document.getElementById("regPassword").focus();
      return;
    }

    // 7. Password Match Check
    if (pass !== confirmPass) {
      showAuthAlert(alertBox, "⚠️ Password and Confirm Password do not match.", "error");
      document.getElementById("regConfirmPassword").focus();
      return;
    }

    // Prepare Student Object with Course / Degree & Defaults
    const studentData = {
      id: "stu-" + rollNo,
      name: name,
      rollNo: rollNo,
      degree: course,
      branch: branch,
      email: email,
      cpi: cpi,
      backlogs: backlogs,
      password: pass,
      phone: "+91 98XXXXXXXX",
      city: "Mathura, Uttar Pradesh, India",
      college: "GLA University, Mathura",
      class12: { school: "Senior Secondary School", score: "78%", year: "2021 – 2023" },
      class10: { school: "Secondary School", score: "84%", year: "2019 – 2021" },
      skills: ["Java", "HTML", "CSS", "JavaScript", "SQL", "Git & GitHub"],
      project: {
        title: "Campus Placement Management System",
        desc: "Web portal with REST API, student authentication, eligibility checker, and live resume builder."
      },
      registeredAt: new Date().toISOString()
    };

    // Save via API / LocalStorage
    showAuthAlert(alertBox, "Creating account & registering via API...", "success");

    if (typeof apiRegisterStudent === "function") {
      await apiRegisterStudent(studentData);
    }

    // Set Active Session
    localStorage.setItem("currentUser", JSON.stringify(studentData));
    localStorage.setItem("cc_student_profile", JSON.stringify(studentData));

    showAuthAlert(alertBox, `✓ Registration successful! Welcome, ${name} (${course}). Redirecting...`, "success");

    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 900);
  });
}

/* ================= 3. Admin Login Form Validation ================= */
=======
/* ================= 2. Admin Login Form Validation ================= */
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
function handleAdminLoginForm() {
  const form = document.querySelector('form[action="admin-dashboard.html"]');
  const staffInput = document.getElementById("staffId");
  const passInput = document.getElementById("adminPassword");

  if (!form || !staffInput) return;

  let errorMsg = document.getElementById("adminLoginError");
  if (!errorMsg) {
    errorMsg = document.createElement("p");
    errorMsg.id = "adminLoginError";
    errorMsg.style.cssText = "color: #EF4444; font-size: 13px; font-weight: 600; text-align: center; margin: 12px 0; display: none; background: #FEE2E2; padding: 8px 12px; border-radius: 6px;";
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) form.insertBefore(errorMsg, submitBtn);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const staffId = staffInput.value.trim();
    const pass = passInput ? passInput.value.trim() : "";

    if (staffId.length < 4) {
      showError(errorMsg, "⚠️ Please enter a valid Staff ID or Email.");
      staffInput.focus();
      return;
    }

<<<<<<< HEAD
    const passCheck = checkPasswordPattern(pass);
    if (!passCheck.valid) {
      showError(errorMsg, passCheck.message);
=======
    if (pass.length < 4) {
      showError(errorMsg, "⚠️ Password must be at least 4 characters long.");
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
      if (passInput) passInput.focus();
      return;
    }

    localStorage.setItem("currentUser", JSON.stringify({
      role: "admin",
      name: "Admin Officer",
      staffId: staffId
    }));

    window.location.href = "admin-dashboard.html";
  });
}

<<<<<<< HEAD
// Strong Password Validator
=======
function showError(elem, text) {
  elem.textContent = text;
  elem.style.display = "block";
}

>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
function checkPasswordPattern(pass) {
  if (pass.length < 8) {
    return { valid: false, message: "⚠️ Password must be at least 8 characters long." };
  }
  if (!/[a-zA-Z]/.test(pass)) {
    return { valid: false, message: "⚠️ Password must contain at least one letter." };
  }
  if (!/\d/.test(pass)) {
    return { valid: false, message: "⚠️ Password must contain at least one number (0-9)." };
  }
  if (!/[!@#$%^&*(),.?":{}|<>_\-+=\\/\[\]~`]/.test(pass)) {
    return { valid: false, message: "⚠️ Password must contain at least one special character (e.g. @, #, $, !, %)." };
  }
  return { valid: true };
}

<<<<<<< HEAD
function showAuthAlert(elem, text, type) {
  if (!elem) return;
  elem.textContent = text;
  elem.className = "auth-msg " + (type === "success" ? "success" : "error");
  elem.style.display = "block";
}

function showError(elem, text) {
  elem.textContent = text;
  elem.style.display = "block";
}

/* ================= 4. Global Dynamic User Sync Across Pages ================= */
=======
/* ================= 3. Global Dynamic User Sync ================= */
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
function syncDynamicUser() {
  const storedUser = localStorage.getItem("currentUser");
  if (!storedUser) return;

  let user;
  try {
    user = JSON.parse(storedUser);
  } catch (err) {
    return;
  }

  if (!user || !user.name) return;

  const initials = getInitials(user.name);
<<<<<<< HEAD
  const userDegree = user.degree || "B.Tech";
  const userBranch = user.branch || "CSE";
  const userCpi = typeof user.cpi !== "undefined" ? Number(user.cpi).toFixed(1) : "7.8";
  const userCollege = user.college || "GLA University, Mathura";
=======
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218

  // A. Topbar Navbar (All Pages)
  const userChip = document.querySelector(".topbar .user-chip");
  if (userChip) {
    const avatar = userChip.querySelector(".avatar");
    const nameSpan = userChip.querySelector("span:last-child");
    if (avatar) avatar.textContent = initials;
    if (nameSpan) nameSpan.textContent = user.name;
  }

  // B. Resume Page (resume.html)
  const resumePhoto = document.querySelector(".resume-header .profile-photo");
<<<<<<< HEAD
  if (resumePhoto) resumePhoto.textContent = initials;

  const resumeName = document.querySelector(".resume-header h1");
  if (resumeName) resumeName.textContent = user.name;

  const resumeContact = document.querySelector(".resume-header .contact");
  if (resumeContact) {
    const locationPara = resumeContact.querySelectorAll("p")[0];
    if (locationPara && user.city) {
      locationPara.textContent = user.city;
    }

    const phoneEmailPara = resumeContact.querySelectorAll("p")[1];
    if (phoneEmailPara && user.email) {
      phoneEmailPara.textContent = `${user.phone || "+91 98XXXXXXXX"} · ${user.email}`;
    }

    const linksPara = resumeContact.querySelectorAll("p")[2];
    if (linksPara && user.github) {
      const ghAnchor = linksPara.querySelector("a");
      if (ghAnchor) ghAnchor.href = user.github;
    }
  }

  // Update Resume Degree / Education Section!
  const resumeEducationRows = document.querySelectorAll(".resume-section:nth-of-type(2) .resume-row");
  if (resumeEducationRows.length >= 1) {
    // Row 1: College / Degree
    const collegeRow = resumeEducationRows[0];
    const degreeHeading = collegeRow.querySelector(".details h3");
    if (degreeHeading) {
      if (userDegree.toUpperCase() === "BCA") {
        degreeHeading.textContent = "Bachelor of Computer Applications (BCA)";
      } else if (userDegree.toUpperCase() === "MCA") {
        degreeHeading.textContent = "Master of Computer Applications (MCA)";
      } else if (userDegree.toUpperCase() === "B.TECH") {
        degreeHeading.textContent = `Bachelor of Technology (B.Tech) – ${userBranch}`;
      } else {
        degreeHeading.textContent = `${userDegree} – ${userBranch}`;
      }
    }

    const collegePara = collegeRow.querySelector(".details p strong");
    if (collegePara) collegePara.textContent = userCollege;

    const detailParagraphs = collegeRow.querySelectorAll(".details p");
    detailParagraphs.forEach(p => {
      const text = p.textContent.toLowerCase();
      if (text.includes("specialization")) {
        p.textContent = `Specialization: ${userBranch}`;
      }
      if (text.includes("cpi")) {
        p.textContent = `Current CPI: ${userCpi} / 10`;
      }
    });

    // Row 2: Class XII
    if (resumeEducationRows.length >= 2 && user.class12) {
      const r12 = resumeEducationRows[1];
      const date12 = r12.querySelector(".date");
      const school12 = r12.querySelector(".details p strong");
      const score12 = r12.querySelectorAll(".details p")[1];

      if (date12 && user.class12.year) date12.textContent = user.class12.year;
      if (school12 && user.class12.school) school12.textContent = user.class12.school;
      if (score12 && user.class12.score) score12.textContent = `Percentage: ${user.class12.score}`;
    }

    // Row 3: Class X
    if (resumeEducationRows.length >= 3 && user.class10) {
      const r10 = resumeEducationRows[2];
      const date10 = r10.querySelector(".date");
      const school10 = r10.querySelector(".details p strong");
      const score10 = r10.querySelectorAll(".details p")[1];

      if (date10 && user.class10.year) date10.textContent = user.class10.year;
      if (school10 && user.class10.school) school10.textContent = user.class10.school;
      if (score10 && user.class10.score) score10.textContent = `Percentage: ${user.class10.score}`;
    }
  }

  // Update Resume Objective
  const objectivePara = document.querySelector(".resume-section:nth-of-type(1) .section-content p");
  if (objectivePara) {
    if (user.objective) {
      objectivePara.textContent = user.objective;
    } else {
      const streamName = userDegree.toUpperCase() === "BCA" ? "Computer Applications (BCA)" : (userBranch || "Computer Science");
      objectivePara.textContent = `Motivated ${streamName} student with an interest in software development, web technologies, and system engineering. Eager to apply technical knowledge, solve real-world problems, and contribute effectively through placement opportunities.`;
    }
  }

  // Update Resume Project
  if (user.project) {
    const resumeProject = document.querySelector(".resume-section:nth-of-type(4) .resume-row .details");
    if (resumeProject) {
      const pTitle = resumeProject.querySelector("h3");
      const pLi = resumeProject.querySelector("ul li");
      if (pTitle && user.project.title) pTitle.textContent = user.project.title;
      if (pLi && user.project.desc) pLi.textContent = user.project.desc;
    }
  }

  // Update Resume Skills list
  if (user.skills && Array.isArray(user.skills) && user.skills.length > 0) {
    const progSkills = document.querySelectorAll(".skill-row .skill-info");
    if (progSkills.length >= 1) {
      progSkills[0].textContent = user.skills.slice(0, 4).join(" · ");
    }
    if (progSkills.length >= 2 && user.skills.length > 4) {
      progSkills[1].textContent = user.skills.slice(4).join(" · ");
=======
  if (resumePhoto) {
    resumePhoto.textContent = initials;
  }

  const resumeName = document.querySelector(".resume-header h1");
  if (resumeName) {
    resumeName.textContent = user.name;
  }

  const resumeContact = document.querySelector(".resume-header .contact");
  if (resumeContact && user.email) {
    const phoneEmailPara = resumeContact.querySelectorAll("p")[1];
    if (phoneEmailPara) {
      phoneEmailPara.textContent = `+91 98XXXXXXXX · ${user.email}`;
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
    }
  }

  // C. Application Status Page (application-status.html)
  const statusInfoCard = document.querySelector(".student-info");
  if (statusInfoCard) {
    const statusAvatar = statusInfoCard.querySelector(".avatar");
    const statusName = statusInfoCard.querySelector("h2");
    const statusRoll = statusInfoCard.querySelector("p");

    if (statusAvatar) statusAvatar.textContent = initials;
    if (statusName) statusName.textContent = user.name;
    if (statusRoll && user.rollNo) {
<<<<<<< HEAD
      statusRoll.textContent = `Roll No: ${user.rollNo} | ${userDegree} (${userBranch})`;
=======
      statusRoll.textContent = `Roll No: ${user.rollNo} | ${user.branch || "CSE"}`;
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
    }
  }

  // D. Dashboard Welcome Greeting (dashboard.html)
  const welcomeH2 = document.querySelector(".welcome h2");
  if (welcomeH2 && user.name && user.role !== "admin") {
    welcomeH2.textContent = `Welcome, ${user.name} 👋`;
  }

  // E. Profile Page (profile.html)
  const profileHeroAvatar = document.querySelector(".profile-hero .big-avatar");
  if (profileHeroAvatar) profileHeroAvatar.textContent = initials;

  const profileHeroName = document.querySelector(".profile-hero .identity h2");
  if (profileHeroName) profileHeroName.textContent = user.name;

<<<<<<< HEAD
  const profileHeroDegreeP = document.querySelector(".profile-hero .identity > div > p");
  if (profileHeroDegreeP) {
    profileHeroDegreeP.textContent = `${userDegree} · ${userBranch}`;
  }

=======
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
  const enrollmentMeta = document.querySelector(".meta-line span:first-child");
  if (enrollmentMeta && user.rollNo) {
    enrollmentMeta.textContent = `Enrollment: ${user.rollNo}`;
  }

<<<<<<< HEAD
  const collegeMeta = document.querySelector(".meta-line span:nth-child(2)");
  if (collegeMeta) {
    collegeMeta.textContent = userCollege;
  }

=======
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
  document.querySelectorAll(".detail-grid .detail").forEach(function (detail) {
    const label = detail.querySelector("span")?.textContent?.trim().toLowerCase();
    const strong = detail.querySelector("strong");
    if (!strong) return;

    if (label?.includes("full name")) strong.textContent = user.name;
<<<<<<< HEAD
    if (label?.includes("roll number")) strong.textContent = user.rollNo;
    if (label?.includes("email")) strong.textContent = user.email;
    if (label?.includes("phone") && user.phone) strong.textContent = user.phone;
    if (label?.includes("degree")) strong.textContent = userDegree;
    if (label?.includes("branch")) strong.textContent = userBranch;
  });

  // Academic Summary Metrics in profile.html
  const academicMetrics = document.querySelectorAll(".academic-summary .metric strong");
  if (academicMetrics.length >= 2) {
    academicMetrics[0].innerHTML = `${userCpi}<span>/10</span>`;
    if (typeof user.backlogs !== "undefined") academicMetrics[1].textContent = user.backlogs;
  }

  // Academic Table in profile.html (Row 2: College, Row 3: Class XII, Row 4: Class X)
  const academicTableRows = document.querySelectorAll(".academic-table .table-row");
  if (academicTableRows.length >= 2) {
    // College Row
    const collegeRow = academicTableRows[1];
    const qualSpan = collegeRow.querySelector("span:first-child");
    const instSpan = collegeRow.querySelector("span:nth-child(2)");
    const qualScore = collegeRow.querySelector("strong");
    if (qualSpan) qualSpan.textContent = `${userDegree} ${userBranch}`.trim();
    if (instSpan) instSpan.textContent = userCollege;
    if (qualScore) qualScore.textContent = `${userCpi} CPI`;
  }

  if (academicTableRows.length >= 3 && user.class12) {
    // Class XII Row
    const row12 = academicTableRows[2];
    const inst12 = row12.querySelector("span:nth-child(2)");
    const score12 = row12.querySelector("strong");
    if (inst12 && user.class12.school) inst12.textContent = user.class12.school;
    if (score12 && user.class12.score) score12.textContent = user.class12.score;
  }

  if (academicTableRows.length >= 4 && user.class10) {
    // Class X Row
    const row10 = academicTableRows[3];
    const inst10 = row10.querySelector("span:nth-child(2)");
    const score10 = row10.querySelector("strong");
    if (inst10 && user.class10.school) inst10.textContent = user.class10.school;
    if (score10 && user.class10.score) score10.textContent = user.class10.score;
  }

  // Skills List in profile.html
  if (user.skills && Array.isArray(user.skills) && user.skills.length > 0) {
    const skillListContainer = document.querySelector(".skill-list");
    if (skillListContainer) {
      skillListContainer.innerHTML = user.skills.map(s => `<span>${escapeHtml(s)}</span>`).join("");
    }
  }

  // Resume Highlights in profile.html
  if (user.project) {
    const firstResumeItem = document.querySelector(".resume-item div");
    if (firstResumeItem) {
      const pStrong = firstResumeItem.querySelector("strong");
      const pP = firstResumeItem.querySelector("p");
      if (pStrong && user.project.title) pStrong.textContent = user.project.title;
      if (pP && user.project.desc) pP.textContent = user.project.desc;
    }
  }
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
=======
    if (label?.includes("roll number") && user.rollNo) strong.textContent = user.rollNo;
    if (label?.includes("email") && user.email) strong.textContent = user.email;
  });
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
}

function getInitials(fullName) {
  if (!fullName) return "SK";
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

<<<<<<< HEAD
/* ================= 5. Logout Session Handler ================= */
=======
/* ================= 4. Logout Session Handler ================= */
>>>>>>> 8d44d6ef2b3653c6afb8dfd43d4cf599e578d218
function setupLogout() {
  document.querySelectorAll('a[href*="index.html"]').forEach(function (link) {
    if (link.textContent.toLowerCase().includes("logout")) {
      link.addEventListener("click", function () {
        localStorage.removeItem("currentUser");
      });
    }
  });
}