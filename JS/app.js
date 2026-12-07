const categorySelect = document.getElementById("categorySelect");
const sortSelect = document.getElementById("sortSelect");
const windPlaceholder = document.getElementById("windPlaceholder");
const tempPlaceholder = document.getElementById("tempPlaceholder");
const precipitation = document.getElementById("precipitation");
const meteoInput = document.getElementById("meteo-input");
const cityName = document.getElementById("cityName");
const totalCash = document.getElementById("totalCash");
const categoryNumber = document.getElementById("category-number");
const plantsNumber = document.getElementById("plants-number");
const PLANTS_KEY = "/data/plants.json";
let plants = JSON.parse(localStorage.getItem("plants")) || [];
const plantsPlaceholder = document.getElementById("plantsplaceholder");
const addPlantbtn = document.getElementById("addPlantbtn");
const dialog = document.getElementById("addPlantDialog");
const closeDialog = document.getElementById("close-dialog");
let plantName = document.querySelector("#plant-name");
let plantPrice = document.querySelector("#plant-price");
let plantQuantity = document.querySelector("#plant-quantity");
let displayModifiedCard = document.getElementById("displayModifiedCard");
const resetBtn = document.getElementById("reset-btn");
const searchSection = document.getElementById("searchSection");
const searchByQuantity = document.querySelector(".searchByQuantity");
const searchByPrice = document.querySelector(".searchByPrice");
const searchByName = document.querySelector(".searchByName");
const addPlant = document.getElementById("add-plant");
const form = document.querySelector("#addplant-form");
let currentEditId = null;
const textRegex = /^[a-zA-ZÀ-ÿ\s'-]+$/;
const priceRegex = /^\d+(\.\d{1,2})?$/;
const quantityRegex = /^[0-9]+$/;
const linkRegex = /^https?:\/\/.+$/;

async function fetchPlants(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) return swal.fire("something went wrong!");
    let data = await response.json();
    plants = data.plants;
    localStorage.setItem("plants", JSON.stringify(plants));
  } catch (error) {
    return console.error(error);
  }
}

async function fetchMeteo(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) return swal.fire("something went wrong!");
    let data = await response.json();
    return data.results;
  } catch (error) {
    return console.error(error);
  }
}

async function fetchMeteoEn(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) return swal.fire("something went wrong!");
    let data = await response.json();
    return data.current;
  } catch (error) {
    return console.error(error);
  }
}

