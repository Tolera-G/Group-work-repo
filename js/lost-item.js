const STORAGE_KEY = "lostItems";
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB

const form = document.getElementById("lostItemForm");
const errorMessage = document.getElementById("formError");
const successMessage = document.getElementById("successMessage");

let successTimerId = null;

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

form.addEventListener("submit", e => {
    e.preventDefault();

    const get = id => document.getElementById(id).value.trim();
    const file = document.getElementById("itemImage").files[0];

    const item = {
        name: get("itemName"),
        category: get("category"),
        description: get("description"),
        location: get("location"),
        date: get("lostDate"),
        image: ""
    };

    if (Object.values(item).slice(0, 5).some(v => !v)) {
        showError("Please complete all required fields.");
        return;
    }

    if (file && (!file.type.startsWith("image/") || file.size > MAX_IMAGE_SIZE)) {
        showError("Choose a valid image under 2 MB.");
        return;
    }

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
