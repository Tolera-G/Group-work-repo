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
const lostItemsList = document.getElementById("lostItemsList");
const lostItemsCount = document.getElementById("lostItemsCount");
const clearRecoveredBtn = document.getElementById("clearRecoveredBtn");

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

// Backfill ids, status, and urgency for any older saved records
let migrated = false;
items = items.map((item, idx) => {
    if (!item || item.id === undefined || !item.status || !item.urgency) {
        migrated = true;
        return {
            ...item,
            id: item && item.id !== undefined ? item.id : Date.now() + idx,
            status: (item && item.status) || "Lost",
            urgency: (item && item.urgency) || "Normal"
        };
    }
    return item;
});
if (migrated) {
    saveLostItems(items);
}

function createDetailLine(label, value) {
    const p = document.createElement("p");
    const strong = document.createElement("strong");
    strong.textContent = `${label}: `;
    p.append(strong, document.createTextNode(value));
    return p;
}

function getUrgencyClass(urgency) {
    if (urgency === "Critical") return "urgency-critical";
    if (urgency === "High") return "urgency-high";
    return "urgency-normal";
}

function toggleItemStatus(itemId) {
    items = items.map(item => {
        if (item.id !== itemId) return item;
        const nextStatus = item.status === "Recovered" ? "Lost" : "Recovered";
        return { ...item, status: nextStatus };
    });

    if (!saveLostItems(items)) {
        items = loadLostItems();
        showError("Unable to update item status in browser storage.");
        return;
    }
    displayLostItems();
}

function deleteItem(itemId) {
    const nextItems = items.filter(item => item.id !== itemId);
    if (!saveLostItems(nextItems)) {
        showError("Unable to delete item from browser storage.");
        return;
    }
    items = nextItems;
    displayLostItems();
}

function clearRecoveredItems() {
    const nextItems = items.filter(item => item.status !== "Recovered");
    if (nextItems.length === items.length) return;

    if (!saveLostItems(nextItems)) {
        showError("Unable to clear recovered items from browser storage.");
        return;
    }
    items = nextItems;
    displayLostItems();
}

function displayLostItems() {
    lostItemsList.innerHTML = "";
    lostItemsCount.textContent =
        items.length === 1 ? "1 item reported" : `${items.length} items reported`;

    const hasRecovered = items.some(item => item.status === "Recovered");
    clearRecoveredBtn.hidden = !hasRecovered;

    if (items.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-state";
        empty.textContent = "No lost items have been reported yet.";
        lostItemsList.appendChild(empty);
        return;
    }

    const ordered = [...items].reverse();

    ordered.forEach(item => {
        const card = document.createElement("article");
        card.className = "item-card";

        const header = document.createElement("div");
        header.className = "item-card-header";

        const title = document.createElement("h3");
        title.textContent = item.name || "Unnamed Item";
        header.appendChild(title);

        const badges = document.createElement("div");
        badges.className = "badge-group";

        const status = item.status === "Recovered" ? "Recovered" : "Lost";
        const statusBadge = document.createElement("span");
        statusBadge.className =
            status === "Recovered"
                ? "status-badge status-recovered"
                : "status-badge status-lost";
        statusBadge.textContent = status;

        const urgency = item.urgency || "Normal";
        const urgencyBadge = document.createElement("span");
        urgencyBadge.className = `urgency-badge ${getUrgencyClass(urgency)}`;
        urgencyBadge.textContent = `${urgency} Priority`;

        badges.append(statusBadge, urgencyBadge);
        card.append(header, badges);

        if (item.image) {
            const img = document.createElement("img");
            img.src = item.image;
            img.alt = item.name || "Lost item image";
            card.appendChild(img);
        }

        card.append(
            createDetailLine("Category", item.category || "Other"),
            createDetailLine("Description", item.description || ""),
            createDetailLine("Location", item.location || ""),
            createDetailLine("Date Lost", item.date || "")
        );

        if (item.contact) {
            card.appendChild(createDetailLine("Contact", item.contact));
        }

        const actions = document.createElement("div");
        actions.className = "item-actions";

        const recoverBtn = document.createElement("button");
        recoverBtn.type = "button";
        recoverBtn.className = "card-btn btn-recover";
        recoverBtn.textContent =
            status === "Recovered" ? "Reopen as Lost" : "Mark as Recovered";
        recoverBtn.addEventListener("click", () => toggleItemStatus(item.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "card-btn btn-delete";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => deleteItem(item.id));

        actions.append(recoverBtn, deleteBtn);
        card.appendChild(actions);

        lostItemsList.appendChild(card);
    });
}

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
        displayLostItems();
        showSuccess("Lost item reported successfully!");
    };

    if (!file) return save("");

    const reader = new FileReader();
    reader.onload = () => save(reader.result);
    reader.onerror = () => showError("Image reading failed. Please try again.");
    reader.readAsDataURL(file);
});

clearRecoveredBtn.addEventListener("click", clearRecoveredItems);
displayLostItems();
