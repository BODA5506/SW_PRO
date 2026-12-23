
// =========================================================
// dashboard.js - the user's dashboard
// Buyers: overview, saved cars, quiz history, profile
// Showroom owners: showroom setup + inventory management
//
// Backend is the source of truth for showroom data.
// =========================================================

const user = getUser();
const sections = ["overview", "listings", "saved", "history", "profile"];

let statusFilter = "all";
let myShowroom = null;
let serverListings = [];
let editingId = null;
let editingOriginal = null;
let matchedCarId = null;

const modal = document.getElementById("car-modal");
const carForm = document.getElementById("car-form");

const STATUS_BADGES = {
  active: ["Active", "green"],
  draft: ["Draft", "amber"],
  sold: ["Sold", "grey"]
};

function isSeller() {
  return isOwner(getUser());
}

// =========================================================
// API HELPERS
// =========================================================

function hasRealToken() {
  const token = localStorage.getItem("token");
  return !!token && token !== "demo-token";
}

function myListings() {
  return serverListings;
}

function normalizeListing(raw) {
  const car = raw.cars || raw.car || {};
  const showroom = raw.showrooms || raw.showroom || myShowroom || {};

  const brand = car.brand || "";
  const model = car.model || "";

  const rawColor = raw.color || "#2f5bea";
  const color = /^#[0-9a-f]{3,8}$/i.test(rawColor)
    ? rawColor
    : "#2f5bea";

  return {
    id: String(raw.id),
    car_id: car.id == null ? null : String(car.id),
    listing: true,

    owner: getUser().email,
    sellerName: getUser().name,
    sellerEmail: getUser().email,

    brand,
    model,
    name: [brand, model].filter(Boolean).join(" ") || "Car listing",

    year: Number(car.year) || "—",
    price: Number(raw.price) || 0,
    condition: raw.condition || "used",

    body: slug(car.body_type || car.body || "sedan"),
    fuel: slug(car.fuel_type || car.fuel || "unknown"),
    transmission: slug(car.transmission || "unknown"),
    seats: car.seats ?? "—",

    mileage: Number(raw.mileage_km) || 0,
    city: showroom.city || "",
    color,

    image: car.image_url || null,

    status: raw.status || "active",
    description: car.description || "",

    createdAt: raw.created_at || raw.createdAt || new Date().toISOString(),

    serverData: raw
  };
}

async function loadOwnerData() {
  if (!hasRealToken()) {
    throw new Error("Please log in with your account before managing a showroom.");
  }

  const showroomResult = await apiRequest(ENDPOINTS.showrooms + "/my");

  const showrooms = Array.isArray(showroomResult.showrooms)
    ? showroomResult.showrooms
    : [];

  myShowroom = showrooms.length ? showrooms[0] : null;

  if (!myShowroom) {
    serverListings = [];
    saveListings([]);
    return;
  }

  const listingsResult = await apiRequest(ENDPOINTS.showroomCars + "/my");

  const listings = Array.isArray(listingsResult.listings)
    ? listingsResult.listings
    : [];

  serverListings = listings.map(normalizeListing);

  saveListings(serverListings);
}

function showApiError(messageElement, error) {
  messageElement.textContent =
    error.message || "Something went wrong. Please try again.";

  messageElement.className = "form-message error";
}

function syncWithServer(endpoint, method, body) {
  if (!hasRealToken()) return Promise.resolve(null);

  return apiRequest(endpoint, {
    method,
    body: body ? JSON.stringify(body) : undefined
  });
}


// =========================================================
// MENU
// =========================================================

function showSection(name) {
  if (
    sections.indexOf(name) === -1 ||
    (name === "listings" && !isSeller())
  ) {
    name = "overview";
  }

  sections.forEach(section => {
    const element = document.getElementById("section-" + section);

    if (element) {
      element.classList.toggle("active", section === name);
    }
  });

  document.querySelectorAll("#dash-menu a").forEach(link => {
    link.classList.toggle("active", link.dataset.section === name);
  });

  if (name === "overview") renderOverview();
  if (name === "listings") renderInventory();
  if (name === "saved") renderSaved();
  if (name === "history") renderHistory();
  if (name === "profile") renderProfile();
}

