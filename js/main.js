
// Get the container where reported items will appear
const reportedItems = document.getElementById("reportedItems");

// Get saved found items from localStorage
const foundItems = JSON.parse(
    localStorage.getItem("foundItems")
) || [];

// Display an empty message if there are no items
if (foundItems.length === 0) {
    reportedItems.innerHTML = `
        <p class="empty-message">
            No items reported yet. Check back soon!
        </p>
    `;
} else {
    // Display each reported item
    reportedItems.innerHTML = "";

    foundItems.forEach(function (item) {
        const card = document.createElement("article");
        card.className = "reported-item-card";

        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.name;
        image.className = "reported-item-image";

        const name = document.createElement("h3");
        name.textContent = item.name;

        const category = document.createElement("p");
        category.textContent = "Category: " + item.category;

        const description = document.createElement("p");
        description.textContent = item.description;

        const location = document.createElement("p");
        location.textContent = "Location: " + item.location;

        const date = document.createElement("p");
        date.textContent = "Date found: " + item.date;

        card.append(
            image,
            name,
            category,
            description,
            location,
            date
        );

        reportedItems.appendChild(card);
    });
}
