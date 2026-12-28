const detailsBox = document.querySelector('.details-box');
const form = document.querySelector('.claim-form');
const itemNameInput = form.querySelector('.item-name-input');
const proof = form.querySelector('.proof-input');
const count = form.querySelector('.proof-count');
const photo = form.querySelector('.photo-input');
const preview = form.querySelector('.proof-preview');
const removeBtn = form.querySelector('.remove-photo-btn');
const message = form.querySelector('.form-message');

// 1. View details of an item
document.querySelectorAll('.view-btn').forEach((button) => {
  button.addEventListener('click', () => {
    ['name', 'category', 'location', 'date', 'description', 'contact', 'status'].forEach((key) => {
      const target = key === 'name' ? '.details-title' : '.details-' + key;
      detailsBox.querySelector(target).textContent = button.dataset[key];
    });
    detailsBox.classList.add('show');
  });
});

detailsBox.querySelector('.close-btn').addEventListener('click', () => {
  detailsBox.classList.remove('show');
});

// 2. Claim the selected item
detailsBox.querySelector('.claim-btn').addEventListener('click', () => {
  itemNameInput.value = detailsBox.querySelector('.details-title').textContent;
  message.textContent = '';
  form.scrollIntoView({ behavior: 'smooth' });
});

// 3. Proof of ownership
function showMessage(text, type) {
  message.textContent = text;
  message.className = 'form-message ' + type;
}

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
    showMessage('Choose an image smaller than 2 MB.', 'error');
    return;
  }

  message.textContent = '';
  preview.src = URL.createObjectURL(file);
  preview.hidden = false;
  removeBtn.hidden = false;
});

// 4. Submit the claim
form.addEventListener('submit', (event) => {
  event.preventDefault();

  if (!itemNameInput.value) {
    return showMessage('Please view an item and click Claim This Item first.', 'error');
  }

  if ([...form.querySelectorAll('[required]')].some((field) => !field.value.trim())) {
    return showMessage('Please fill in all required fields.', 'error');
  }

  const contact = form.querySelector('.contact-input').value.trim();
  if (!contact.includes('@') && !/^[0-9 +]{9,15}$/.test(contact)) {
    return showMessage('Enter a valid phone number or email.', 'error');
  }

  if (proof.value.trim().length < 20) {
    return showMessage('Proof must be at least 20 characters.', 'error');
  }

  if (!form.querySelector('.declaration-input').checked) {
    return showMessage('Please confirm the declaration.', 'error');
  }

  const claims = JSON.parse(localStorage.getItem('findit_claims') || '[]');
  claims.push({
    id: Date.now(),
    item: itemNameInput.value,
    fullName: form.querySelector('.full-name-input').value.trim(),
    studentId: form.querySelector('.student-id-input').value.trim(),
    contact,
    description: form.querySelector('.description-input').value.trim(),
    proofType: form.querySelector('.proof-type').value,
    proof: proof.value.trim(),
    photoName: photo.files[0] ? photo.files[0].name : '',
    status: 'Pending',
    date: new Date().toISOString().split('T')[0]
  });
  localStorage.setItem('findit_claims', JSON.stringify(claims));

  form.reset();
  clearPhoto();
  updateCount();
  showMessage('Claim submitted. Status: Pending review.', 'success');
});