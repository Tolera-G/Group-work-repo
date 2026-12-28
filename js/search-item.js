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

const form = document.querySelector(".claim-form");
const message = document.querySelector(".form-message");

form.addEventListener("submit", function (e) {
  e.preventDefault();

  const contact = document.querySelector(".contact-input").value.trim();
  const declared = document.querySelector(".declaration-input").checked;
  const looksValid = contact.includes("@") || /^[0-9 +]{9,15}$/.test(contact);

  if (!looksValid) {
    message.textContent = "Enter a valid phone number or email.";
    message.className = "form-message error";
    return;
  }

  if (!declared) {
    message.textContent = "Please confirm the declaration.";
    message.className = "form-message error";
    return;
  }

  message.textContent = "";
});



const claim = {
  id: Date.now(),
  item: document.querySelector(".item-name-input").value,
  fullName: document.querySelector(".full-name-input").value.trim(),
  studentId: document.querySelector(".student-id-input").value.trim(),
  contact: contact,
  description: document.querySelector(".description-input").value.trim(),
  proof: document.querySelector(".proof-input").value.trim(),
  photoName: document.querySelector(".photo-input").files[0]
    ? document.querySelector(".photo-input").files[0].name : "",
  status: "Pending",
  date: new Date().toISOString().split("T")[0]
};

const claims = JSON.parse(localStorage.getItem("findit_claims") || "[]");
claims.push(claim);
localStorage.setItem("findit_claims", JSON.stringify(claims));


message.textContent = "Claim submitted. Status: Pending review.";
message.className = "form-message success";
form.reset();
document.querySelector(".item-name-input").value = itemName || "";

(() => {
  const form = document.querySelector('.claim-form');
  const proof = form.querySelector('.proof-input');
  const count = form.querySelector('.proof-count');
  const photo = form.querySelector('.photo-input');
  const preview = form.querySelector('.proof-preview');
  const removeBtn = form.querySelector('.remove-photo-btn');
  const message = form.querySelector('.form-message');

  function updateCount() {
    count.textContent = `${proof.value.length} / 300 (at least 20)`;
  }

  function clearPhoto() {
    photo.value = '';
    preview.removeAttribute('src');
    preview.hidden = true;
    removeBtn.hidden = true;
  }

  proof.addEventListener('input', updateCount);
  removeBtn.addEventListener('click', clearPhoto);

  photo.addEventListener('change', () => {
    const file = photo.files[0];
    if (!file) return clearPhoto();

    if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) {
      clearPhoto();
      message.textContent = 'Choose an image smaller than 2 MB.';
      message.className = 'form-message error';
      return;
    }

    message.textContent = '';
    preview.src = URL.createObjectURL(file);
    preview.hidden = false;
    removeBtn.hidden = false;
  });

  form.addEventListener('reset', () => {
    clearPhoto();
    setTimeout(updateCount);
  form.addEventListener('submit', (event) => {
    if (proof.value.trim().length >= 20) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    message.textContent = 'Proof must be at least 20 characters.';
    message.className = 'form-message error';
    proof.focus();
  }, true);

    

  });
})();