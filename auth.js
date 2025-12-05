/* ============================================================
   auth.js — User Authentication System
   Handles:
   - Password hashing (SHA-256)
   - Login / Logout
   - User creation
   - Session management
   ============================================================ */

/* ------------------------------------------------------------
   Hash text using SHA-256
------------------------------------------------------------ */
async function hashText(text) {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer))
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");
}

/* ------------------------------------------------------------
   Create User (admin or staff)
------------------------------------------------------------ */
async function createUser(userId, password, role = "staff") {
    if (!db) await openDatabase();

    const exist = await dbGet("users", userId);
    if (exist) throw "User already exists";

    const passHash = await hashText(password);

    const user = {
        userId,
        passwordHash: passHash,
        role,
        createdAt: new Date().toISOString()
    };

    await dbAdd("users", user);
    return true;
}

/* ------------------------------------------------------------
   Login Function
------------------------------------------------------------ */
async function login(userId, password) {
    if (!db) await openDatabase();

    const user = await dbGet("users", userId);
    if (!user) return { success: false, message: "User not found" };

    const passHash = await hashText(password);

    if (passHash !== user.passwordHash)
        return { success: false, message: "Incorrect password" };

    // Save session
    localStorage.setItem("loggedInUser", userId);

    return { success: true, role: user.role };
}

/* ------------------------------------------------------------
   Logout
------------------------------------------------------------ */
function logout() {
    localStorage.removeItem("loggedInUser");
    window.location.href = "index.html";
}

/* ------------------------------------------------------------
   Get Current Logged-in User
------------------------------------------------------------ */
async function getCurrentUser() {
    const userId = localStorage.getItem("loggedInUser");
    if (!userId) return null;

    if (!db) await openDatabase();
    return await dbGet("users", userId);
}

/* ------------------------------------------------------------
   Require Login on Page
   (Redirect if not logged in)
------------------------------------------------------------ */
async function requireLogin() {
    const user = await getCurrentUser();
    if (!user) {
        window.location.href = "index.html";
        return;
    }
    return user;
}

/* ------------------------------------------------------------
   Change User Password
------------------------------------------------------------ */
async function changePassword(userId, newPassword) {
    if (!db) await openDatabase();

    const user = await dbGet("users", userId);
    if (!user) throw "User does not exist";

    user.passwordHash = await hashText(newPassword);
    await dbPut("users", user);
    return true;
}

/* ------------------------------------------------------------
   Validate Permanent Security Key
   (Key will be implemented in security.js)
------------------------------------------------------------ */
async function validateSecurityKey(key) {
    const stored = await dbGet("settings", "securityKeyHash");
    if (!stored) return false;

    const enteredHash = await hashText(key);
    return enteredHash === stored.value;
}
