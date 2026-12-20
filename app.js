const API_URL =
  'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false';

const tableBody = document.getElementById('coinsTableBody');
const statusMessage = document.getElementById('statusMessage');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resetBtn = document.getElementById('resetBtn');
const sortMarketCapBtn = document.getElementById('sortMarketCapBtn');
const sortChangeBtn = document.getElementById('sortChangeBtn');

let coinsData = [];
let displayedCoins = [];
let marketCapAsc = false;
let changeAsc = false;

function normalizeCoins(rawArray) {
  return rawArray.map((coin) => ({
    id: coin.id,
    name: coin.name,
    image: coin.image,
    symbol: coin.symbol,
    current_price: coin.current_price,
    total_volume: coin.total_volume,
    market_cap: coin.market_cap ?? 0,
    price_change_percentage_24h: coin.price_change_percentage_24h ?? 0,
  }));
}

// 1) Fetch using Promise .then()
function fetchCoinsWithThen(url = API_URL) {
  return fetch(url)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => normalizeCoins(data))
    .catch((error) => {
      console.error('fetchCoinsWithThen failed:', error);
      throw error;
    });
}

// 2) Fetch using async / await
async function fetchCoinsWithAsyncAwait(url = API_URL) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }
    const data = await response.json();
    return normalizeCoins(data);
  } catch (error) {
    console.error('fetchCoinsWithAsyncAwait failed:', error);
    throw error;
  }
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: value < 1 ? 4 : 2,
  }).format(value);
}

function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(value);
}

function renderTable(coins) {
  tableBody.innerHTML = '';

  if (!coins.length) {
    tableBody.innerHTML =
      '<tr><td colspan="8">No matching coins found.</td></tr>';
    return;
  }

  coins.forEach((coin) => {
    const change = Number(coin.price_change_percentage_24h ?? 0);
    const changeClass = change >= 0 ? 'positive' : 'negative';

    const row = document.createElement('tr');
    row.innerHTML = `
      <td><img src="${coin.image}" alt="${coin.name}" class="coin-img" /></td>
      <td>${coin.name}</td>
      <td>${coin.id}</td>
      <td>${coin.symbol.toUpperCase()}</td>
      <td>${formatCurrency(coin.current_price)}</td>
      <td>${formatNumber(coin.total_volume)}</td>
      <td>${formatNumber(coin.market_cap)}</td>
      <td class="${changeClass}">${change.toFixed(2)}%</td>
    `;
    tableBody.appendChild(row);
  });
}

function handleSearch() {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) {
    displayedCoins = [...coinsData];
    statusMessage.textContent = `Showing ${displayedCoins.length} coins.`;
    renderTable(displayedCoins);
    return;
  }

  displayedCoins = coinsData.filter(
    (coin) =>
      coin.name.toLowerCase().includes(query) ||
      coin.id.toLowerCase().includes(query) ||
      coin.symbol.toLowerCase().includes(query)
  );

  statusMessage.textContent = `Found ${displayedCoins.length} result(s) for "${searchInput.value.trim()}".`;
  renderTable(displayedCoins);
}

function handleSortByMarketCap() {
  marketCapAsc = !marketCapAsc;
  displayedCoins = [...displayedCoins].sort((a, b) =>
    marketCapAsc ? a.market_cap - b.market_cap : b.market_cap - a.market_cap
  );
  statusMessage.textContent = `Sorted by Market Cap (${marketCapAsc ? 'Low to High' : 'High to Low'}).`;
  renderTable(displayedCoins);
}

function handleSortByPercentageChange() {
  changeAsc = !changeAsc;
  displayedCoins = [...displayedCoins].sort((a, b) =>
    changeAsc
      ? a.price_change_percentage_24h - b.price_change_percentage_24h
      : b.price_change_percentage_24h - a.price_change_percentage_24h
  );
  statusMessage.textContent = `Sorted by 24h % Change (${changeAsc ? 'Low to High' : 'High to Low'}).`;
  renderTable(displayedCoins);
}

searchBtn.addEventListener('click', handleSearch);
searchInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') handleSearch();
});

resetBtn.addEventListener('click', () => {
  searchInput.value = '';
  displayedCoins = [...coinsData];
  statusMessage.textContent = `Showing ${displayedCoins.length} coins.`;
  renderTable(displayedCoins);
});

sortMarketCapBtn.addEventListener('click', handleSortByMarketCap);
sortChangeBtn.addEventListener('click', handleSortByPercentageChange);

// Initial load using async/await (with .then() also implemented and verifiable in console)
async function init() {
  try {
    const data = await fetchCoinsWithAsyncAwait();
    coinsData = data;
    displayedCoins = [...data];
    statusMessage.textContent = `Loaded ${coinsData.length} coins via async/await.`;
    renderTable(displayedCoins);

    // Optional verification of the .then() promise chain
    fetchCoinsWithThen()
      .then((thenData) => {
        console.debug('.then() fetch verified:', thenData.length, 'coins');
      })
      .catch(() => {});
  } catch (error) {
    statusMessage.textContent =
      'Failed to load live CoinGecko data (check network or API rate limits).';
  }
}

init();