window.addEventListener("hashchange", () => {
  showSection(location.hash.slice(1));
});


// =========================================================
// START
// =========================================================

async function startDashboard() {
  renderUserBox();

  setupInventory();
  setupModal();
  setupProfile();

  if (isSeller()) {
    setupShowroomForm();

    try {
      await loadOwnerData();
      renderShowroomState();
    } catch (error) {
      console.error("Could not load showroom data:", error);
      showToast(error.message || "Could not load your showroom data.");
    }
  }

  showSection(location.hash.slice(1) || "overview");
}

function renderUserBox() {
  const current = getUser();

  document.getElementById("side-avatar").textContent = initials(current.name);
  document.getElementById("side-name").textContent = current.name;
  document.getElementById("side-role").textContent =
    (ROLE_NAMES[current.role] || "Customer") + " account";

  document.querySelectorAll(".seller-only").forEach(element => {
    element.hidden = !isOwner(current);
  });
}


// =========================================================
// SHOWROOM SETUP
// =========================================================

function setupShowroomForm() {
  const form = document.getElementById("showroom-form");
  if (!form) return;

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const message = document.getElementById("showroom-message");
    const submit = document.getElementById("showroom-submit");

    const name = field("showroom-name").value.trim();
    const city = field("showroom-city").value.trim();
    const address = field("showroom-address").value.trim();
    const phone = field("showroom-phone").value.trim();

    message.textContent = "";
    message.className = "form-message";

    if (name.length < 2) {
      message.textContent = "Enter a valid showroom name.";
      message.className = "form-message error";
      return;
    }

    if (city.length < 2) {
      message.textContent = "Enter the showroom city.";
      message.className = "form-message error";
      return;
    }

    submit.disabled = true;

    try {
      const result = await apiRequest(ENDPOINTS.showrooms, {
        method: "POST",
        body: JSON.stringify({
          name,
          city,
          address: address || null,
          phone: phone || null
        })
      });

      myShowroom = result.showroom;

      message.textContent = "Your showroom was created successfully.";
      message.className = "form-message success";

      renderShowroomState();
      renderOverview();
      renderInventory();

      showToast("Showroom created successfully.");
    } catch (error) {
      showApiError(message, error);
    } finally {
      submit.disabled = false;
    }
  });
}

function renderShowroomState() {
  const setup = document.getElementById("showroom-setup");
  const inventorySection = document.getElementById("section-listings");

  if (!isSeller()) {
    if (setup) setup.hidden = true;
    return;
  }

  const hasShowroom = !!myShowroom;

  if (setup) setup.hidden = hasShowroom;

  document.querySelectorAll("[data-add-car]").forEach(button => {
    button.hidden = !hasShowroom;
  });

  if (!hasShowroom) {
    serverListings = [];
    renderInventory();
  }

  if (inventorySection) {
    inventorySection.classList.toggle("no-showroom", !hasShowroom);
  }
}


// =========================================================
// OVERVIEW
// =========================================================

function statTile(title, value, note) {
  const tile = make("div", "stat");
  tile.appendChild(make("span", "", title));
  tile.appendChild(make("strong", "", value));

  if (note) {
    tile.appendChild(make("small", "", note));
  }

  return tile;
}

function miniRow(car, rightText, extra) {
  const row = make("a", "mini-row");
row.href = "car.html?id=" + encodeURIComponent(car.car_id || car.id);
  row.appendChild(carImage(car));

  const text = make("div");
  text.appendChild(make("strong", "", car.name));
  text.appendChild(
    make("span", "", extra || (car.year + " · " + label("fuel", car.fuel)))
  );

  row.appendChild(text);
  row.appendChild(make("b", "", rightText));

  return row;
}

