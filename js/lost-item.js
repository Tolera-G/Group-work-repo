const STORAGE_KEY = "lostItems";
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB

const form = document.getElementById("lostItemForm");
const lostDateInput = document.getElementById("lostDate");
const errorMessage = document.getElementById("formError");
const successMessage = document.getElementById("successMessage");

let successTimerId = null;

function getTodayDateString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function loadLostItems() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        return [];
    }
}

function saveLostItems(list) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        return true;
    } catch (error) {
        return false;
    }
}

function showError(text) {
    errorMessage.textContent = text;
    successMessage.textContent = "";
}

function showSuccess(text) {
    errorMessage.textContent = "";
    successMessage.textContent = text;
    if (successTimerId) {
        clearTimeout(successTimerId);
    }
    successTimerId = setTimeout(() => {
        successMessage.textContent = "";
        successTimerId = null;
    }, 4000);
}

let items = loadLostItems();

// Prevent selecting future dates in the date picker
lostDateInput.max = getTodayDateString();

form.addEventListener("submit", e => {
    e.preventDefault();

    const getVal = id => document.getElementById(id).value.trim();
    const name = getVal("itemName");
    const category = document.getElementById("category").value;
    const description = getVal("description");
    const location = getVal("location");
    const date = lostDateInput.value;
    const contact = getVal("contact");
    const file = document.getElementById("itemImage").files[0];

    if (!name || !category || !description || !location || !date || !contact) {
        showError("Please complete all required fields.");
        return;
    }

    if (date > getTodayDateString()) {
        showError("Date lost cannot be in the future.");
        return;
    }

    if (file && (!file.type.startsWith("image/") || file.size > MAX_IMAGE_SIZE)) {
        showError("Choose a valid image under 2 MB.");
        return;
    }

    const item = {
        name,
        category,
        description,
        location,
        date,
        contact,
        image: ""
    };

    const save = data => {
        item.image = data;
        items.push(item);
        if (!saveLostItems(items)) {
            items.pop();
            showError("Unable to save item. Browser storage may be full.");
            return;
        }
        form.reset();
        showSuccess("Lost item reported successfully!");
    };

    if (!file) return save("");

    const reader = new FileReader();
    reader.onload = () => save(reader.result);
    reader.onerror = () => showError("Image upload failed.");
    reader.readAsDataURL(file);
});