async function meteoDecoder() {
  let test = `https://geocoding-api.open-meteo.com/v1/search?name=${meteoInput.value}`;
  const info = await fetchMeteo(test);
  meteoEncoder(info[0].latitude, info[0].longitude);
}
const tap = document.getElementById("tap");
tap.addEventListener("click", () => {
  meteoDecoder();
});
async function meteoEncoder(lat, long) {
  let meteoApi = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,wind_speed_10m,weather_code&timezone=auto`;
  const info = await fetchMeteoEn(meteoApi);
  windPlaceholder.textContent = `wind speed: ${info.wind_speed_10m} KM/H`;
  tempPlaceholder.textContent = `temp: ${info.temperature_2m}  °C`;
  precipitation.textContent = `precipitation: ${info.precipitation} mm`;
  cityName.textContent = meteoInput.value;
  cityName.className =
    "border border-black items-center rounded-xl bg-purple-300/30 p-1";
  meteoInput.value = "";
}

categoryOptions();
async function plantsDesplaying() {
  appendHtml(plants);
  dashbordHandler();
}
plantsDesplaying();

addPlantbtn.addEventListener("click", () => {
  dialog.showModal();
});

closeDialog.addEventListener("click", () => {
  form.reset();
  dialog.close();
});

plantsPlaceholder.addEventListener("click", (event) => {
  if (event.target.classList.contains("delete-btn")) {
    let id = event.target.dataset.id;
    deleteCard(id);
  }
  if (event.target.classList.contains("modify-btn")) {
    displayModifiedCard.classList.remove("hidden");
    addPlant.classList.add("hidden");
    dialog.showModal();
    let id = event.target.dataset.id;
    modifyCard(id);
  }
});

function modifyCard(id) {
  plants.forEach((plant) => {
    if (plant.id == id) {
      plantName.value = plant.name;
      plantPrice.value = plant.price;
      plantQuantity.value = plant.quantity;
      currentEditId = id;
    }
  });
}
displayModifiedCard.addEventListener("click", (e) => {
  e.preventDefault();
  plants.forEach((plant) => {
    if (plant.id == currentEditId) {
      plant.quantity = plantQuantity.value;
      plant.name = plantName.value;
      plant.price = plantPrice.value;
      if (
        !plant.price ||
        !priceRegex.test(plant.price) ||
        Number(plant.price) <= 0
      ) {
        return Swal.fire({
          title: "Invalid plant price",
          text: "Please enter a valid price.",
          icon: "error",
          target: dialog,
        });
      }

      if (!plant.quantity || !quantityRegex.test(plant.quantity)) {
        return Swal.fire({
          title: "Invalid plant quantity",
          text: "Please enter a valid quantity.",
          icon: "error",
          target: dialog,
        });
      }
      if (!plant.name || !textRegex.test(plant.name)) {
        return Swal.fire({
          title: "Invalid plant name",
          text: "Please enter a valid name.",
          icon: "error",
          target: dialog,
        });
      } else {
        localStorage.setItem("plants", JSON.stringify(plants));
        appendHtml(plants);
        dashbordHandler();
        dialog.close();
        swal.fire("plant modified succesfully");
        displayModifiedCard.classList.add("hidden");
        addPlant.classList.remove("hidden");
        form.reset();
      }
    }
  });
});

async function deleteCard(id) {
  let index = plants.findIndex((plant) => plant.id == id);
  if (index !== -1) {
    plants.splice(index, 1);
    localStorage.setItem("plants", JSON.stringify(plants));
    appendHtml(plants);
    dashbordHandler();
  }
}

resetBtn.addEventListener("click", async () => {
  fetchPlants(PLANTS_KEY);
  plantsDesplaying();
  plantsNumber.textContent = `${plants.length} type of plant in stock`;
});

addPlant.addEventListener("click", async (e) => {
  e.preventDefault();
  addPlant.classList.remove("hidden");
  displayModifiedCard.classList.add("hidden");
  const formData = new FormData(form);
  const obj = Object.fromEntries(formData.entries());

  if (!obj.name || !textRegex.test(obj.name)) {
    return Swal.fire({
      title: "Invalid plant name",
      text: "Please enter a valid name.",
      icon: "error",
      target: dialog,
    });
  }
  if (!obj.scientificName || !textRegex.test(obj.scientificName)) {
    return Swal.fire({
      title: "Invalid plant scientificName",
      text: "Please enter a valid scientificName.",
      icon: "error",
      target: dialog,
    });
  }
  if (!obj.category) {
    return Swal.fire({
      title: "you left category input empty",
      text: "Please enter a valid category.",
      icon: "error",
      target: dialog,
    });
  }
  if (!obj.watering) {
    return Swal.fire({
      title: "you left watering input empty",
      text: "Please enter a valid watering.",
      icon: "error",
      target: dialog,
    });
  }
  if (!obj.exposition) {
    return Swal.fire({
      title: "you left exposition input empty",
      text: "Please enter a valid exposition.",
      icon: "error",
      target: dialog,
    });
  }

  if (!obj.image || !linkRegex.test(obj.image)) {
    return Swal.fire({
      title: "Invalid plant image",
      text: "Please enter a valid image.",
      icon: "error",
      target: dialog,
    });
  }
  if (!obj.price || !priceRegex.test(obj.price) || Number(obj.price) <= 0) {
    return Swal.fire({
      title: "Invalid plant price",
      text: "Please enter a valid price.",
      icon: "error",
      target: dialog,
    });
  }
  if (!obj.quantity || !quantityRegex.test(obj.quantity)) {
    return Swal.fire({
      title: "Invalid plant quantity",
      text: "Please enter a valid quantity.",
      icon: "error",
      target: dialog,
    });
  } else {
    obj.id = Date.now();
    plants.unshift(obj);
    localStorage.setItem("plants", JSON.stringify(plants));
    appendHtml(plants);
    dashbordHandler();
    form.reset();
    dialog.close();
    return swal.fire("Plant added succefully");
  }
});

searchSection.addEventListener("input", () => {
  let filteredPlants = [...plants];
  let searchByNameValue = searchByName.value.toLowerCase().trim();
  let searchByPriceValue = searchByPrice.value;
  let searchByQuantityValue = searchByQuantity.value;
  if (searchByNameValue) {
    filteredPlants = filteredPlants.filter(
      (plant) =>
        plant.name.toLowerCase().includes(searchByNameValue) ||
        plant.category.toLowerCase().includes(searchByNameValue) ||
        plant.scientificName.toLowerCase().includes(searchByNameValue),
    );
  }
  if (searchByPriceValue !== "") {
    filteredPlants = filteredPlants.filter(
      (plant) => plant.price <= Number(searchByPriceValue),
    );
  }
  if (searchByQuantityValue !== "") {
    filteredPlants = filteredPlants.filter(
      (plant) => plant.quantity <= Number(searchByQuantityValue),
    );
  }
  if (categorySelect.value !== "All") {
    filteredPlants = filteredPlants.filter(
      (plant) => plant.category === categorySelect.value,
    );
  }
  sortPlants(filteredPlants);

  if (filteredPlants.length === 0)
    return (plantsPlaceholder.innerText = "no plants found");
  else {
    appendHtml(filteredPlants);
  }
});

function sortPlants(plantsArray) {
  if (sortSelect.value == "From A-Z") {
    plantsArray.sort((a, b) => a.name.localeCompare(b.name));
  }
  if (sortSelect.value == "From Z-A") {
    plantsArray.sort((a, b) => b.name.localeCompare(a.name));
  }
  if (sortSelect.value == "Price increasing") {
    plantsArray.sort((a, b) => a.price - b.price);
  }
  if (sortSelect.value == "Price decreasing") {
    plantsArray.sort((a, b) => b.price - a.price);
  }
}

function categoryOptions() {
  let option = document.createElement("option");
  option.textContent = "All";
  option.value = "All";
  categorySelect.append(option);
  // categorySelect.replaceChildren();
  let categoryArray = [];
  plants.forEach((plant) => {
    if (!categoryArray.includes(plant.category)) {
      categoryArray.push(plant.category);
    }
  });
  categoryArray.forEach((category) => {
    let option = document.createElement("option");
    option.textContent = category;
    option.value = category;
    categorySelect.appendChild(option);
  });
}

function dashbordHandler() {
  plantsNumber.textContent = `${plants.length} type of plant`;
  let totalC = plants.reduce((a, b) => a + Number(b.price * b.quantity), 0);
  totalCash.textContent = `${totalC.toLocaleString("en-US")} DH`;
  let totalPlants = plants.reduce((a, b) => a + Number(b.quantity), 0);
  categoryNumber.textContent = `${totalPlants} plant`;
}
dashbordHandler();

function appendHtml(plants) {
  plantsPlaceholder.innerHTML = "";
  plants.forEach((plant) => {
    let article = document.createElement("article");
    article.className =
      "flex flex-col border border-red-200 p-5 bg-white rounded-xl";
    article.innerHTML = ` <img class="w-[100%] h-[200px]"
        src="${plant.image}"
        alt="${plant.name}"
        />
        <div>
        <h2 class="text-xs">Name: ${plant.name}</h2>
        <div class="font-bold">scientific name: ${plant.scientificName}</p>
        </div>
        <h3 class="">${plant.price} MAD</h3>
        <div class="grid grid-flow-col pt-1 gap-2">
        <p>${plant.quantity}</p>
        <p>${plant.category}</p>
        <p>${plant.watering}</p>
        </div>
        <div class="flex flex-col md:justify-between md:flex-row gap-2">
        <button data-id="${plant.id}" class="delete-btn bg-rose-500/10 text-rose-400 border border-rose-500 rounded-lg px-4 py-2">Delete</button>
        <button data-id="${plant.id}" class="modify-btn bg-lime-400/10 text-lime-300 border border-lime-400 rounded-lg px-4 py-2">Modify</button>
        </div>
        </div> `;
    plantsPlaceholder.appendChild(article);
  });
}