function renderOverview() {
  const current = getUser();
  const firstName = current.name.split(" ")[0];

  document.getElementById("welcome").textContent =
    "Welcome back, " + firstName;

  const history = getJSON("quizHistory", []);
  const saved = getSaved();

  const grid = document.getElementById("stat-grid");
  grid.innerHTML = "";

  const recentList = document.getElementById("recent-list");
  recentList.innerHTML = "";

  const recentTitle = document.getElementById("recent-title");
  const recentLink = document.getElementById("recent-link");

  if (isSeller()) {
    const cars = myListings();
    const active = cars.filter(car => car.status === "active");
    const sold = cars.filter(car => car.status === "sold");

    const value = active.reduce(
      (sum, car) => sum + Number(car.price || 0),
      0
    );

    document.getElementById("welcome-sub").textContent =
      myShowroom
        ? "Here is how your inventory looks today."
        : "Create your showroom to start adding cars.";

    grid.appendChild(statTile("Total cars", cars.length, "in your inventory"));
    grid.appendChild(statTile("Active", active.length, "visible to buyers"));
    grid.appendChild(statTile("Sold", sold.length, "marked as sold"));
    grid.appendChild(statTile("Stock value", formatPrice(value), "active cars"));

    recentTitle.textContent = "Latest cars you added";
    recentLink.href = "#listings";

    const latest = cars
      .slice()
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .slice(0, 4);

    if (!latest.length) {
      recentList.appendChild(
        make(
          "p",
          "muted-text",
          myShowroom
            ? "You have not added any cars yet."
            : "Create your showroom first."
        )
      );
    }

    latest.forEach(car => {
      recentList.appendChild(
        miniRow(car, formatPrice(car.price), car.year + " · " + car.status)
      );
    });

  } else {
    const last = history[0];

    document.getElementById("welcome-sub").textContent =
      "Your saved cars and latest matches.";

    grid.appendChild(statTile("Saved cars", saved.length, "with the heart button"));
    grid.appendChild(statTile("Quizzes taken", history.length, "on this device"));

    grid.appendChild(
      statTile(
        "Best match",
        last && last.top[0] ? last.top[0].name : "-",
        last && last.top[0] ? last.top[0].score + "% match" : "take the quiz"
      )
    );

    grid.appendChild(
      statTile(
        "Budget",
        last && last.profile.budget_max < BUDGET_ANY
          ? formatPrice(last.profile.budget_max)
          : "-",
        "from your last quiz"
      )
    );
  }

  if (!isSeller()) {
    recentTitle.textContent = "Your latest matches";
    recentLink.href = "results.html";

    const last = history[0];

    if (!last) {
      recentList.appendChild(
        make("p", "muted-text", "No matches yet. Take the quiz to get your top 3 cars.")
      );
    } else {
      last.top.forEach(item => {
        const car = findCar(item.id);
        if (car) {
          recentList.appendChild(miniRow(car, item.score + "%"));
        }
      });
    }
  }
}


// =========================================================
// INVENTORY
// =========================================================

function setupInventory() {
  const search = document.getElementById("listing-search");

  if (search) {
    search.addEventListener("input", renderInventory);
  }

  document.querySelectorAll("#status-tabs button").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll("#status-tabs button").forEach(item => {
        item.classList.remove("active");
      });

      button.classList.add("active");
      statusFilter = button.dataset.status;

      renderInventory();
    });
  });
}

