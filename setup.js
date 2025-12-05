/* ============================================================
   setup.js — First Time Setup Script
   Handles:
   - Creating the first admin
   - Creating the permanent security key
   - Preventing access if setup is already complete
   ============================================================ */

document.addEventListener("DOMContentLoaded", async () => {
    await openDatabase();

    const alreadySetup = await isSetupComplete();
    if (alreadySetup) {
        window.location.href = "index.html"; // setup not allowed anymore
        return;
    }

    document.getElementById("setupForm").addEventListener("submit", handleSetup);
});

/* ------------------------------------------------------------
   Check if admin and security key exist
------------------------------------------------------------ */
async function isSetupComplete() {
    const admin = await dbGet("users", "admin");    // default admin username
    const keyExists = await securityKeyExists();
    return !!admin && keyExists;
}

/* ------------------------------------------------------------
   Handle Setup Form
------------------------------------------------------------ */
async function handleSetup(event) {
    event.preventDefault();

    const adminId = document.getElementById("adminId").value.trim();
    const adminPass = document.getElementById("adminPass").value.trim();
    const secKey = document.getElementById("securityKey").value.trim();

    if (!adminId || !adminPass || !secKey) {
        alert("All fields are required!");
        return;
    }

    try {
        // 1. Create Admin
        await createUser(adminId, adminPass, "admin");

        // 2. Save Permanent Security Key
        await saveSecurityKey(secKey);

        alert("Setup Complete! Redirecting to Login...");
        window.location.href = "index.html";

    } catch (err) {
        console.error(err);
        alert("Setup failed: " + err);
    }
}
