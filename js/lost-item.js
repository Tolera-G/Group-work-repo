// =========================
// LOST ITEM MANAGEMENT
// =========================

const lostItemForm = document.getElementById("lostItemForm");
const lostItemsList = document.getElementById("lostItemsList");
const successMessage = document.getElementById("successMessage");

// Get saved lost items
let lostItems = JSON.parse(localStorage.getItem("lostItems")) || [];

// Display reported lost items
function displayLostItems() {

    lostItemsList.innerHTML = "";

    if (lostItems.length === 0) {
        lostItemsList.innerHTML =
            "<p>No lost items have been reported yet.</p>";
        return;
    }

    lostItems.forEach(function(item) {

        const itemCard = document.createElement("div");
        itemCard.className = "item-card";

        const itemTitle = document.createElement("h3");
        itemTitle.textContent = item.name;

        const category = document.createElement("p");
        category.textContent = "Category: " + item.category;

        const description = document.createElement("p");
        description.textContent = "Description: " + item.description;

        const location = document.createElement("p");
        location.textContent = "Location: " + item.location;

        const date = document.createElement("p");
        date.textContent = "Date Lost: " + item.date;

        itemCard.appendChild(itemTitle);

        if (item.image) {
            const image = document.createElement("img");
            image.src = item.image;
            image.alt = item.name;
            itemCard.appendChild(image);
        }

        itemCard.appendChild(category);
        itemCard.appendChild(description);
        itemCard.appendChild(location);
        itemCard.appendChild(date);

        lostItemsList.appendChild(itemCard);
    });
}

// Submit a new lost item
lostItemForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const itemName = document.getElementById("itemName").value.trim();
    const category = document.getElementById("category").value;
    const description = document.getElementById("description").value.trim();
    const location = document.getElementById("location").value.trim();
    const lostDate = document.getElementById("lostDate").value;
    const imageInput = document.getElementById("itemImage");

    if (!itemName || !category || !description || !location || !lostDate) {
        alert("Please complete all required fields.");
        return;
    }

    // Check the lost date
    const selectedDate = new Date(lostDate + "T00:00:00");
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    if (selectedDate > today) {
        alert("The lost date cannot be in the future.");
        return;
    }

    const imageFile = imageInput.files[0];

    if (imageFile && !imageFile.type.startsWith("image/")) {
        alert("Please select a valid image.");
        return;
    }

    if (imageFile && imageFile.size > 2 * 1024 * 1024) {
        alert("Please choose an image smaller than 2 MB.");
        return;
    }

    // Save the item
    function saveLostItem(imageData) {

        const newItem = {
            name: itemName,
            category: category,
            description: description,
            location: location,
            date: lostDate,
            image: imageData
        };

        lostItems.push(newItem);

        localStorage.setItem("lostItems", JSON.stringify(lostItems));

        displayLostItems();

        lostItemForm.reset();

        successMessage.textContent =
            "Your lost item has been reported successfully!";

        setTimeout(function() {
            successMessage.textContent = "";
        }, 4000);
    }

    // Upload the optional image
    if (imageFile) {

        const reader = new FileReader();

        reader.onload = function() {
            saveLostItem(reader.result);
        };

        reader.onerror = function() {
            alert("There was a problem uploading your image.");
        };

        reader.readAsDataURL(imageFile);

    } else {
        saveLostItem("");
    }

});

// Show saved items when the page opens
displayLostItems();