function renderInventory() {
  const box = document.getElementById("inventory");
  if (!box) return;

  const searchInput = document.getElementById("listing-search");
  const search = searchInput ? searchInput.value.trim().toLowerCase() : "";

  box.innerHTML = "";

  const all = myListings();

  const cars = all
    .filter(car => statusFilter === "all" || car.status === statusFilter)
    .filter(car => car.name.toLowerCase().includes(search))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

  const empty = document.getElementById("inventory-empty");

  if (empty) {
    empty.hidden = all.length > 0;
  }

  if (all.length > 0 && cars.length === 0) {
    box.appendChild(make("p", "muted-text", "No cars match this search."));
  }

  cars.forEach(car => {
    const card = make(
      "article",
      "inv-card" + (car.status === "sold" ? " sold" : "")
    );

    const image = make("a", "inv-image");
image.href = "car.html?id=" + encodeURIComponent(car.car_id || car.id);
    image.appendChild(carImage(car));

    const badgeInfo = STATUS_BADGES[car.status] || STATUS_BADGES.active;
    image.appendChild(make("span", "badge " + badgeInfo[1], badgeInfo[0]));

    card.appendChild(image);

    const body = make("div", "inv-body");

    body.appendChild(make("h3", "", car.year + " " + car.name));

    body.appendChild(
      make(
        "p",
        "meta",
        label("body", car.body) + " · " +
        label("fuel", car.fuel) + " · " +
        (car.city || "")
      )
    );

    const numbers = make("div", "inv-numbers");

    [
      [formatPrice(car.price), "Price"],
      [formatKm(car.mileage), "Mileage"],
      [car.seats, "Seats"]
    ].forEach(([value, name]) => {
      const cell = make("div");
      cell.appendChild(make("strong", "", value));
      cell.appendChild(make("span", "", name));
      numbers.appendChild(cell);
    });

    body.appendChild(numbers);

    const actions = make("div", "inv-actions");

    const edit = make("button", "btn btn-light btn-sm", "Edit");
    edit.type = "button";
    edit.addEventListener("click", () => openModal(car));

    const toggle = make(
      "button",
      "btn btn-outline btn-sm",
      car.status === "sold" ? "Relist" : "Mark sold"
    );

    toggle.type = "button";

    toggle.addEventListener("click", async () => {
      const nextStatus = car.status === "sold" ? "active" : "sold";

      try {
        await updateListing(car.id, { status: nextStatus });
        showToast(nextStatus === "sold" ? "Marked as sold" : "Car is active again");
      } catch (error) {
        showToast(error.message || "Could not update the listing.");
      }
    });

    const remove = make("button", "btn btn-danger btn-sm", "Delete");
    remove.type = "button";

    remove.addEventListener("click", async () => {
      if (!confirm("Delete the " + car.name + "? This cannot be undone.")) {
        return;
      }

      try {
        await syncWithServer(
          ENDPOINTS.showroomCars + "/" + encodeURIComponent(car.id),
          "DELETE"
        );

        serverListings = serverListings.filter(item => item.id !== car.id);
        saveListings(serverListings);

        renderInventory();
        renderOverview();

        showToast("Car deleted");
      } catch (error) {
        showToast(error.message || "Could not delete the car.");
      }
    });

    actions.appendChild(edit);
    actions.appendChild(toggle);
    actions.appendChild(remove);

    body.appendChild(actions);
    card.appendChild(body);
    box.appendChild(card);
  });
}

async function updateListing(id, changes) {
  const result = await syncWithServer(
    ENDPOINTS.showroomCars + "/" + encodeURIComponent(id),
    "PATCH",
    changes
  );

  if (result && result.listing) {
    const updated = normalizeListing(result.listing);

    serverListings = serverListings.map(car =>
      car.id === String(id) ? updated : car
    );
  } else {
    await loadOwnerData();
  }

  saveListings(serverListings);
  renderInventory();
  renderOverview();
}


// =========================================================
// ADD / EDIT CAR MODAL
// =========================================================

function setupModal() {
  if (!modal || !carForm) return;

  document.querySelectorAll("[data-add-car]").forEach(button => {
    button.addEventListener("click", () => {
      if (!myShowroom) {
        showToast("Create your showroom before adding cars.");
        return;
      }

      openModal(null);
    });
  });

  document.getElementById("modal-close").addEventListener("click", () => {
    modal.close();
  });

  document.getElementById("modal-cancel").addEventListener("click", () => {
    modal.close();
  });

  carForm.addEventListener("submit", event => {
    event.preventDefault();
    saveCarFromForm();
  });

  const catalog = CATALOG;

  fillSelect(field("c-body"), catalog.bodyTypes);

  if (catalog.fuels.length) {
    fillSelect(field("c-fuel"), catalog.fuels);
  }

  const brandList = document.getElementById("brand-list");

  catalog.brands.forEach(brand => {
    brandList.appendChild(
      Object.assign(make("option"), { value: brand })
    );
  });

  field("c-brand").addEventListener("input", () => {
    fillModelList();
    matchCatalogCar();
  });

  field("c-model").addEventListener("input", matchCatalogCar);
  field("c-model").addEventListener("change", matchCatalogCar);
}

function catalogModels(brand) {
  return CATALOG.cars.filter(car =>
    !car.listing &&
    car.brand.toLowerCase() === brand.trim().toLowerCase()
  );
}

