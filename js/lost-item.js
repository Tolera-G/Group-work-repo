
function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem("currentUser") || "null");
    } catch {
        return null;
    }
}

const currentUser = getCurrentUser();
const lostItemPage = document.getElementById("lostItemPage");

if (!currentUser || !currentUser.id) {
    localStorage.setItem("redirectAfterLogin", "lost-item.html");
    window.location.replace("login.html");
} else {
    lostItemPage.hidden = false;
    initializeLostItemForm();
}

function initializeLostItemForm() {
    const form = document.getElementById("lostItemForm");
    const dateInput = document.getElementById("dateLost");
    const imageInput = document.getElementById("itemImage");
    const preview = document.getElementById("imagePreview");
    const removeButton = document.getElementById("removeImage");
    const message = document.getElementById("formMessage");

    const now = new Date();
    const today = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    dateInput.max = today;

    function showMessage(text, type) {
        message.textContent = text;
        message.className = type;
    }

    imageInput.addEventListener("change", function () {
        preview.innerHTML = "";
        removeButton.hidden = true;

        const file = imageInput.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            imageInput.value = "";
            showMessage("Please select a valid image.", "error");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            imageInput.value = "";
            showMessage("Image size must not exceed 2 MB.", "error");
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {
            const img = document.createElement("img");
            img.src = event.target.result;
            img.alt = "Selected item image";
            preview.appendChild(img);
        };

        reader.readAsDataURL(file);
        removeButton.hidden = false;
        showMessage("", "");
    });

    removeButton.addEventListener("click", function () {
        imageInput.value = "";
        preview.innerHTML = "";
        removeButton.hidden = true;
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        if (dateInput.value > today) {
            showMessage("Date lost cannot be in the future.", "error");
            return;
        }

        const file = imageInput.files[0];

        if (file && file.size > 2 * 1024 * 1024) {
            showMessage("Image size must not exceed 2 MB.", "error");
            return;
        }

        const report = {
            id: Date.now(),
            userId: currentUser.id,
            fullName: currentUser.fullName,
            itemName: document.getElementById("itemName").value.trim(),
            category: document.getElementById("category").value,
            description: document.getElementById("description").value.trim(),
            location: document.getElementById("location").value.trim(),
            dateLost: dateInput.value,
            contact: document.getElementById("contact").value.trim(),
            imageName: file ? file.name : "",
            createdAt: new Date().toISOString()
        };

        try {
            const reports = JSON.parse(localStorage.getItem("lostItems") || "[]");

            if (!Array.isArray(reports)) {
                throw new Error("Invalid report data");
            }

            reports.push(report);
            localStorage.setItem("lostItems", JSON.stringify(reports));

            form.reset();
            preview.innerHTML = "";
            removeButton.hidden = true;

            showMessage("Your lost item report was submitted successfully.", "success");
        } catch {
            showMessage("Unable to save your report. Please try again.", "error");
        }
    });
}
