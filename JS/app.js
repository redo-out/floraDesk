const PLANTS_KEY = 'plants.json'
const METEO_KEY = 'https://open-meteo.com/en/docs'
async function fetchData(url){
    const response = await fetch(url);
    if (!response.ok) return swal.fire("something went wrong!");
    let result = await response.json();
    console.log(result);
}
fetchData(METEO_KEY);

