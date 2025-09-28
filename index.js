function createState(initialValue) {
  let value = initialValue;
  let listeners = [];

  return {
    get: () => value,
    set: (newValue) => {
      value = newValue;
      listeners.forEach((l) => l(newValue));
    },
    subscribe: (listener) => {
      listeners.push(listener);
    },
  };

  // return {
  //     get(){
  //         return value;
  //     },
  //     set(newValue){
  //         value = newValue;
  //         listener.forEach(callback => callback(value));
  //     },
  //     subscribe(callback){
  //         listener.push(callback);
  //     }
  // }
}
function dataModal(data) {
  this.id = data.id;
  this.name = data.name;
  this.image = data.image;
  this.symbol = data.symbol;
  this.current_price = data.current_price;
  this.total_volume = data.total_volume;
  this.market_cap = data.market_cap;
  this.market_cap_change_percentage_24h = data.market_cap_change_percentage_24h;
}

const search = document.querySelector("#search");
const buttons = document.querySelectorAll(".btn");

const originalArray = [];
const responseArray = createState([]);
const fetchData = () => {
  fetch(
    "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false"
  )
    .then((response) => response.json())
    .then((data) => {
      const newData = [];
      if (data && data != null && data.length > 0) {
        data.forEach((item) => {
          newData.push(new dataModal(item));
          originalArray.push(new dataModal(item));
        });
      }
      responseArray.set(newData);
    })
    .catch((error) => console.log(error));
};
fetchData();

function renderTableData(data) {
  const table = document.querySelector("table");
  table.innerHTML = "";
  data.forEach((item) => {
    const row = document.createElement("tr");
    row.id = item.id;
    row.innerHTML = `
            <td>
                <div>
                    <img src="${item.image}" alt="coins-image">
                    <span>${item.name}</span>
                </div>
            </td>
            <td>${item.symbol}</td>
            <td>${item.current_price}</td>
            <td>${item.total_volume}</td>
            <td>Mkr Cap: ${item.market_cap}</td>
            <td class="${
              item.market_cap_change_percentage_24h > 0 ? "green" : "red"
            }">${item.market_cap_change_percentage_24h}%</td>
        `;
    table.appendChild(row);
  });
}

responseArray.subscribe((newValue) => {
  renderTableData(newValue);
});

function removeSorted() {
  buttons.forEach((button) => {
    responseArray.set(originalArray);
    button.setAttribute("data-sorted", "false");
    button.classList.remove("active");
  });
}

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const sorted = button.getAttribute("data-sorted");
    const name = button.getAttribute("data-name");
    if (sorted == "false") {
        removeSorted();
      responseArray.set(responseArray.get().slice().sort((a, b) => b[name] - a[name]));
      button.setAttribute("data-sorted", "true");
      button.classList.add("active");
    } else {
      removeSorted();
    }
  });
});

function debounce(func, delay) {
  let debounceTimer;
  return function () {
    const context = this;
    const args = arguments;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => func.apply(context, args), delay);
  };
}

function handleSearchInput(query) {
  const filteredData = originalArray.filter(
    (item) =>
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.symbol.toLowerCase().includes(query.toLowerCase())
  );
  responseArray.set(filteredData);
}
const debounceSearch = debounce(handleSearchInput, 221);

search.addEventListener("input", (e) => {
  debounceSearch(e.target.value);
});