function fillModelList() {
  const list = document.getElementById("model-list");
  list.innerHTML = "";

  const seen = new Set();

  catalogModels(field("c-brand").value).forEach(car => {
    if (seen.has(car.model)) return;

    seen.add(car.model);

    list.appendChild(
      Object.assign(make("option"), { value: car.model })
    );
  });
}

function matchCatalogCar() {
  const hint = document.getElementById("catalog-hint");

  const model = field("c-model").value.trim().toLowerCase();

  const car = catalogModels(field("c-brand").value).find(item =>
    item.model.toLowerCase() === model
  );

  if (!car) {
    matchedCarId = null;

    hint.textContent = "Not in our car database. You can still add it by filling in the details yourself.";
    hint.className = "catalog-hint";

    if (!field("c-brand").value.trim()) {
      hint.textContent =
        "Pick a brand and model from the list to fill in the details from our car database.";
    }

    return;
  }

  matchedCarId = car.id;

  field("c-year").value = car.year || field("c-year").value;

  if ([...field("c-body").options].some(option => option.value === car.body)) {
    field("c-body").value = car.body;
  }

  if ([...field("c-fuel").options].some(option => option.value === car.fuel)) {
    field("c-fuel").value = car.fuel;
  }

  field("c-transmission").value = car.transmission;
  field("c-seats").value = car.seats;

  field("c-engine").value = car.engine || "";

  if (car.color && /^#[0-9a-f]{3,8}$/i.test(car.color)) {
    field("c-color").value = car.color;
  }

  if (!field("c-description").value) {
    field("c-description").value = car.description || "";
  }

  setChecked("c-usage", car.usage);
  setChecked("c-strengths", car.strengths);

  hint.textContent =
    "Details filled in from our car database. Add your price, mileage and status.";
  hint.className = "catalog-hint found";
}

function field(id) {
  return document.getElementById(id);
}

function checkedValues(boxId) {
  return [
    ...document.querySelectorAll("#" + boxId + " input:checked")
  ].map(input => input.value);
}

function setChecked(boxId, values) {
  document.querySelectorAll("#" + boxId + " input").forEach(input => {
    input.checked = (values || []).indexOf(input.value) !== -1;
  });
}

function openModal(car) {
  if (!myShowroom) {
    showToast("Create your showroom first.");
    return;
  }

  editingId = car ? car.id : null;
  editingOriginal = car || null;

  matchedCarId = car ? car.car_id : null;

  document.getElementById("modal-title").textContent =
    car ? "Edit car" : "Add a car";

  document.getElementById("car-message").textContent = "";
  document.getElementById("car-message").className = "form-message";

  const current = car || {
    brand: "",
    model: "",
    year: new Date().getFullYear(),
    price: "",
    condition: "used",
    body: "sedan",
    fuel: "petrol",
    transmission: "automatic",
    seats: 5,
    mileage: 0,
    city: myShowroom.city || "",
    color: "#2f5bea",
    engine: "",
    status: "active",
    usage: ["city"],
    strengths: [],
    description: ""
  };

  field("c-brand").value = current.brand;
  field("c-model").value = current.model;
  field("c-year").value = current.year;
  field("c-price").value = current.price;
  field("c-condition").value = current.condition;
  field("c-body").value = current.body;
  field("c-fuel").value = current.fuel;
  field("c-transmission").value = current.transmission;
  field("c-seats").value = current.seats;
  field("c-mileage").value = current.mileage;
  field("c-city").value = myShowroom.city || current.city || "";
  field("c-color").value = current.color || "#2f5bea";
  field("c-engine").value = current.engine || "";
  field("c-status").value = current.status;
  field("c-description").value = current.description || "";

  // Clear any previously selected file whenever the modal opens.
  field("c-image").value = "";

  setChecked("c-usage", current.usage);
  setChecked("c-strengths", current.strengths);

  fillModelList();

  const hint = document.getElementById("catalog-hint");

  hint.textContent = matchedCarId
    ? "Linked to a car in our database."
    : "Pick a brand and model from the list to fill in the details from our car database.";

  hint.className = "catalog-hint" + (matchedCarId ? " found" : "");

  modal.showModal();
  field("c-brand").focus();
}

function showCarFormError(message) {
  const element = document.getElementById("car-message");
  element.textContent = message;
  element.className = "form-message error";
}

// =========================================================
// IMAGE VALIDATION
// =========================================================

