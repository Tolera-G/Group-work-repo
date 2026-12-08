const form = document.getElementById("lostItemForm");
const message = document.getElementById("successMessage");
let items = JSON.parse(localStorage.getItem("lostItems")) || [];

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
        alert("Please complete all required fields.");
        return;
    }

    if (file && (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024)) {
        alert("Choose a valid image under 2 MB.");
        return;
    }

    const save = data => {
        item.image = data;
        items.push(item);
        localStorage.setItem("lostItems", JSON.stringify(items));
        form.reset();
        message.textContent = "Lost item reported successfully!";
    };

    if (!file) return save("");

    const reader = new FileReader();
    reader.onload = () => save(reader.result);
    reader.onerror = () => alert("Image upload failed.");
    reader.readAsDataURL(file);
});