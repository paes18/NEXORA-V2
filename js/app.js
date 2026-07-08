// ==========================================================
// NEXORA — app.js (versi 100% client-side, tanpa server)
// Semua data disimpan di localStorage browser ini saja.
// ==========================================================

// ---------- KONFIGURASI ----------
// PERHATIAN: karena ini murni client-side, kode & password di bawah
// bisa dilihat siapa saja lewat "View Source" / Dev Tools browser.
// Jangan gunakan untuk data yang benar-benar rahasia/sensitif.

const ACCESS_KEY = "NEXORA-TEAM-2026"; // ganti sesuai kebutuhan

const USERS = [
  { email: "faiz@gmail.com", password: "12345678", name: "Faiz" },
  { email: "rizaldi@gmail.com", password: "12345678", name: "Rizaldi" },
  { email: "hilmy@gmail.com", password: "12345678", name: "Hilmy" },
  { email: "yuda@gmail.com", password: "12345678", name: "Yuda" },
  { email: "gibran@gmail.com", password: "12345678", name: "Gibran" },
  { email: "rasya@gmail.com", password: "12345678", name: "Rasya" },
];

const DEFAULT_PROJECTS = [
  {
    id: "proj-001",
    name: "Website Rebranding Nexora",
    description: "Redesign tampilan dan struktur website perusahaan.",
    owner: "Faiz",
    status: "In Progress",
    progress: 65,
    merged: false,
    lastUpdated: "2026-07-05",
    files: [], // { name, dataUrl }
  },
  {
    id: "proj-002",
    name: "Laporan Keuangan Q2",
    description: "Kompilasi laporan keuangan kuartal 2 dari seluruh divisi.",
    owner: "Rizaldi",
    status: "In Progress",
    progress: 40,
    merged: false,
    lastUpdated: "2026-07-04",
    files: [],
  },
  {
    id: "proj-003",
    name: "Riset Kompetitor",
    description: "Kumpulan data dan analisis kompetitor untuk strategi 2026.",
    owner: "Hilmy",
    status: "Completed",
    progress: 100,
    merged: true,
    lastUpdated: "2026-06-28",
    files: [],
  },
];

const DEFAULT_ACTIVITIES = [
  { user: "Faiz", action: "mengunggah 3 file baru ke", target: "Website Rebranding Nexora", time: "2 jam lalu" },
  { user: "Rizaldi", action: "memperbarui progres", target: "Laporan Keuangan Q2", time: "5 jam lalu" },
  { user: "Hilmy", action: "menyelesaikan penggabungan (merge) pada", target: "Riset Kompetitor", time: "Kemarin" },
  { user: "Yuda", action: "menambahkan komentar pada", target: "Website Rebranding Nexora", time: "Kemarin" },
  { user: "Gibran", action: "membuat proyek baru", target: "Laporan Keuangan Q2", time: "2 hari lalu" },
];

// ---------- STORAGE HELPERS ----------
const LS_GATE = "nexora_gate_ok";
const LS_USER = "nexora_session_user"; // sessionStorage: hilang saat tab ditutup
const LS_PROJECTS = "nexora_projects";
const LS_ACTIVITIES = "nexora_activities";

function getProjects() {
  const raw = localStorage.getItem(LS_PROJECTS);
  if (!raw) {
    localStorage.setItem(LS_PROJECTS, JSON.stringify(DEFAULT_PROJECTS));
    return JSON.parse(JSON.stringify(DEFAULT_PROJECTS));
  }
  return JSON.parse(raw);
}
function saveProjects(projects) {
  localStorage.setItem(LS_PROJECTS, JSON.stringify(projects));
}
function getActivities() {
  const raw = localStorage.getItem(LS_ACTIVITIES);
  if (!raw) {
    localStorage.setItem(LS_ACTIVITIES, JSON.stringify(DEFAULT_ACTIVITIES));
    return JSON.parse(JSON.stringify(DEFAULT_ACTIVITIES));
  }
  return JSON.parse(raw);
}
function addActivity(activity) {
  const activities = getActivities();
  activities.unshift(activity);
  localStorage.setItem(LS_ACTIVITIES, JSON.stringify(activities));
}

// ---------- TOAST ----------
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

// ---------- VIEW SWITCHING ----------
function showView(viewId) {
  ["gateView", "loginView", "dashboardView"].forEach((id) => {
    document.getElementById(id).style.display = id === viewId ? "" : "none";
  });
}

function initApp() {
  const gateOk = localStorage.getItem(LS_GATE) === "1";
  const user = sessionStorage.getItem(LS_USER);

  if (!gateOk) {
    showView("gateView");
  } else if (!user) {
    showView("loginView");
  } else {
    showView("dashboardView");
    renderDashboard();
  }
}

// ---------- GATE ----------
document.getElementById("gateForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("gateKey").value.trim();
  const errorEl = document.getElementById("gateError");

  if (input === ACCESS_KEY) {
    localStorage.setItem(LS_GATE, "1");
    errorEl.textContent = "";
    showView("loginView");
  } else {
    errorEl.textContent = "Kode akses salah. Hubungi admin tim Anda.";
  }
});

