const STORAGE_KEY = "lostItems";
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB
const MAX_DESCRIPTION_LENGTH = 250;

const form = document.getElementById("lostItemForm");
const lostDateInput = document.getElementById("lostDate");
const descriptionInput = document.getElementById("description");
const descriptionCount = document.getElementById("descriptionCount");
const imageInput = document.getElementById("itemImage");
const imagePreview = document.getElementById("imagePreview");
const errorMessage = document.getElementById("formError");
const successMessage = document.getElementById("successMessage");
const searchHint = document.getElementById("searchHint");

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
    searchHint.hidden = true;
}

function showSuccess(text) {
    errorMessage.textContent = "";
    successMessage.textContent = text;
    searchHint.hidden = false;
    if (successTimerId) {
        clearTimeout(successTimerId);
    }
    successTimerId = setTimeout(() => {
        successMessage.textContent = "";
        successTimerId = null;
    }, 4000);
}

function validateImageFile(file) {
    if (!file) return "";
    if (!file.type.startsWith("image/")) {
        return "Please choose a valid image file (JPG, PNG, or WebP).";
    }
    if (file.size > MAX_IMAGE_SIZE) {
        return "Image size must be under 2 MB.";
    }
    return "";
}

function clearImagePreview() {
    imagePreview.innerHTML = "";
}

function updateDescriptionCounter() {
    const length = descriptionInput.value.length;
    descriptionCount.textContent = `${length} / ${MAX_DESCRIPTION_LENGTH}`;
    descriptionCount.classList.toggle("near-limit", length >= 210);
}

function renderImagePreview(file) {
    clearImagePreview();
    if (!file) return;

    const previewImg = document.createElement("img");
    const objectUrl = URL.createObjectURL(file);
    previewImg.src = objectUrl;
    previewImg.alt = "Selected lost item preview";
    previewImg.onload = () => URL.revokeObjectURL(objectUrl);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-image-btn";
    removeBtn.textContent = "Remove image";
    removeBtn.addEventListener("click", () => {
        imageInput.value = "";
        clearImagePreview();
    });

    imagePreview.append(previewImg, removeBtn);
}

let items = loadLostItems();

// Prevent selecting future dates in the date picker
lostDateInput.max = getTodayDateString();
updateDescriptionCounter();

descriptionInput.addEventListener("input", updateDescriptionCounter);

imageInput.addEventListener("change", () => {
    errorMessage.textContent = "";
    const file = imageInput.files[0];
    const imageError = validateImageFile(file);

    if (imageError) {
        showError(imageError);
        imageInput.value = "";
        clearImagePreview();
        return;
    }

    renderImagePreview(file);
});

form.addEventListener("submit", e => {
    e.preventDefault();

    const getVal = id => document.getElementById(id).value.trim();
    const name = getVal("itemName");
    const category = document.getElementById("category").value;
    const urgency = document.getElementById("urgency").value || "Normal";
    const description = getVal("description");
    const location = getVal("location");
    const date = lostDateInput.value;
    const contact = getVal("contact");
    const file = imageInput.files[0];

    if (!name || !category || !urgency || !description || !location || !date || !contact) {
        showError("Please complete all required fields.");
        return;
    }

    if (date > getTodayDateString()) {
        showError("Date lost cannot be in the future.");
        return;
    }

    const imageError = validateImageFile(file);
    if (imageError) {
        showError(imageError);
        return;
    }

    const item = {
        id: Date.now(),
        name,
        category,
        urgency,
        description,
        location,
        date,
        contact,
        status: "Lost",
        image: "",
        createdAt: new Date().toISOString()
    };

    const save = data => {
        item.image = data;
        items.push(item);
        if (!saveLostItems(items)) {
            items.pop();
            showError("Unable to save item. Browser storage may be full—try a smaller image.");
            return;
        }
        form.reset();
        updateDescriptionCounter();
        clearImagePreview();
        showSuccess("Lost item reported successfully!");
    };

    if (!file) return save("");

    const reader = new FileReader();
    reader.onload = () => save(reader.result);
    reader.onerror = () => showError("Image reading failed. Please try again.");
    reader.readAsDataURL(file);
});
