const STORAGE_KEY = "contactManagerContacts";
const grid = document.getElementById("contactGrid");
const dialog = document.getElementById("contactDialog");
const form = document.getElementById("contactForm");
const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");
let contacts = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  render();
}
function initials(name) {
  return name.trim().split(/\s+/).slice(0,2).map(part => part[0].toUpperCase()).join("");
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function render() {
  const query = searchInput.value.trim().toLowerCase();
  const favoritesOnly = filterSelect.value === "favorites";
  const shown = contacts.filter(c => {
    const matches = [c.name,c.email,c.phone,c.category].join(" ").toLowerCase().includes(query);
    return matches && (!favoritesOnly || c.favorite);
  });
  document.getElementById("totalCount").textContent = contacts.length;
  document.getElementById("favoriteCount").textContent = contacts.filter(c => c.favorite).length;
  document.getElementById("emptyState").style.display = shown.length ? "none" : "block";
  grid.innerHTML = shown.map(c => `
    <article class="contact-card">
      <div class="person">
        <div class="avatar">${escapeHTML(initials(c.name))}</div>
        <div><h3>${escapeHTML(c.name)}</h3><span class="category">${escapeHTML(c.category)}</span></div>
        <button class="star ${c.favorite ? "active" : ""}" data-action="favorite" data-id="${c.id}" title="Toggle favorite">★</button>
      </div>
      <p class="detail">✉ &nbsp;${escapeHTML(c.email || "No email added")}</p>
      <p class="detail">☎ &nbsp;${escapeHTML(c.phone)}</p>
      <div class="card-actions">
        <button class="small-btn" data-action="edit" data-id="${c.id}">Edit</button>
        <button class="small-btn delete" data-action="delete" data-id="${c.id}">Delete</button>
      </div>
    </article>`).join("");
}
function openForm(contact) {
  form.reset();
  document.getElementById("contactId").value = contact?.id || "";
  document.getElementById("dialogTitle").textContent = contact ? "Edit contact" : "Add a contact";
  if (contact) {
    document.getElementById("name").value = contact.name;
    document.getElementById("email").value = contact.email;
    document.getElementById("phone").value = contact.phone;
    document.getElementById("category").value = contact.category;
    document.getElementById("favorite").checked = contact.favorite;
  }
  dialog.showModal();
}
document.getElementById("addBtn").addEventListener("click", () => openForm());
document.getElementById("closeBtn").addEventListener("click", () => dialog.close());
document.getElementById("cancelBtn").addEventListener("click", () => dialog.close());
form.addEventListener("submit", event => {
  event.preventDefault();
  const id = document.getElementById("contactId").value;
  const contact = {
    id: id || String(Date.now()),
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    category: document.getElementById("category").value,
    favorite: document.getElementById("favorite").checked
  };
  if (!contact.name || !contact.phone) return;
  if (id) contacts = contacts.map(c => c.id === id ? contact : c);
  else contacts.unshift(contact);
  save();
  dialog.close();
});
grid.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const contact = contacts.find(c => c.id === button.dataset.id);
  if (!contact) return;
  if (button.dataset.action === "edit") openForm(contact);
  if (button.dataset.action === "delete" && confirm(`Delete ${contact.name}?`)) {
    contacts = contacts.filter(c => c.id !== contact.id);
    save();
  }
  if (button.dataset.action === "favorite") {
    contact.favorite = !contact.favorite;
    save();
  }
});
searchInput.addEventListener("input", render);
filterSelect.addEventListener("change", render);
render();