// ---------- LOGIN ----------
document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value;
  const errorEl = document.getElementById("loginError");

  const found = USERS.find((u) => u.email === email && u.password === password);
  if (!found) {
    errorEl.textContent = "Email atau password salah.";
    return;
  }

  errorEl.textContent = "";
  sessionStorage.setItem(LS_USER, JSON.stringify({ email: found.email, name: found.name }));
  showView("dashboardView");
  renderDashboard();
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem(LS_USER);
  showView("loginView");
});

// ---------- RESET DATA ----------
document.getElementById("resetDataLink").addEventListener("click", (e) => {
  e.preventDefault();
  if (confirm("Yakin ingin reset semua data project & aktivitas ke kondisi awal?")) {
    localStorage.removeItem(LS_PROJECTS);
    localStorage.removeItem(LS_ACTIVITIES);
    renderDashboard();
    showToast("Data berhasil direset.");
  }
});

// ---------- RENDER DASHBOARD ----------
function renderDashboard() {
  const user = JSON.parse(sessionStorage.getItem(LS_USER) || "{}");
  document.getElementById("userName").textContent = user.name || "-";
  document.getElementById("userEmail").textContent = user.email || "-";
  document.getElementById("userAvatar").textContent = (user.name || "?").charAt(0).toUpperCase();

  const projects = getProjects();
  const activities = getActivities();

  renderStats(projects);
  renderProjects(projects);
  renderActivities(activities);
}

function renderStats(projects) {
  const total = projects.length;
  const completed = projects.filter((p) => p.status === "Completed").length;
  const inProgress = total - completed;

  document.getElementById("statsGrid").innerHTML = `
    <div class="stat-card">
      <div class="stat-value">${total}</div>
      <div class="stat-label">Total Proyek</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${inProgress}</div>
      <div class="stat-label">Sedang Berjalan</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${completed}</div>
      <div class="stat-label">Selesai / Sudah Digabung</div>
    </div>
  `;
}

function renderProjects(projects) {
  const list = document.getElementById("projectsList");
  list.innerHTML = projects
    .map((p) => {
      const badgeClass = p.status === "Completed" ? "badge-completed" : "badge-progress";
      const fileCount = (p.files || []).length;
      return `
      <div class="project-card" data-id="${p.id}">
        <span class="badge ${badgeClass}">${p.status}</span>
        <h3>${p.name}</h3>
        <p class="desc">${p.description}</p>
        <p class="file-count">${fileCount} file terupload${p.merged ? " · sudah digabung" : ""}</p>
        <div class="progress-track">
          <div class="progress-fill" style="width:${p.progress}%"></div>
        </div>
        <div class="card-actions">
          <button class="btn-ghost" onclick="openUploadModal('${p.id}')">Upload File</button>
          <button class="btn-secondary" onclick="mergeProject('${p.id}')">Merge</button>
          <button class="btn-primary" onclick="downloadProjectZip('${p.id}')" ${fileCount === 0 ? "disabled" : ""}>Download ZIP</button>
          <button class="btn-ghost" onclick="downloadReport('${p.id}')">Report PDF</button>
        </div>
      </div>`;
    })
    .join("");
}

function renderActivities(activities) {
  document.getElementById("activityList").innerHTML = activities
    .map(
      (a) => `
      <li>
        <span class="activity-time">${a.time}</span>
        <b>${a.user}</b> ${a.action} <b>${a.target}</b>
      </li>`
    )
    .join("");
}

// ---------- UPLOAD ----------
let activeUploadProjectId = null;

function openUploadModal(projectId) {
  const project = getProjects().find((p) => p.id === projectId);
  activeUploadProjectId = projectId;
  document.getElementById("uploadModalProjectName").textContent = project ? project.name : "";
  document.getElementById("uploadModal").classList.add("open");
}
window.openUploadModal = openUploadModal;

document.getElementById("cancelUploadBtn").addEventListener("click", () => {
  document.getElementById("uploadModal").classList.remove("open");
  document.getElementById("fileInput").value = "";
});

document.getElementById("confirmUploadBtn").addEventListener("click", async () => {
  const fileInput = document.getElementById("fileInput");
  const files = Array.from(fileInput.files || []);
  if (files.length === 0) {
    showToast("Pilih minimal satu file.");
    return;
  }

  try {
    const readFile = (file) =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve({ name: file.name, dataUrl: reader.result });
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

    const readResults = await Promise.all(files.map(readFile));

    const projects = getProjects();
    const idx = projects.findIndex((p) => p.id === activeUploadProjectId);
    if (idx === -1) return;

    projects[idx].files = [...(projects[idx].files || []), ...readResults];
    saveProjects(projects);

    const user = JSON.parse(sessionStorage.getItem(LS_USER) || "{}");
    addActivity({
      user: user.name || "Seseorang",
      action: "mengunggah file ke",
      target: projects[idx].name,
      time: "Baru saja",
    });

    showToast(`Berhasil upload ${readResults.length} file.`);
    document.getElementById("uploadModal").classList.remove("open");
    fileInput.value = "";
    renderDashboard();
  } catch (err) {
    showToast("Gagal membaca file. Kemungkinan ukuran terlalu besar untuk localStorage.");
  }
});

