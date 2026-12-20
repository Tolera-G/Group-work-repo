function getUsers() {
    const data = localStorage.getItem("users");
    return data ? JSON.parse(data) : [];
}

function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}
function showMessage(text, type) {
    const message = document.getElementById("authMessage");
    message.textContent = text;
    message.className = "auth-message " + type;
}
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const studentId = document.getElementById("studentId").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {
            showMessage("Passwords do not match.", "error");
            return;
        }

        const users = getUsers();

        const exists = users.some(function (user) {
            return user.email === email || user.studentId === studentId;
        });

        if (exists) {
            showMessage("An account with this email or student ID already exists.", "error");
            return;
        }

        users.push({
            id: Date.now(),
            fullName: fullName,
            studentId: studentId,
            email: email,
            password: password
        });

        saveUsers(users);
        showMessage("Account created! Redirecting to login...", "success");

        setTimeout(function () {
            const redirectPage = localStorage.getItem("redirectAfterLogin");

if (redirectPage) {
    localStorage.removeItem("redirectAfterLogin");
    window.location.href = redirectPage;
} else {
    window.location.href = "../index.html";
}
        }, 1500);
    });
}
function getCurrentUser() {
    const data = localStorage.getItem("currentUser");
    return data ? JSON.parse(data) : null;
}
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;

        const users = getUsers();

        const user = users.find(function (u) {
            return u.email === email && u.password === password;
        });

        if (!user) {
            showMessage("Incorrect email or password.", "error");
            return;
        }

        localStorage.setItem("currentUser", JSON.stringify({
            id: user.id,
            fullName: user.fullName,
            studentId: user.studentId,
            email: user.email
        }));

        showMessage("Login successful! Redirecting...", "success");

        setTimeout(function () {
            window.location.href = "../pages/found-items.html";
        }, 1000);
    });
}
