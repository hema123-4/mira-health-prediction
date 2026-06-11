const API = "http://127.0.0.1:8000";
let patientModal, deleteModal;

document.addEventListener("DOMContentLoaded", () => {
  patientModal = new bootstrap.Modal(document.getElementById("patientModal"));
  deleteModal  = new bootstrap.Modal(document.getElementById("deleteModal"));
  loadPatients();
});


// ─── LOAD ALL PATIENTS ────────────────────────────────────
async function loadPatients() {
  const tbody = document.getElementById("patient-table-body");
  try {
    const res  = await fetch(`${API}/patients`);
    const data = await res.json();

    if (data.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="9" class="text-center py-4 text-muted">
            <i class="bi bi-inbox me-2"></i>No patients found. Add one!
          </td>
        </tr>`;
      return;
    }

    tbody.innerHTML = data.map((p, i) => `
      <tr>
        <td>${i + 1}</td>
        <td><strong>${p.full_name}</strong></td>
        <td>${p.dob}</td>
        <td>${p.email}</td>
        <td><span class="${glucoseBadge(p.glucose)}">${p.glucose}</span></td>
        <td><span class="${hbBadge(p.haemoglobin)}">${p.haemoglobin}</span></td>
        <td><span class="${cholBadge(p.cholesterol)}">${p.cholesterol}</span></td>
        <td class="remarks-cell">${p.remarks || "—"}</td>
        <td>
          <button class="btn btn-outline-primary action-btn me-1" 
                  onclick="openEditModal(${p.id})">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-outline-danger action-btn" 
                  onclick="openDeleteModal(${p.id}, '${p.full_name}')">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `).join("");

  } catch (err) {
    tbody.innerHTML = `
      <tr>
        <td colspan="9" class="text-center text-danger py-4">
          Failed to load patients. Is the backend running?
        </td>
      </tr>`;
  }
}


// ─── BADGE COLOR HELPERS ──────────────────────────────────
function glucoseBadge(v) {
  if (v >= 70 && v <= 100) return "badge-glucose badge-normal";
  if (v > 100 && v <= 125) return "badge-glucose badge-warning";
  return "badge-glucose badge-danger";
}
function hbBadge(v) {
  if (v >= 12 && v <= 17) return "badge-hb badge-normal";
  if (v >= 10 && v < 12)  return "badge-hb badge-warning";
  return "badge-hb badge-danger";
}
function cholBadge(v) {
  if (v < 200)             return "badge-chol badge-normal";
  if (v >= 200 && v < 240) return "badge-chol badge-warning";
  return "badge-chol badge-danger";
}


// ─── OPEN ADD MODAL ───────────────────────────────────────
function openAddModal() {
  document.getElementById("modal-title").innerText = "Add New Patient";
  document.getElementById("patient-id").value = "";
  ["full_name","dob","email","glucose","haemoglobin","cholesterol"]
    .forEach(id => document.getElementById(id).value = "");
  patientModal.show();
}


// ─── OPEN EDIT MODAL ──────────────────────────────────────
async function openEditModal(id) {
  const res     = await fetch(`${API}/patients/${id}`);
  const patient = await res.json();

  document.getElementById("modal-title").innerText  = "Edit Patient";
  document.getElementById("patient-id").value       = patient.id;
  document.getElementById("full_name").value        = patient.full_name;
  document.getElementById("dob").value              = patient.dob;
  document.getElementById("email").value            = patient.email;
  document.getElementById("glucose").value          = patient.glucose;
  document.getElementById("haemoglobin").value      = patient.haemoglobin;
  document.getElementById("cholesterol").value      = patient.cholesterol;

  patientModal.show();
}


// ─── SAVE (CREATE OR UPDATE) ──────────────────────────────
async function savePatient() {
  const id = document.getElementById("patient-id").value;

  const payload = {
    full_name   : document.getElementById("full_name").value.trim(),
    dob         : document.getElementById("dob").value,
    email       : document.getElementById("email").value.trim(),
    glucose     : parseFloat(document.getElementById("glucose").value),
    haemoglobin : parseFloat(document.getElementById("haemoglobin").value),
    cholesterol : parseFloat(document.getElementById("cholesterol").value),
  };

  // basic frontend validation
  if (!payload.full_name || !payload.dob || !payload.email) {
    showAlert("Please fill in all required fields.", "danger"); return;
  }
  if (isNaN(payload.glucose) || isNaN(payload.haemoglobin) || isNaN(payload.cholesterol)) {
    showAlert("Blood test values must be valid numbers.", "danger"); return;
  }
  if (payload.glucose <= 0 || payload.haemoglobin <= 0 || payload.cholesterol <= 0) {
    showAlert("Blood test values must be positive numbers.", "danger"); return;
  }

  // show AI loading spinner
  document.getElementById("ai-loading").classList.remove("d-none");
  document.getElementById("save-btn").disabled = true;

  const url    = id ? `${API}/patients/${id}` : `${API}/patients`;
  const method = id ? "PUT" : "POST";

  try {
    const res  = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (!res.ok) {
      showAlert(data.detail || "Something went wrong.", "danger");
    } else {
      patientModal.hide();
      showAlert(
        id ? "Patient updated successfully!" : "Patient added successfully!",
        "success"
      );
      loadPatients();
    }
  } catch (err) {
    showAlert("Could not connect to backend.", "danger");
  } finally {
    document.getElementById("ai-loading").classList.add("d-none");
    document.getElementById("save-btn").disabled = false;
  }
}


// ─── OPEN DELETE MODAL ────────────────────────────────────
function openDeleteModal(id, name) {
  document.getElementById("delete-patient-name").innerText = name;
  document.getElementById("confirm-delete-btn").onclick = () => deletePatient(id);
  deleteModal.show();
}


// ─── DELETE ───────────────────────────────────────────────
async function deletePatient(id) {
  try {
    const res = await fetch(`${API}/patients/${id}`, { method: "DELETE" });
    if (res.ok) {
      deleteModal.hide();
      showAlert("Patient deleted successfully!", "success");
      loadPatients();
    }
  } catch (err) {
    showAlert("Delete failed.", "danger");
  }
}


// ─── SHOW ALERT ───────────────────────────────────────────
function showAlert(message, type) {
  const box = document.getElementById("alert-box");
  box.className = `alert alert-${type}`;
  box.innerText  = message;
  box.classList.remove("d-none");
  setTimeout(() => box.classList.add("d-none"), 4000);
}