/* ============================================================
   scanner.js — QR Scanner & Plate Claim Logic
   Uses ZXing library to read QR codes from camera
============================================================ */

let codeReader;

document.addEventListener("DOMContentLoaded", async () => {
    await openDatabase();

    const user = await requireLogin();
    if (user.role !== "admin" && user.role !== "staff") {
        alert("Unauthorized!");
        window.location.href = "index.html";
        return;
    }

    startScanner();
});

/* ------------------------------------------------------------
   Start QR Scanner
------------------------------------------------------------ */
async function startScanner() {
    codeReader = new ZXing.BrowserQRCodeReader();

    const video = document.getElementById("preview");

    try {
        const devices = await ZXing.BrowserQRCodeReader.listVideoInputDevices();

        // Use back camera (ideal for phones)
        const backCam = devices.find(d => d.label.toLowerCase().includes("back"))
                      || devices[0];

        const stream = await navigator.mediaDevices.getUserMedia({
            video: { deviceId: backCam.deviceId }
        });

        video.srcObject = stream;

        scanLoop();

    } catch (err) {
        console.error(err);
        alert("Camera error: " + err);
    }
}

/* ------------------------------------------------------------
   Continuously scan frames
------------------------------------------------------------ */
async function scanLoop() {
    try {
        const result = await codeReader.decodeFromVideoElement(document.getElementById("preview"));

        if (result && result.text) {
            handleScan(result.text);
        }
    } catch (e) {
        // ignore scan errors
    }

    setTimeout(scanLoop, 200); // scan fast
}

/* ------------------------------------------------------------
   Handle the scanned student ID
------------------------------------------------------------ */
async function handleScan(studentId) {
    const student = await dbGet("students", studentId);

    if (!student) {
        showResult("❌ Student Not Found!", "ID: " + studentId, "error");
        return;
    }

    if (student.claimedToday === 1) {
        showResult("⚠️ Already Claimed Today", student.name + " (" + student.standard + ")", "warning");
        return;
    }

    // Mark claim
    student.claimedToday = 1;
    await dbPut("students", student);

    showResult("✅ Claim Successful!", student.name + " (" + student.standard + ")", "success");
}

/* ------------------------------------------------------------
   Show result in UI
------------------------------------------------------------ */
function showResult(status, info, type) {
    const statusText = document.getElementById("statusText");
    const studentInfo = document.getElementById("studentInfo");

    statusText.textContent = status;
    studentInfo.textContent = info;

    const box = document.getElementById("resultBox");

    box.className = "scan-result " + type;

    // auto clear after 2 sec
    setTimeout(() => {
        statusText.textContent = "Waiting for Scan...";
        studentInfo.textContent = "";
        box.className = "scan-result";
    }, 2000);
}
