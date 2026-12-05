(() => {
  const addButton = document.querySelector(".content-box");
  const viewButton = document.querySelector("#view_button");
  const accountButton = document.querySelector("#account_button");
  const logoutButton = document.querySelector("#logout_button");
  const accountView = document.querySelector("#account-view");
  const modal = document.querySelector("#item-modal");
  const detailsModal = document.querySelector("#details-modal");
  const itemForm = document.querySelector("#item-form");
  const closeButton = modal?.querySelector(".modal-close");
  const cancelButton = modal?.querySelector(".cancel-button");
  const detailsCloseButton = detailsModal?.querySelector(".details-close");
  const nameInput = document.querySelector("#item-name");
  const main = document.querySelector(".Main");

  if (!addButton || !viewButton || !accountButton || !logoutButton || !accountView ||
      !modal || !detailsModal || !itemForm || !main) { //if any mission it will return
    return;
  }

  let editingIndex = null;

  const getSavedItems = () => { //get save file from local storage
    const items = JSON.parse(localStorage.getItem("keyStorageItems") || "[]");
    return Array.isArray(items) ? items : [];
  };

  const renderSavedItem = (item) => { //render all file save
    const card = document.createElement("article");
    card.className = "saved-item";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Show details for ${item.name}`);

    const showDetails = () => { //display all details
      document.querySelector("#details-title").textContent = item.name;
      document.querySelector("#details-username").textContent = item.username || "N/A";
      document.querySelector("#details-password").textContent = item.password || "N/A";
      document.querySelector("#details-url").textContent = item.url || "N/A";
      document.querySelector("#details-notes").textContent = item.notes || "N/A";
      detailsModal.hidden = false;
      document.body.style.overflow = "hidden";
      detailsCloseButton?.focus();
    };

    card.addEventListener("click", (event) => { //pop up details when click on the form
      if (!event.target.closest("button")) {
        showDetails();
      }
    });

    card.addEventListener("keydown", (event) => {
      if ((event.key === "Enter" || event.key === " ") && event.target === card) {
        event.preventDefault();
        showDetails();
      }
    });

    const editButton = document.createElement("button"); //set up edit button
    editButton.className = "edit-item";
    editButton.type = "button";
    editButton.setAttribute("aria-label", `Edit ${item.name}`);
    editButton.textContent = "\u270e";

    editButton.addEventListener("click", () => { //edit function
      editingIndex = Array.from(main.querySelectorAll(".saved-item")).indexOf(card);
      itemForm.elements.namedItem("name").value = item.name || "";
      itemForm.elements.namedItem("username").value = item.username || "";
      itemForm.elements.namedItem("password").value = item.password || "";
      itemForm.elements.namedItem("url").value = item.url || "";
      itemForm.elements.namedItem("notes").value = item.notes || "";
      modal.querySelector("#item-modal-title").textContent = "Edit item";
      modal.querySelector(".save-button").textContent = "Update";
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      nameInput?.focus();
    });

    const deleteButton = document.createElement("button"); //delete set up
    deleteButton.className = "delete-item";
    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", `Delete ${item.name}`);
    deleteButton.textContent = "\u00d7";

    deleteButton.addEventListener("click", () => { //delete function
      const items = getSavedItems();
      const liveIndex = Array.from(main.querySelectorAll(".saved-item")).indexOf(card);
      items.splice(liveIndex, 1);
      localStorage.setItem("keyStorageItems", JSON.stringify(items));
      renderItems(items);
    });

    const name = document.createElement("h3"); //display information in the form
    name.textContent = item.name;

    const username = document.createElement("p");
    username.textContent = item.username ? `Username: ${item.username}` : "Username: -";

    const url = document.createElement("p");
    url.textContent = `URL: ${item.url || "N/A"}`;

    const notes = document.createElement("p");
    notes.textContent = `Notes: ${item.notes || "N/A"}`;

    card.append(editButton, deleteButton, name, username, url, notes);
    main.append(card);
  };

  const renderItems = (items) => {
    main.querySelectorAll(".saved-item").forEach((card) => card.remove());
    items.forEach((item, index) => renderSavedItem(item, index));
  };

  const setPage = (page) => { //switch between view and account page
    const showAccount = page === "account";
    accountView.hidden = !showAccount;
    addButton.hidden = showAccount;
    main.querySelectorAll(".saved-item").forEach((card) => {
      card.hidden = showAccount;
    });
    viewButton.classList.toggle("active", !showAccount);
    accountButton.classList.toggle("active", showAccount);
  };
  //with limited of ability edit account just for demonstrate there is no function
  renderItems(getSavedItems());

  const openModal = () => { //add item set up
    editingIndex = null;
    itemForm.reset();
    modal.querySelector("#item-modal-title").textContent = "Add item";
    modal.querySelector(".save-button").textContent = "Save";
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    nameInput?.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = detailsModal.hidden ? "" : "hidden";
    itemForm.reset();
    editingIndex = null;
    modal.querySelector("#item-modal-title").textContent = "Add item";
    modal.querySelector(".save-button").textContent = "Save";
    addButton.focus();
  };

  const closeDetailsModal = () => {
    detailsModal.hidden = true;
    document.body.style.overflow = modal.hidden ? "" : "hidden";
    document.querySelector("#details-password").textContent = "";
  };

  addButton.addEventListener("click", openModal); //function for add item
  viewButton.addEventListener("click", () => setPage("view")); //switch to view page
  accountButton.addEventListener("click", () => setPage("account")); //switch to account page
  logoutButton.addEventListener("click", () => { //logout function = return to login page
    window.location.href = "index.html";
  });
  closeButton?.addEventListener("click", closeModal);
  cancelButton?.addEventListener("click", closeModal);
  detailsCloseButton?.addEventListener("click", closeDetailsModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  detailsModal.addEventListener("click", (event) => {
    if (event.target === detailsModal) {
      closeDetailsModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!detailsModal.hidden) {
        closeDetailsModal();
      } else if (!modal.hidden) {
        closeModal();
      }
    }
  });

  itemForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(itemForm); //get information from form
    const item = { 
      name: String(formData.get("name") || "").trim(),
      username: String(formData.get("username") || "").trim(),
      password: String(formData.get("password") || ""),
      url: String(formData.get("url") || "").trim(),
      notes: String(formData.get("notes") || "").trim()
    };

    try {
      const items = getSavedItems();
      if (editingIndex === null) {
        items.push(item);
      } else {
        items[editingIndex] = item;
      }

      localStorage.setItem("keyStorageItems", JSON.stringify(items));
      renderItems(items);
      closeModal();
    } catch (error) {
      console.error("Unable to save item:", error);
    }
  });
})();