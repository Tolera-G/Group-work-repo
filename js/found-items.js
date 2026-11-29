
const imageInput = document.getElementById("itemImage");
const imagePreview = document.getElementById("imagePreview");

imageInput.addEventListener("change", function () {
    const file = this.files[0];

    imagePreview.innerHTML = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image file.");
        this.value = "";
        return;
    }

    const image = document.createElement("img");
    image.src = URL.createObjectURL(file);

    imagePreview.appendChild(image);
});
