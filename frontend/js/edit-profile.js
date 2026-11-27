/**
 * CampusConnect - Edit Profile & Resume Controller (edit-profile.js)
 * Manages the modal for updating academic 10th/12th scores, skills,
 * projects, and contact info in real-time across Profile & Resume pages!
 */

document.addEventListener("DOMContentLoaded", function () {
  initEditProfileModal();
});

function injectModalStyles() {
  if (document.getElementById("edit-profile-guaranteed-styles")) return;
  const style = document.createElement("style");
  style.id = "edit-profile-guaranteed-styles";
  style.textContent = `
    .modal-overlay {
      position: fixed !important;
      inset: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      background: rgba(15, 23, 42, 0.65) !important;
      backdrop-filter: blur(4px) !important;
      z-index: 99999 !important;
      display: none;
      align-items: center !important;
      justify-content: center !important;
      padding: 16px !important;
      box-sizing: border-box !important;
    }
    .modal-overlay.open {
      display: flex !important;
    }
    .modal-card {
      background: #ffffff !important;
      width: 100% !important;
      max-width: 660px !important;
      max-height: 88vh !important;
      height: auto !important;
      border-radius: 16px !important;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.3) !important;
      display: flex !important;
      flex-direction: column !important;
      overflow: hidden !important;
      position: relative !important;
      animation: modalFadeIn 0.2s ease-out !important;
    }
    @keyframes modalFadeIn {
      from { opacity: 0; transform: translateY(12px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .modal-header {
      padding: 16px 22px !important;
      background: #f8fafc !important;
      border-bottom: 1px solid #e2e8f0 !important;
      display: flex !important;
      justify-content: space-between !important;
      align-items: center !important;
      flex-shrink: 0 !important;
    }
    .modal-header h3 {
      margin: 0 !important;
      font-size: 16px !important;
      font-weight: 700 !important;
      color: #0f172a !important;
    }
    .modal-header .close-btn {
      background: #e2e8f0 !important;
      border: none !important;
      border-radius: 50% !important;
      width: 28px !important;
      height: 28px !important;
      cursor: pointer !important;
      display: grid !important;
      place-items: center !important;
      font-size: 13px !important;
      color: #475569 !important;
      transition: background 0.15s !important;
    }
    .modal-header .close-btn:hover {
      background: #cbd5e1 !important;
      color: #0f172a !important;
    }
    #editProfileForm {
      display: flex !important;
      flex-direction: column !important;
      flex: 1 1 auto !important;
      min-height: 0 !important;
      overflow: hidden !important;
      margin: 0 !important;
    }
    .modal-body {
      flex: 1 1 auto !important;
      min-height: 0 !important;
      max-height: calc(88vh - 130px) !important;
      overflow-y: scroll !important;
      overflow-x: hidden !important;
      -webkit-overflow-scrolling: touch !important;
      padding: 18px 22px !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 16px !important;
      scrollbar-width: thin !important;
      scrollbar-color: #94a3b8 #f1f5f9 !important;
    }
    .modal-body::-webkit-scrollbar {
      width: 8px !important;
      display: block !important;
    }
    .modal-body::-webkit-scrollbar-track {
      background: #f1f5f9 !important;
      border-radius: 4px !important;
    }
    .modal-body::-webkit-scrollbar-thumb {
      background: #94a3b8 !important;
      border-radius: 4px !important;
    }
    .modal-body::-webkit-scrollbar-thumb:hover {
      background: #64748b !important;
    }
    .modal-section {
      background: #f8fafc !important;
      border: 1px solid #e2e8f0 !important;
      border-radius: 12px !important;
      padding: 14px 16px !important;
    }
    .modal-section h4 {
      margin: 0 0 12px 0 !important;
      font-size: 13px !important;
      font-weight: 700 !important;
      color: #1e293b !important;
      letter-spacing: 0.3px !important;
    }
    .modal-grid-3 {
      display: grid !important;
      grid-template-columns: 2fr 1fr 1fr !important;
      gap: 10px !important;
    }
    .modal-grid-2 {
      display: grid !important;
      grid-template-columns: 1fr 1fr !important;
      gap: 10px !important;
    }
    @media (max-width: 600px) {
      .modal-grid-3, .modal-grid-2 {
        grid-template-columns: 1fr !important;
      }
    }
    .modal-field {
      display: flex !important;
      flex-direction: column !important;
      gap: 5px !important;
    }
    .modal-field label {
      font-size: 12px !important;
      font-weight: 600 !important;
      color: #475569 !important;
    }
    .modal-field input,
    .modal-field textarea {
      padding: 9px 12px !important;
      border: 1px solid #cbd5e1 !important;
      border-radius: 8px !important;
      font-size: 13px !important;
      font-family: inherit !important;
      color: #1e293b !important;
      background: #ffffff !important;
      width: 100% !important;
      box-sizing: border-box !important;
    }
    .modal-field input:focus,
    .modal-field textarea:focus {
      outline: none !important;
      border-color: #315be8 !important;
      box-shadow: 0 0 0 3px rgba(49, 91, 232, 0.15) !important;
    }
    .modal-footer {
      padding: 14px 22px !important;
      background: #f8fafc !important;
      border-top: 1px solid #e2e8f0 !important;
      display: flex !important;
      justify-content: flex-end !important;
      align-items: center !important;
      gap: 12px !important;
      flex-shrink: 0 !important;
    }
    .modal-btn {
      padding: 9px 18px !important;
      border-radius: 8px !important;
      font-size: 13px !important;
      font-weight: 600 !important;
      cursor: pointer !important;
      border: none !important;
      transition: all 0.15s !important;
    }
    .modal-btn.secondary {
      background: #e2e8f0 !important;
      color: #475569 !important;
    }
    .modal-btn.secondary:hover {
      background: #cbd5e1 !important;
      color: #0f172a !important;
    }
    .modal-btn.primary {
      background: #315be8 !important;
      color: #ffffff !important;
      box-shadow: 0 2px 8px rgba(49, 91, 232, 0.25) !important;
    }
    .modal-btn.primary:hover {
      background: #2546b8 !important;
    }
  `;
  document.head.appendChild(style);
}

