
const form = document.getElementById("foundItemForm");
const imageInput = document.getElementById("itemImage");
const imagePreview = document.getElementById("imagePreview");
const message = document.getElementById("successMessage");

const isLoggedIn = localStorage.getItem("loggedIn");

if (isLoggedIn !== "true") {
    localStorage.setItem("redirectAfterLogin", "found-items.html");
    window.location.href = "login.html";
}

// Load previously saved found items
let items = JSON.parse(localStorage.getItem("foundItems")) || [];

// Image preview
imageInput.addEventListener("change", function () {
    const file = this.files[0];

    imagePreview.innerHTML = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image file.");
        this.value = "";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("Image size must be less than 2 MB.");
        this.value = "";
        return;
    }

    const image = document.createElement("img");
    image.src = URL.createObjectURL(file);

    imagePreview.appendChild(image);
});

// Submit found item
form.addEventListener("submit", function (e) {
    e.preventDefault();

    const get = id => document.getElementById(id).value.trim();
    const file = imageInput.files[0];

    const item = {
        id: Date.now(),
        name: get("itemName"),
        category: get("category"),
        description: get("description"),
        location: get("location"),
        date: get("dateFound"),
        image: ""
    };

    if (!file) {
        alert("Please select an item image.");
        return;
    }

    if (!file.type.startsWith("image/") ||
        file.size > 2 * 1024 * 1024) {
        alert("Please select a valid image under 2 MB.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function () {
        item.image = reader.result;

        try {
            items.push(item);

            localStorage.setItem(
                "foundItems",
                JSON.stringify(items)
            );

            form.reset();
            imagePreview.innerHTML = "";

            message.textContent =
                "Found item reported successfully!";

            items = JSON.parse(localStorage.getItem("foundItems")) || [];

        } catch (error) {
            alert("Unable to save item. Storage may be full.");
            items.pop();
        }
    };

    reader.onerror = function () {
        alert("Image reading failed. Please try again.");
    };

    reader.readAsDataURL(file);
});
