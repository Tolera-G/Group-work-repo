const viewButtons = document.querySelectorAll(".view-btn");
const detailsBox = document.querySelector(".details-box");
const closeButton = document.querySelector(".close-btn");

viewButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    detailsBox.querySelector(".details-title").textContent = button.dataset.name;
    detailsBox.querySelector(".details-category").textContent = button.dataset.category;
    detailsBox.querySelector(".details-location").textContent = button.dataset.location;
    detailsBox.querySelector(".details-date").textContent = button.dataset.date;
    detailsBox.querySelector(".details-description").textContent = button.dataset.description;
    detailsBox.querySelector(".details-contact").textContent = button.dataset.contact;
    detailsBox.querySelector(".details-status").textContent = button.dataset.status;
    detailsBox.classList.add("show");
  });
});

closeButton.addEventListener("click", function () {
  detailsBox.classList.remove("show");
});
detailsBox.querySelector(".claim-btn").href =
  "claim-item.html?item=" + encodeURIComponent(button.dataset.name);

  const params = new URLSearchParams(window.location.search);
const itemName = params.get("item");

if (itemName) {
  document.querySelector(".item-name-input").value = itemName;
}