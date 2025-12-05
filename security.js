/* ============================================================
   security.js — Permanent Security Key System
   Handles:
   - Creating the permanent security key on first setup
   - Validating the key for important admin actions
   - Storing the key hash in IndexedDB (secure & offline)
   ============================================================ */

async function saveSecurityKey(key) {
    if (!db) await openDatabase();

    const hash = await hashText(key);

    const value = {
        key: "securityKeyHash",
        value: hash
    };

    await dbPut("settings", value);
    return true;
}

/* ------------------------------------------------------------
   Check if a security key already exists
------------------------------------------------------------ */
async function securityKeyExists() {
    if (!db) await openDatabase();

    const stored = await dbGet("settings", "securityKeyHash");
    return !!stored;
}

/* ------------------------------------------------------------
   Validate entered key with stored hash
------------------------------------------------------------ */
async function validateSecurityKey(key) {
    if (!db) await openDatabase();

    const stored = await dbGet("settings", "securityKeyHash");
    if (!stored) return false;

    const enteredHash = await hashText(key);
    return enteredHash === stored.value;
}

/* ------------------------------------------------------------
   Reset user password using security key
   (Admin recovery feature)
------------------------------------------------------------ */
async function resetPasswordWithSecurityKey(userId, newPassword, key) {
    const valid = await validateSecurityKey(key);
    if (!valid) return { success: false, message: "Invalid security key" };

    await changePassword(userId, newPassword);

    return { success: true };
}

/* ------------------------------------------------------------
   Protected actions requiring key:
   - Reset daily claims
   - Wipe all data (factory reset)
------------------------------------------------------------ */
async function requireSecurityKey() {
    const key = prompt("Enter Security Key:");

    if (!key) return false;

    const valid = await validateSecurityKey(key);
    if (!valid) {
        alert("Invalid Security Key!");
        return false;
    }

    return true;
}