function initEditProfileModal() {
  injectModalStyles();
  injectModalHtml();
  setupModalEvents();
}

function injectModalHtml() {
  if (document.getElementById("editProfileModal")) return;

  const modalHtml = `
    <div id="editProfileModal" class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="modal-card" style="max-height: 88vh; display: flex; flex-direction: column; overflow: hidden;">
        <div class="modal-header" style="flex-shrink: 0;">
          <h3 id="modalTitle">✏️ Edit Academic & Resume Details</h3>
          <button type="button" class="close-btn" id="modalCloseBtn" title="Close">✕</button>
        </div>

        <form id="editProfileForm" style="display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; overflow: hidden; margin: 0;">
          <div class="modal-body" style="flex: 1 1 auto; min-height: 0; max-height: calc(88vh - 130px); overflow-y: scroll; padding: 18px 22px;">

            <!-- 1. Academic Details (10th & 12th) -->
            <div class="modal-section">
              <h4>🎓 1. Academic Qualifications</h4>

              <div class="modal-field" style="margin-bottom: 12px;">
                <label>College / University Name:</label>
                <input type="text" id="editCollege" placeholder="e.g. GLA University, Mathura" required>
              </div>

              <div style="margin-bottom: 12px;">
                <label style="font-size: 12px; font-weight: 700; color: #1e293b; display: block; margin-bottom: 6px;">Class XII (Senior Secondary):</label>
                <div class="modal-grid-3">
                  <div class="modal-field">
                    <label>School / College Name</label>
                    <input type="text" id="edit12School" placeholder="e.g. St. Xavier's Senior Secondary" required>
                  </div>
                  <div class="modal-field">
                    <label>Percentage / Score</label>
                    <input type="text" id="edit12Score" placeholder="e.g. 78% or 8.2 CPI" required>
                  </div>
                  <div class="modal-field">
                    <label>Passing Year</label>
                    <input type="text" id="edit12Year" placeholder="e.g. 2021 – 2023" required>
                  </div>
                </div>
              </div>

              <div>
                <label style="font-size: 12px; font-weight: 700; color: #1e293b; display: block; margin-bottom: 6px;">Class X (Secondary):</label>
                <div class="modal-grid-3">
                  <div class="modal-field">
                    <label>School Name</label>
                    <input type="text" id="edit10School" placeholder="e.g. Delhi Public School" required>
                  </div>
                  <div class="modal-field">
                    <label>Percentage / Score</label>
                    <input type="text" id="edit10Score" placeholder="e.g. 84%" required>
                  </div>
                  <div class="modal-field">
                    <label>Passing Year</label>
                    <input type="text" id="edit10Year" placeholder="e.g. 2019 – 2021" required>
                  </div>
                </div>
              </div>
            </div>

            <!-- 2. Technical Skills -->
            <div class="modal-section">
              <h4>💻 2. Technical Skills</h4>
              <div class="modal-field">
                <label>Enter your skills (separated by comma):</label>
                <input type="text" id="editSkills" placeholder="e.g. Java, Python, HTML, CSS, JavaScript, React, SQL, Git">
                <small style="color: #64748b; font-size: 11px; margin-top: 3px;">These will appear as skill badges on your profile and resume.</small>
              </div>
            </div>

            <!-- 3. Key Academic Project -->
            <div class="modal-section">
              <h4>🚀 3. Resume Project Highlights</h4>
              <div class="modal-field" style="margin-bottom: 10px;">
                <label>Project Title:</label>
                <input type="text" id="editProjectTitle" placeholder="e.g. College Placement Management System">
              </div>
              <div class="modal-field">
                <label>Project Description & Tech Stack:</label>
                <textarea id="editProjectDesc" rows="3" placeholder="e.g. Full stack portal with REST API, student registration, eligibility filter and resume synchronization."></textarea>
              </div>
            </div>

            <!-- 4. Contact & Online Links -->
            <div class="modal-section">
              <h4>🌐 4. Contact & Links</h4>
              <div class="modal-grid-2">
                <div class="modal-field">
                  <label>Phone Number:</label>
                  <input type="text" id="editPhone" placeholder="e.g. +91 9812345678">
                </div>
                <div class="modal-field">
                  <label>City & State:</label>
                  <input type="text" id="editCity" placeholder="e.g. Mathura, Uttar Pradesh, India">
                </div>
              </div>
              <div class="modal-field" style="margin-top: 10px;">
                <label>GitHub or Portfolio Profile Link:</label>
                <input type="url" id="editGithub" placeholder="e.g. https://github.com/your-username">
              </div>
            </div>

          </div>

          <div class="modal-footer" style="flex-shrink: 0;">
            <button type="button" class="modal-btn secondary" id="cancelModalBtn">Cancel</button>
            <button type="submit" class="modal-btn primary" id="saveModalBtn">Save Details</button>
          </div>
        </form>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", modalHtml);
}

function setupModalEvents() {
  const modal = document.getElementById("editProfileModal");
  const form = document.getElementById("editProfileForm");
  const closeBtn = document.getElementById("modalCloseBtn");
  const cancelBtn = document.getElementById("cancelModalBtn");

  function openModal() {
    populateModalFields();
    if (modal) modal.classList.add("open");
  }

  function closeModal() {
    if (modal) modal.classList.remove("open");
  }

  // Trigger buttons (either by ID or class)
  document.querySelectorAll(".edit-trigger-btn, #openEditModalBtn").forEach(btn => {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      openModal();
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (cancelBtn) cancelBtn.addEventListener("click", closeModal);

  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
  }

  // Form Submission
  if (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      await saveModalData();
      closeModal();
    });
  }
}

function getStoredUser() {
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

function populateModalFields() {
  const user = getStoredUser();

  const collegeInput = document.getElementById("editCollege");
  const s12Input = document.getElementById("edit12School");
  const sc12Input = document.getElementById("edit12Score");
  const y12Input = document.getElementById("edit12Year");

  const s10Input = document.getElementById("edit10School");
  const sc10Input = document.getElementById("edit10Score");
  const y10Input = document.getElementById("edit10Year");

  const skillsInput = document.getElementById("editSkills");
  const projTitleInput = document.getElementById("editProjectTitle");
  const projDescInput = document.getElementById("editProjectDesc");

  const phoneInput = document.getElementById("editPhone");
  const cityInput = document.getElementById("editCity");
  const githubInput = document.getElementById("editGithub");

  if (collegeInput) collegeInput.value = user.college || "GLA University, Mathura";

  if (s12Input) s12Input.value = user.class12 ? user.class12.school : "Senior Secondary School";
  if (sc12Input) sc12Input.value = user.class12 ? user.class12.score : "78%";
  if (y12Input) y12Input.value = user.class12 ? user.class12.year : "2021 – 2023";

  if (s10Input) s10Input.value = user.class10 ? user.class10.school : "Secondary School";
  if (sc10Input) sc10Input.value = user.class10 ? user.class10.score : "84%";
  if (y10Input) y10Input.value = user.class10 ? user.class10.year : "2019 – 2021";

  if (skillsInput) {
    const skills = user.skills || ["Java", "HTML", "CSS", "JavaScript", "SQL", "Git & GitHub"];
    skillsInput.value = Array.isArray(skills) ? skills.join(", ") : skills;
  }

  if (projTitleInput) projTitleInput.value = user.project ? user.project.title : "Campus Placement Management System";
  if (projDescInput) projDescInput.value = user.project ? user.project.desc : "Full stack web application with REST API, student authentication, and dynamic resume syncing.";

  if (phoneInput) phoneInput.value = user.phone || "+91 98XXXXXXXX";
  if (cityInput) cityInput.value = user.city || "Mathura, Uttar Pradesh, India";
  if (githubInput) githubInput.value = user.github || "https://github.com";
}

async function saveModalData() {
  const user = getStoredUser();

  const college = document.getElementById("editCollege").value.trim();
  const s12 = document.getElementById("edit12School").value.trim();
  const sc12 = document.getElementById("edit12Score").value.trim();
  const y12 = document.getElementById("edit12Year").value.trim();

  const s10 = document.getElementById("edit10School").value.trim();
  const sc10 = document.getElementById("edit10Score").value.trim();
  const y10 = document.getElementById("edit10Year").value.trim();

  const rawSkills = document.getElementById("editSkills").value.trim();
  const skillsArray = rawSkills
    ? rawSkills.split(",").map(s => s.trim()).filter(s => s.length > 0)
    : ["Java", "HTML", "CSS", "Git"];

  const projTitle = document.getElementById("editProjectTitle").value.trim();
  const projDesc = document.getElementById("editProjectDesc").value.trim();

  const phone = document.getElementById("editPhone").value.trim();
  const city = document.getElementById("editCity").value.trim();
  const github = document.getElementById("editGithub").value.trim();

  // Update User Object
  user.college = college;
  user.class12 = { school: s12, score: sc12, year: y12 };
  user.class10 = { school: s10, score: sc10, year: y10 };
  user.skills = skillsArray;
  user.project = { title: projTitle, desc: projDesc };
  user.phone = phone;
  user.city = city;
  user.github = github;

  // 1. Save to Local Storage
  localStorage.setItem("currentUser", JSON.stringify(user));
  localStorage.setItem("cc_student_profile", JSON.stringify(user));

  // Also update in cc_students_list
  const localList = JSON.parse(localStorage.getItem("cc_students_list")) || [];
  const idx = localList.findIndex(s => String(s.rollNo) === String(user.rollNo));
  if (idx >= 0) {
    localList[idx] = Object.assign({}, localList[idx], user);
    localStorage.setItem("cc_students_list", JSON.stringify(localList));
  }

  // 2. Update JSON Server if online
  if (typeof checkServerStatus === "function") {
    const isOnline = await checkServerStatus();
    if (isOnline && user.id) {
      try {
        await fetch(`http://localhost:3000/students/${user.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(user)
        });
      } catch (err) {
        console.warn("Could not patch student to JSON server:", err);
      }
    }
  }

  // 3. Re-sync all DOM elements live across profile & resume!
  if (typeof syncDynamicUser === "function") {
    syncDynamicUser();
  }

  // Show Alert / Feedback
  alert("✓ Academic & Resume details updated successfully!\nYour Profile and Resume have been synchronized.");
}

window.initEditProfileModal = initEditProfileModal;
