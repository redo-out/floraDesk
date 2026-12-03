const PLANTS_KEY = "/data/plants.json";
let plants = JSON.parse(localStorage.getItem("plants")) || [];
// const METEO_COD =
// "https://geocoding-api.open-meteo.com/v1/search?name=Youssoufia";
// const METEO_KEY =
// "https://api.open-meteo.com/v1/forecast?latitude=32.24634&longitude=-8.52941&current=temperature_2m";

const plantsPlaceholder = document.getElementById("plantsplaceholder");

async function fetchPlants(url) {
  const response = await fetch(url);
  if (!response.ok) return swal.fire("something went wrong!");
  let data = await response.json();
  plants = data.plants;
  localStorage.setItem("plants", JSON.stringify(plants));
}

async function fetchMeteo(url) {
  const response = await fetch(url);
  if (!response.ok) return swal.fire("something went wrong!");
  let data = await response.json();
  return data.results;
}

async function fetchMeteoEn(url) {
  const response = await fetch(url);
  if (!response.ok) return swal.fire("something went wrong!");
  let data = await response.json();
  return data.current;
}

// displaying displaying displaying displaying
// displaying displaying displaying displaying

async function plantsDesplaying() {
  appendHtml(plants);
}
plantsDesplaying();

// form.addEventListener('click', ()=>{
//   return {
//     name: Input.value,

//   }
// })

// meteo meteo meteo meteo
// meteo meteo meteo meteo

const windPlaceholder = document.getElementById("windPlaceholder");
const tempPlaceholder = document.getElementById("tempPlaceholder");
const precipitation = document.getElementById("precipitation");
const meteoInput = document.getElementById("meteo-input");
async function meteoDecoder() {
  let test = `https://geocoding-api.open-meteo.com/v1/search?name=${meteoInput.value}`;
  const info = await fetchMeteo(test);
  // log
  console.log(info[0].latitude, info[0].longitude);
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
  precipitation.textContent = `precipitation: ${info.precipitation}`;
  console.log(info);
}

// CRUD CRUD CRUD CRUD
// CRUD CRUD CRUD CRUD

const addPlantbtn = document.getElementById("addPlantbtn");
const dialog = document.getElementById("dialog");
const closeDialog = document.getElementById("close-dialog");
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
    console.log(id);
  }
  if (event.target.classList.contains("modify-btn")) {
    let id = event.target.dataset.id;
    // modifyCard()
    console.log(id);
  }
});

async function deleteCard(id) {
  let index = plants.findIndex((plant) => plant.id == id);
  if (index !== -1) {
    plants.splice(index, 1);
    localStorage.setItem("plants", JSON.stringify(plants));
    appendHtml(plants);
    plantsNumber.textContent = `${plants.length} type of plant in stock`;
  }
}

async function modifyCard(id) {
  console.log(id);
}

const resetBtn = document.getElementById("reset-btn");
resetBtn.addEventListener("click", async () => {
  fetchPlants(PLANTS_KEY);
  plantsDesplaying();
  plantsNumber.textContent = `${plants.length} type of plant in stock`;
});

const addPlant = document.getElementById("add-plant");
const form = document.querySelector("form");
addPlant.addEventListener("click", async (e) => {
  e.preventDefault();
  const formData = new FormData(form);
  const obj = Object.fromEntries(formData.entries());
  obj.id = Date.now();
  // console.log(plants);
  if (
    obj.name &&
    obj.category &&
    obj.exposition &&
    obj.image &&
    obj.watering &&
    obj.scientificName &&
    obj.quantity &&
    obj.price &&
    Number(obj.price) > 0 &&
    Number(obj.quantity) >= 0
  ) {
    plants.push(obj);
    localStorage.setItem("plants", JSON.stringify(plants));
    appendHtml(plants);
    form.reset();
    dialog.close();
    return swal.fire("it's all good man");
  } else {
    dialog.close();
    form.reset();
    return swal.fire("something i's not good man");
  }
});

// dshboard dshboard dshboard dshboard
// dshboard dshboard dshboard dshboard

const totalCash = document.getElementById("totalCash");
const categoryNumber = document.getElementById("category-number");
const plantsNumber = document.getElementById("plants-number");

plantsNumber.textContent = `${plants.length} type of plant in stock`;

// lwskh lwskh lwskh lwskh
// lwskh lwskh lwskh lwskh

function appendHtml(plants) {
  plantsPlaceholder.innerHTML = "";
  plants.forEach((plant) => {
    let list = document.createElement("li");
    list.className =
      "flex flex-col border border-red-200 p-5 rounded-xl bg-green-900";
    list.innerHTML = ` <img class="w-[100%] h-[200px]"
        src="${plant.image}"
        alt="${plant.name}"
        />
        <div class="text-white">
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
    plantsPlaceholder.appendChild(list);
  });
}