function validateCarImage(file) {
  if (!file) return null;

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowedTypes.includes(file.type)) {
    return "Only JPG, PNG and WebP images are allowed.";
  }

  if (file.size > 5 * 1024 * 1024) {
    return "Image size must not exceed 5 MB.";
  }

  return null;
}


// =========================================================
// SAVE CAR
// =========================================================

async function saveCarFromForm() {
  const message = document.getElementById("car-message");
  const submit = document.getElementById("car-submit");

  const brand = field("c-brand").value.trim();
  const model = field("c-model").value.trim();
  const year = Number(field("c-year").value);
  const price = Number(field("c-price").value);

  if (!myShowroom) {
    showCarFormError("Create your showroom before adding cars.");
    return;
  }

  if (!brand || !model) {
    showCarFormError("Enter the brand and the model.");
    return;
  }

  if (!Number.isInteger(year) || year < 1990 || year > 2027) {
    showCarFormError("Enter a year between 1990 and 2027.");
    return;
  }

  if (!Number.isFinite(price) || price < 10000) {
    showCarFormError("Enter a price of at least EGP 10,000.");
    return;
  }

  const mileage = Number(field("c-mileage").value) || 0;
  const seats = Number(field("c-seats").value) || 5;

  if (mileage < 0 || !Number.isInteger(mileage)) {
    showCarFormError("Enter a valid mileage.");
    return;
  }

  if (!Number.isInteger(seats) || seats < 1) {
    showCarFormError("Enter a valid number of seats.");
    return;
  }

  const condition = field("c-condition").value;
  const status = field("c-status").value;
  const color = field("c-color").value;

  const imageFile = field("c-image").files[0];

  const imageError = validateCarImage(imageFile);

  if (imageError) {
    showCarFormError(imageError);
    return;
  }

  const listingData = {
    price,
    condition,
    status,
    mileage_km: mileage,
    color: color || null
  };

  // The current PATCH endpoint updates listing fields only.
  if (editingId && editingOriginal) {
    const changedCarDetails =
      brand !== editingOriginal.brand ||
      model !== editingOriginal.model ||
      year !== Number(editingOriginal.year) ||
      slug(field("c-body").value) !== editingOriginal.body ||
      slug(field("c-fuel").value) !== editingOriginal.fuel ||
      slug(field("c-transmission").value) !== editingOriginal.transmission ||
      seats !== Number(editingOriginal.seats);

    if (changedCarDetails) {
      showCarFormError(
        "The current backend can edit price, condition, mileage, color and status only. It cannot edit the car's basic specifications."
      );
      return;
    }

    // Do not silently ignore a selected image during editing.
    if (imageFile) {
      showCarFormError(
        "Image upload while editing is not available yet. Please add a new listing to upload an image."
      );
      return;
    }
  }

  submit.disabled = true;
  message.textContent = "";
  message.className = "form-message";

  try {
    if (editingId) {
      await updateListing(editingId, listingData);
    } else {
      const numericCarId = Number(matchedCarId);

      const hasDatabaseCar =
        CATALOG.fromDatabase &&
        matchedCarId !== null &&
        matchedCarId !== undefined &&
        Number.isInteger(numericCarId) &&
        numericCarId > 0;

      const body = {
        showroom_id: Number(myShowroom.id),
        ...listingData
      };

      if (hasDatabaseCar) {
        body.car_id = numericCarId;
      } else {
        body.car = {
          brand,
          model,
          year,
          body_type: field("c-body").value,
          fuel_type: field("c-fuel").value,
          transmission: field("c-transmission").value,
          seats,
          description: field("c-description").value.trim() || null
        };
      }

      // Multipart request for car data and optional image.
      const formData = new FormData();

      Object.entries(body).forEach(([key, value]) => {
        if (key === "car") {
          formData.append("car", JSON.stringify(value));
        } else {
          formData.append(key, String(value ?? ""));
        }
      });

      if (imageFile) {
        formData.append("image", imageFile);
      }

      const result = await apiRequest(
        ENDPOINTS.showroomCars,
        {
          method: "POST",
          body: formData
        }
      );

      if (result && result.listing) {
        serverListings.unshift(normalizeListing(result.listing));
        saveListings(serverListings);
      } else {
        await loadOwnerData();
      }
    }

    modal.close();

    renderInventory();
    renderOverview();

    showToast(
      editingId
        ? "Car listing updated"
        : "Car added to your inventory"
    );

  } catch (error) {
    showApiError(message, error);
  } finally {
    submit.disabled = false;
  }
}