// ---------- MERGE (gabungkan semua file project jadi 1 ZIP) ----------
async function mergeProject(id) {
  const projects = getProjects();
  const idx = projects.findIndex((p) => p.id === id);
  if (idx === -1) return;

  const project = projects[idx];

  if (typeof JSZip === "undefined") {
    showToast("Library ZIP belum termuat. Cek koneksi internet lalu refresh.");
    return;
  }

  showToast("Menggabungkan file project...");

  const zip = new JSZip();
  (project.files || []).forEach((f) => {
    const base64 = f.dataUrl.split(",")[1];
    zip.file(f.name, base64, { base64: true });
  });

  const summary =
    `NEXORA - Ringkasan Project\n\n` +
    `Nama: ${project.name}\n` +
    `Deskripsi: ${project.description}\n` +
    `Pemilik: ${project.owner}\n` +
    `Status: Completed (Merged)\n` +
    `Tanggal merge: ${new Date().toISOString().slice(0, 10)}\n`;
  zip.file("ringkasan-project.txt", summary);

  projects[idx].merged = true;
  projects[idx].status = "Completed";
  projects[idx].progress = 100;
  projects[idx].lastUpdated = new Date().toISOString().slice(0, 10);
  saveProjects(projects);

  const user = JSON.parse(sessionStorage.getItem(LS_USER) || "{}");
  addActivity({
    user: user.name || "Seseorang",
    action: "menggabungkan (merge) seluruh file pada",
    target: project.name,
    time: "Baru saja",
  });

  renderDashboard();
  showToast("Project berhasil digabungkan. Klik 'Download ZIP' untuk mengunduh.");
}
window.mergeProject = mergeProject;

// ---------- DOWNLOAD ZIP ----------
function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function downloadProjectZip(id) {
  const project = getProjects().find((p) => p.id === id);
  if (!project) return;

  if ((project.files || []).length === 0) {
    showToast("Belum ada file yang diupload untuk project ini.");
    return;
  }
  if (typeof JSZip === "undefined") {
    showToast("Library ZIP belum termuat. Cek koneksi internet lalu refresh.");
    return;
  }

  const zip = new JSZip();
  project.files.forEach((f) => {
    const base64 = f.dataUrl.split(",")[1];
    zip.file(f.name, base64, { base64: true });
  });

  const summary =
    `NEXORA - Ringkasan Project\n\n` +
    `Nama: ${project.name}\n` +
    `Deskripsi: ${project.description}\n` +
    `Status: ${project.status}\n`;
  zip.file("ringkasan-project.txt", summary);

  const blob = await zip.generateAsync({ type: "blob" });
  triggerBlobDownload(blob, `${project.name.replace(/\s+/g, "-")}.zip`);
}
window.downloadProjectZip = downloadProjectZip;

// ---------- DOWNLOAD REPORT (PDF) ----------
function downloadReport(id) {
  const project = getProjects().find((p) => p.id === id);
  if (!project) return;

  if (typeof window.jspdf === "undefined") {
    showToast("Library PDF belum termuat. Cek koneksi internet lalu refresh.");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFillColor(11, 31, 58); // navy
  doc.setTextColor(11, 31, 58);
  doc.setFontSize(22);
  doc.text("NEXORA", 20, 25);

  doc.setFontSize(11);
  doc.setTextColor(85, 85, 85);
  doc.text("Team Project Report", 20, 33);

  doc.setDrawColor(11, 31, 58);
  doc.setLineWidth(1);
  doc.line(20, 38, 190, 38);

  doc.setTextColor(17, 17, 17);
  doc.setFontSize(16);
  doc.text(project.name, 20, 52);

  doc.setFontSize(11);
  doc.setTextColor(51, 51, 51);
  let y = 64;
  const lines = [
    `Deskripsi     : ${project.description}`,
    `Pemilik       : ${project.owner}`,
    `Status        : ${project.status}`,
    `Progress      : ${project.progress}%`,
    `Sudah digabung (merged) : ${project.merged ? "Ya" : "Belum"}`,
    `Terakhir diperbarui : ${project.lastUpdated}`,
    `Jumlah file terupload : ${(project.files || []).length}`,
  ];
  lines.forEach((line) => {
    doc.text(line, 20, y);
    y += 8;
  });

  doc.setFontSize(9);
  doc.setTextColor(136, 136, 136);
  doc.text(`Laporan dibuat otomatis oleh sistem NEXORA pada ${new Date().toLocaleString("id-ID")}`, 20, y + 10);

  doc.save(`${project.name.replace(/\s+/g, "-")}-report.pdf`);
}
window.downloadReport = downloadReport;

// ---------- INIT ----------
initApp();
