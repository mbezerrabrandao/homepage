const portraitLink = document.querySelector(".portrait-link");
const portraitDialog = document.querySelector("#portrait-dialog");

if (typeof portraitDialog?.showModal === "function") {
  portraitLink.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    portraitDialog.showModal();
  });

  portraitDialog.addEventListener("click", (event) => {
    if (event.target === portraitDialog) {
      const bounds = portraitDialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) portraitDialog.close();
    }
  });
}

for (const photo of document.querySelectorAll(".cv-avatar img")) {
  photo.addEventListener("error", () => { photo.hidden = true; });
  if (photo.complete && !photo.naturalWidth) photo.hidden = true;
}
