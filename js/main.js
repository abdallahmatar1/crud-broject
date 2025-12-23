// ======================== Global Variables ========================
let contactNameInput = document.getElementById("contactName");
let contactPhoneInput = document.getElementById("contactPhone");
let contactEmailInput = document.getElementById("contactEmail");
let contactAddressInput = document.getElementById("contactAddress");
let contactGroupInput = document.getElementById("contactGroup");
let contactNotesInput = document.getElementById("contactNotes");
let contactFavoriteInput = document.getElementById("contactFavorite");
let contactEmergencyInput = document.getElementById("contactEmergency");
let avatarInputInput = document.getElementById("avatarInput");
let searchInput = document.getElementById("searchInput");

let totalValue = document.getElementById("total-value");
let favValue = document.getElementById("fav-value");
let emValue = document.getElementById("em-value");

let contactList = [];
let currentIndex = 0;
let isEditing = false;

// Avatar gradients
const gradients = [
  "linear-gradient(to right bottom, oklch(0.585 0.233 277.117), oklch(0.541 0.281 293.009))",
  "linear-gradient(to right bottom, oklch(0.769 0.188 70.08), oklch(0.646 0.222 41.116))",
  "linear-gradient(to right bottom, oklch(0.667 0.295 322.15), oklch(0.592 0.249 0.584))",
  "linear-gradient(to right bottom, oklch(0.72 0.21 25), oklch(0.62 0.26 5))",
  "linear-gradient(to right bottom, oklch(0.78 0.18 150), oklch(0.65 0.24 130))",
  "linear-gradient(to right bottom, oklch(0.7 0.2 260), oklch(0.58 0.27 280))",
  "linear-gradient(to right bottom, oklch(0.74 0.19 310), oklch(0.62 0.25 330))",
  "linear-gradient(to right bottom, oklch(0.8 0.22 70), oklch(0.68 0.28 50))",
];

// ======================== Load Data ========================
if (localStorage.getItem("contactsContainer")) {
  contactList = JSON.parse(localStorage.getItem("contactsContainer"));
  displayData();
  updateTotalCount();
  updateFavoritesSection();
  updateEmergencySection();
}

// ======================== Helper Functions ========================
function getAvatarLetters(name) {
  let parts = name.split(" ");
  return (
    parts[0].charAt(0).toUpperCase() +
    parts[parts.length - 1].charAt(0).toUpperCase()
  );
}

function getGradientForName(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return gradients[Math.abs(hash % gradients.length)];
}

function getGroupBadge(group) {
  switch (group.toLowerCase()) {
    case "family":
      return "badge-family";
    case "friends":
      return "badge-friends";
    case "work":
      return "badge-work";
    case "school":
      return "badge-school";
    default:
      return "badge-other";
  }
}

// ======================== Add Contact ========================
function addContact() {
  if (contactNameInput.value.trim() === "") {
    return Swal.fire({
      title: "Missing Name",
      text: "Please enter a name for the contact!",
      icon: "error",
    });
  }

  if (contactPhoneInput.value === "") {
    return Swal.fire({
      title: "Missing Phone",
      text: "Please enter aPhone number!",
      icon: "error",
    });
  }

  for (let c of contactList) {
    if (c.phone === contactPhoneInput.value) {
      return Swal.fire({
        title: "Duplicate Phone Number",
        text: `A contact with this phone number already exists: ${c[i].name}`,
        icon: "error",
      });
    }
  }

  if (validationName() && validationPhone() && validationEmail()) {
    const contact = {
      name: contactNameInput.value.trim(),
      phone: contactPhoneInput.value,
      email: contactEmailInput.value,
      address: contactAddressInput.value,
      group: contactGroupInput.value,
      notes: contactNotesInput.value,
      fav: contactFavoriteInput.checked ? "yes" : "no",
      emergency: contactEmergencyInput.checked ? "yes" : "no",
    };

    contactList.push(contact);
    localStorage.setItem("contactsContainer", JSON.stringify(contactList));

    bootstrap.Modal.getInstance(document.getElementById("contactModal")).hide();

    Swal.fire({
      title: "Added",
      text: "Contact has been added successfully.",
      icon: "success",
      timer: 1500,
      showConfirmButton: false,
    });

    displayData();
    updateTotalCount();
    updateFavoritesSection();
    updateEmergencySection();
    clearForm();
    isEditing = false;
  }
}