// =========================================================
// SAVED CARS
// =========================================================

function renderSaved() {
  const grid = document.getElementById("saved-grid");
  grid.innerHTML = "";

  const cars = getSaved().map(findCar).filter(Boolean);

  cars.forEach(car => {
    grid.appendChild(buildCarCard(car));
  });

  document.getElementById("saved-empty").hidden = cars.length > 0;
}

document.addEventListener("click", event => {
  if (
    event.target.closest(".save-btn") &&
    location.hash === "#saved"
  ) {
    setTimeout(renderSaved, 0);
  }
});


// =========================================================
// QUIZ HISTORY
// =========================================================

function renderHistory() {
  const body = document.getElementById("history-body");
  body.innerHTML = "";

  const history = getJSON("quizHistory", []);

  document.getElementById("history-empty").hidden = history.length > 0;

  history.forEach(entry => {
    const row = make("tr");

    row.appendChild(make("td", "", formatDate(entry.date)));

    row.appendChild(
      make(
        "td",
        "",
        entry.profile.budget_max < BUDGET_ANY
          ? formatPrice(entry.profile.budget_max)
          : "Any"
      )
    );

    const usage = Array.isArray(entry.profile.usage)
      ? entry.profile.usage
      : [entry.profile.usage];

    row.appendChild(
      make(
        "td",
        "",
        usage.map(value => label("usage", value)).join(", ")
      )
    );

    const best = make("td");

    if (entry.top[0]) {
      best.appendChild(make("strong", "", entry.top[0].name));
      best.appendChild(
        document.createTextNode(" · " + entry.top[0].score + "%")
      );
    } else {
      best.textContent = "-";
    }

    row.appendChild(best);

    const actionCell = make("td");
    const open = make("button", "btn btn-light btn-sm", "View results");

    open.type = "button";

    open.addEventListener("click", () => {
      setJSON("quizAnswers", entry.profile);

      if (entry.raw) {
        setJSON("quizRaw", entry.raw);
      }

      localStorage.removeItem("quizSubmission");
      window.location.href = "results.html";
    });

    actionCell.appendChild(open);
    row.appendChild(actionCell);

    body.appendChild(row);
  });
}


// =========================================================
// PROFILE
// =========================================================

function renderProfile() {
  const current = getUser();

  field("p-name").value = current.name;
  field("p-email").value = current.email;
  field("p-role").value = current.role;
}

function setupProfile() {
  document.getElementById("profile-form").addEventListener("submit", async event => {
    event.preventDefault();

    const message = document.getElementById("profile-message");
    const name = field("p-name").value.trim();

    if (name.length < 2) {
      message.textContent = "Enter your name.";
      message.className = "form-message error";
      return;
    }

    const current = Object.assign(getUser(), { name });

    try {
      await syncWithServer(ENDPOINTS.me, "PUT", {
        name: current.name
      });

      setJSON("user", current);

      message.textContent = "Saved.";
      message.className = "form-message success";

      renderUserBox();
      renderHeader();

    } catch (error) {
      showApiError(message, error);
    }
  });

  document.getElementById("logout-btn").addEventListener("click", logout);

  document.getElementById("clear-btn").addEventListener("click", () => {
    if (
      confirm(
        "Remove your saved cars, quiz history and your local data from this browser? This cannot be undone."
      )
    ) {
      ["savedCars", "quizHistory", "quizAnswers", "quizRaw"].forEach(key => {
        localStorage.removeItem(key);
      });

      renderProfile();
      showToast("Your local data was cleared");
    }
  });
}


// =========================================================
// GO
// =========================================================

if (!user) {
  document.getElementById("locked").hidden = false;
} else {
  document.getElementById("dash").hidden = false;

  loadCatalog()
    .then(startDashboard)
    .catch(error => {
      console.error("Dashboard startup failed:", error);
      showToast("Could not load the dashboard.");
    });
}
