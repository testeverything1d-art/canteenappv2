/* ============================================================
   students.js — Manage Students
   Handles:
   - Add / Delete students
   - Load student list
   - CSV import/export
   - QR generation
============================================================ */

document.addEventListener("DOMContentLoaded", async () => {
    await openDatabase();

    const user = await requireLogin();
    if (user.role !== "admin") {
        alert("Admins only!");
        window.location.href = "index.html";
        return;
    }

    loadStudents();

    document.getElementById("addStudentForm")
        .addEventListener("submit", addStudent);
});

/* ------------------------------------------------------------
   Add Student
------------------------------------------------------------ */
async function addStudent(event) {
    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const std = document.getElementById("studentStd").value.trim();

    if (!name || !std) {
        alert("Fill all fields");
        return;
    }

    const student = {
        id: "S" + Date.now(), 
        name,
        standard: std,
        claimedToday: 0
    };

    await dbAdd("students", student);

    alert("Student Added!");
    loadStudents();
    event.target.reset();
}

/* ------------------------------------------------------------
   Load Students in Table
------------------------------------------------------------ */
async function loadStudents() {
    const students = await dbGetAll("students");
    const tbody = document.getElementById("studentRows");

    tbody.innerHTML = "";

    students.forEach(s => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${s.id}</td>
            <td>${s.name}</td>
            <td>${s.standard}</td>
            <td><button class="btn-primary" onclick="showQR('${s.id}')">QR</button></td>
            <td><button class="btn-danger" onclick="deleteStudent('${s.id}')">Delete</button></td>
        `;

        tbody.appendChild(tr);
    });
}

/* ------------------------------------------------------------
   Delete Student
------------------------------------------------------------ */
async function deleteStudent(id) {
    const ok = confirm("Delete this student?");
    if (!ok) return;

    await dbDelete("students", id);
    loadStudents();
}

/* ------------------------------------------------------------
   QR Code Modal
------------------------------------------------------------ */
let currentQRId = null;

function showQR(id) {
    currentQRId = id;

    QRCode.toCanvas(
        document.getElementById("qrCanvas"), 
        id,
        { width: 250 },
        function (err) { if (err) console.error(err); }
    );

    document.getElementById("qrModal").style.display = "block";
}

function closeQR() {
    document.getElementById("qrModal").style.display = "none";
}

/* ------------------------------------------------------------
   Download QR
------------------------------------------------------------ */
function downloadQR() {
    const canvas = document.getElementById("qrCanvas");
    const link = document.createElement("a");

    link.download = currentQRId + "_qr.png";
    link.href = canvas.toDataURL();
    link.click();
}

/* ------------------------------------------------------------
   EXPORT CSV
------------------------------------------------------------ */
async function exportCSV() {
    const students = await dbGetAll("students");

    let csv = "ID,Name,Standard\n";
    students.forEach(s => {
        csv += `${s.id},${s.name},${s.standard}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "students_export.csv";
    link.click();
}

/* ------------------------------------------------------------
   IMPORT CSV
------------------------------------------------------------ */
async function importCSV() {
    const file = document.getElementById("csvImport").files[0];
    if (!file) {
        alert("Select a CSV file first!");
        return;
    }

    const text = await file.text();
    const rows = text.split("\n").slice(1); // skip header

    for (let row of rows) {
        const cols = row.split(",");
        if (cols.length < 2) continue;

        const name = cols[0].trim();
        const std = cols[1].trim();

        if (!name || !std) continue;

        const student = {
            id: "S" + Date.now() + Math.floor(Math.random() * 999),
            name,
            standard: std,
            claimedToday: 0
        };

        await dbAdd("students", student);
    }

    alert("Import complete!");
    loadStudents();
}