function displayData() {
  let output = "";

  for (let i = 0; i < contactList.length; i++) {
    output += createCols(i);
  }

  document.getElementById("rowData").innerHTML = output;
  document.getElementById("emptyState").style.display = contactList.length
    ? "none"
    : "block";
}

// ======================== Search ========================
function searchData() {
  let term = searchInput.value.toLowerCase();
  if (!term.trim()) return displayData();

  let results = "";
  for (let i = 0; i < contactList.length; i++) {
    let c = contactList[i];
    if (
      c.name.toLowerCase().includes(term) ||
      c.phone.includes(term) ||
      (c.email || "").toLowerCase().includes(term) ||
      (c.group || "").toLowerCase().includes(term)
    ) {
      results += createCols(i);
    }
  }
  document.getElementById("rowData").innerHTML = results;
}

// ======================== Contact Card Template ========================
function createCols(i) {
  let c = contactList[i];

  return `
        <div class="col-12 col-lg-6">
            <div class="contact-card bg-white">

                <div class="header d-flex align-items-start gap-3">

                    <div class="position-relative flex-shrink-0">
                        <div class="avatar d-flex justify-content-center align-items-center fw-bold text-white"
                            style="background:${getGradientForName(c.name)}">
                            ${getAvatarLetters(c.name)}
                        </div>

                        <div class="position-absolute em-icon rounded-circle d-flex justify-content-center align-items-center"
                            style="opacity:${c.emergency === "yes" ? 1 : 0}">
                            <i class="fa fa-heart-pulse text-white"></i>
                        </div>

                        <div class="position-absolute f-icon rounded-circle d-flex justify-content-center align-items-center"
                            style="opacity:${c.fav === "yes" ? 1 : 0}">
                            <i class="fa fa-star text-white"></i>
                        </div>
                    </div>

                    <div class="flex-grow-1">
                        <h5 class="name m-0">${c.name}</h5>
                        <div class="d-flex align-items-center gap-2 text-secondary mt-1">
                            <div class="icon-circle text-primary"><i class="fa-solid fa-phone"></i></div>
                            <span class="small">${c.phone}</span>
                        </div>
                    </div>

                </div>

                <div class="details">
                    ${
                      c.email
                        ? `<div class="d-flex align-items-center gap-2 mb-2">
                        <div class="icon-circle bg-purple bg-opacity-10 text-purple"><i class="fa-solid fa-envelope"></i></div>
                        <span class="text-muted small">${c.email}</span>
                    </div>`
                        : ""
                    }

                    ${
                      c.address
                        ? `<div class="d-flex align-items-center gap-2">
                        <div class="icon-circle bg-green text-green"><i class="fa-solid fa-location-dot"></i></div>
                        <span class="text-muted small">${c.address}</span>
                    </div>`
                        : ""
                    }
                </div>

                <div class="tags mb-1 d-flex gap-2">
                    ${
                      c.group
                        ? `<span class="badge rounded-2 ${getGroupBadge(
                            c.group
                          )}">${c.group}</span>`
                        : ""
                    }
                    ${
                      c.emergency === "yes"
                        ? `<span class="badge bg-danger text-white rounded-2">Emergency</span>`
                        : ""
                    }
                </div>

                <div class="contact-footer d-flex justify-content-between align-items-center">

                    <div class="d-flex gap-2">
                        <a href="tel:${
                          c.phone
                        }" class="footer-btn footer-btn-phone-bg">
                            <i class="fa-solid fa-phone text-green"></i>
                        </a>

                        ${
                          c.email
                            ? `
                        <a href="mailto:${c.email}" class="footer-btn footer-btn-email-bg">
                            <i class="fa-solid fa-envelope text-purple"></i>
                        </a>`
                            : ""
                        }
                    </div>

                    <div class="d-flex gap-2">
                        <button onclick="toggleFavorite(${i})" class="footer-btn btn ${
    c.fav === "yes" ? "toogle-fav-bg" : "toogle-fav-regular-bg"
  }">
                            <i class="${
                              c.fav === "yes"
                                ? "fa-solid fa-star toogle-fav-color"
                                : "fa-regular fa-star toogle-fav-regular-color"
                            }"></i>
                        </button>

                        <button onclick="toggleEmergency(${i})" class="footer-btn btn ${
    c.emergency === "yes" ? "toogle-em-bg" : "toogle-em-regular-bg"
  }">
                            <i class="${
                              c.emergency === "yes"
                                ? "fa fa-heart-pulse toogle-em-color"
                                : "fa-regular fa-heart toogle-em-regular-color"
                            }"></i>
                        </button>

                        <button onclick="setUpdateInfo(${i})" class="footer-btn btn toogle-edit-bg"
                                data-bs-toggle="modal" data-bs-target="#contactModal">
                            <i class="fa-solid fa-pen text-muted"></i>
                        </button>

                        <button onclick="deleteContact(${i})" class="footer-btn btn toogle-del-bg">
                            <i class="fa-solid fa-trash text-muted"></i>
                        </button>
                    </div>

                </div>

            </div>
        </div>`;
}

// ======================== Favorites ========================
function updateFavoritesSection() {
  let favCardBody = document.querySelector(".fav-card .card-body");
  let favContacts = contactList.filter((c) => c.fav === "yes");

  favValue.innerHTML = favContacts.length;

  if (!favContacts.length) {
    favCardBody.innerHTML = `<p class="empty-text">No favorites yet</p>`;
    return;
  }

  let html = "";
  for (let c of favContacts) {
    html += `
            <div class="mini-contact d-flex align-items-center justify-content-between">
                <div class="left d-flex align-items-center gap-2">
                    <div class="mini-avatar" style="background:${getGradientForName(
                      c.name
                    )}">${getAvatarLetters(c.name)}</div>
                    <div>
                        <p class="mini-name">${c.name}</p>
                        <p class="mini-phone">${c.phone}</p>
                    </div>
                </div>
                <a href="tel:${
                  c.phone
                }" class="call-mini"><i class="fa fa-phone"></i></a>
            </div>`;
  }

  favCardBody.innerHTML = html;
}

// ======================== Emergency ========================
function updateEmergencySection() {
  let emCardBody = document.querySelector(".emergency-card .card-body");
  let emContacts = contactList.filter((c) => c.emergency === "yes");

  emValue.innerHTML = emContacts.length;

  if (!emContacts.length) {
    emCardBody.innerHTML = `<p class="empty-text">No emergency contacts</p>`;
    return;
  }

  let html = "";
  for (let c of emContacts) {
    html += `
        <div class="mini-contact d-flex align-items-center justify-content-between">
            <div class="left d-flex align-items-center gap-2">
                <div class="mini-avatar" style="background:${getGradientForName(
                  c.name
                )}">${getAvatarLetters(c.name)}</div>
                <div>
                    <p class="mini-name">${c.name}</p>
                    <p class="mini-phone">${c.phone}</p>
                </div>
            </div>
            <a href="tel:${
              c.phone
            }" class="call-mini"><i class="fa fa-phone"></i></a>
        </div>`;
  }

  emCardBody.innerHTML = html;
}

// ======================== Delete ========================
function deleteContact(index) {
  Swal.fire({
    title: "Delete Contact?",
    text: `Are you sure you want to delete ${contactList[i].name}? This action cannot be undone.`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#DC2626",
    cancelButtonColor: "#6B7280",
    confirmButtonText: "Yes, delete it",
  }).then((result) => {
    if (result.isConfirmed) {
      contactList.splice(index, 1);
      localStorage.setItem("contactsContainer", JSON.stringify(contactList));

      displayData();
      updateTotalCount();
      updateFavoritesSection();
      updateEmergencySection();

      Swal.fire({
        title: "Deleted!",
        text: "Contact has been deleted.",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    }
  });
}

// ======================== Update ========================
function setUpdateInfo(index) {
  currentIndex = index;
  isEditing = true;

  let c = contactList[index];

  contactNameInput.value = c.name;
  contactPhoneInput.value = c.phone;
  contactEmailInput.value = c.email;
  contactAddressInput.value = c.address;
  contactGroupInput.value = c.group;
  contactNotesInput.value = c.notes;

  contactFavoriteInput.checked = c.fav === "yes";
  contactEmergencyInput.checked = c.emergency === "yes";
}

function updateData() {
  if (contactNameInput.value.trim() === "") {
    return Swal.fire({
      title: "Missing Name",
      text: "Please enter a name for the contact!",
      icon: "error",
    });
  }

  if (validationName() && validationPhone() && validationEmail()) {
    contactList[currentIndex] = {
      name: contactNameInput.value.trim(),
      phone: contactPhoneInput.value,
      email: contactEmailInput.value,
      address: contactAddressInput.value,
      group: contactGroupInput.value,
      notes: contactNotesInput.value,
      fav: contactFavoriteInput.checked ? "yes" : "no",
      emergency: contactEmergencyInput.checked ? "yes" : "no",
    };

    localStorage.setItem("contactsContainer", JSON.stringify(contactList));

    displayData();
    updateTotalCount();
    updateFavoritesSection();
    updateEmergencySection();

    bootstrap.Modal.getInstance(document.getElementById("contactModal")).hide();
    clearForm();
    isEditing = false;

    Swal.fire({
      title: "Updated!",
      text: "Contact updated successfully",
      icon: "success",
      timer: 1500,
      showConfirmButton: false,
    });
  }
}

// ======================== Submit ========================
function submitContact() {
  if (isEditing) {
    updateData();
  } else {
    addContact();
  }
}

// ======================== Validation ========================
function validationName() {
  let regex = /^[\p{L} ]{3,50}$/u;
  let text = contactNameInput.value;
  let msgName = document.getElementById("msgName");

  if (regex.test(text)) {
    contactNameInput.classList.add("is-valid");
    contactNameInput.classList.remove("is-invalid");
    msgName.classList.add("d-none");
    return true;
  } else {
    contactNameInput.classList.add("is-invalid");
    contactNameInput.classList.remove("is-valid");
    msgName.classList.remove("d-none");
    return false;
  }
}

function validationPhone() {
  let regex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
  let text = contactPhoneInput.value;
  let msgPhone = document.getElementById("msgPhone");

  if (regex.test(text)) {
    contactPhoneInput.classList.add("is-valid");
    contactPhoneInput.classList.remove("is-invalid");
    msgPhone.classList.add("d-none");
    return true;
  } else {
    contactPhoneInput.classList.add("is-invalid");
    contactPhoneInput.classList.remove("is-valid");
    msgPhone.classList.remove("d-none");
    return false;
  }
}

function validationEmail() {
  let regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  let text = contactEmailInput.value.trim();
  let msgEmail = document.getElementById("msgEmail");

  if (!text) {
    msgEmail.classList.add("d-none");
    contactEmailInput.classList.remove("is-valid", "is-invalid");
    return true;
  }

  if (regex.test(text)) {
    contactEmailInput.classList.add("is-valid");
    contactEmailInput.classList.remove("is-invalid");
    msgEmail.classList.add("d-none");
    return true;
  }

  contactEmailInput.classList.add("is-invalid");
  contactEmailInput.classList.remove("is-valid");
  msgEmail.classList.remove("d-none");
  return false;
}

function clearForm() {
  contactNameInput.value = "";
  contactPhoneInput.value = "";
  contactEmailInput.value = "";
  contactAddressInput.value = "";
  contactGroupInput.value = "";
  contactNotesInput.value = "";

  contactFavoriteInput.checked = false;
  contactEmergencyInput.checked = false;
}

function updateTotalCount() {
  totalValue.innerHTML = contactList.length;
}
