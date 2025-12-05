/* ============================================================
   analytics.js — Daily Plate Claims Reports
   Features:
   - Show total students
   - Show total claims
   - Class-wise summary
   - Export daily claims to CSV
============================================================ */

document.addEventListener("DOMContentLoaded", async () => {
    await openDatabase();

    const user = await requireLogin();
    if (user.role !== "admin") {
        alert("Admins only!");
        window.location.href = "index.html";
        return;
    }

    loadAnalytics();
});

/* ------------------------------------------------------------
   Load Analytics
------------------------------------------------------------ */
async function loadAnalytics() {
    const students = await dbGetAll("students");

    const total = students.length;
    const claimed = students.filter(s => s.claimedToday === 1).length;

    document.getElementById("totalStudents").textContent = total;
    document.getElementById("totalClaims").textContent = claimed;

    // Class-wise summary
    const classMap = {};

    students.forEach(s => {
        if (!classMap[s.standard]) {
            classMap[s.standard] = { total:0, claimed:0 };
        }
        classMap[s.standard].total++;
        if (s.claimedToday === 1) classMap[s.standard].claimed++;
    });

    const tbody = document.getElementById("analyticsRows");
    tbody.innerHTML = "";

    Object.keys(classMap).forEach(std => {
        const c = classMap[std];
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${std}</td>
            <td>${c.total}</td>
            <td>${c.claimed}</td>
            <td>${c.total - c.claimed}</td>
        `;
        tbody.appendChild(tr);
    });
}

/* ------------------------------------------------------------
   Export Analytics to CSV
------------------------------------------------------------ */
async function exportAnalyticsCSV() {
    const students = await dbGetAll("students");
    let csv = "StudentID,Name,Standard,ClaimedToday\n";

    students.forEach(s => {
        csv += `${s.id},${s.name},${s.standard},${s.claimedToday}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = `daily_claims_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
}
