const API_URL = '/api';
let currentUserId = null;
let latestAirRequest = 0;

const $ = (selector) => document.querySelector(selector);

function setMessage(element, text, isError = false) {
  element.textContent = text;
  element.style.color = isError ? '#dc2626' : '#19a866';
}

function setGauge(aqi) {
  const rotation = Math.min(80, Math.max(-80, (aqi / 200) * 160 - 80));
  $('#bigNeedle').style.transform = `rotate(${rotation}deg)`;
}

function getAqiClass(aqi) {
  if (aqi <= 50) return 'status-good';
  if (aqi <= 100) return 'status-moderate';
  if (aqi <= 150) return 'status-sensitive';
  if (aqi <= 200) return 'status-unhealthy';
  return 'status-very-unhealthy';
}

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Error de conexión con la API.');
  return data;
}

async function loadAirQuality(city = 'Maipú') {
  const selectedCity = city && city.trim().length >= 2 ? city.trim() : 'Maipú';
  const requestId = ++latestAirRequest;

  try {
    $('#cityInput').value = selectedCity;
    $('#resultCity').textContent = 'Consultando...';

    const data = await fetchJson(`${API_URL}/air/${encodeURIComponent(selectedCity)}`);

    if (requestId !== latestAirRequest) return;

    $('#aqiValue').textContent = data.aqi;
    $('#aqiStatus').textContent = data.status;
    $('#aqiStatus').className = `status-pill ${getAqiClass(data.aqi)}`;
    $('#resultCity').textContent = data.city;
    $('#pollutant').textContent = data.mainPollutant;
    $('#temperature').textContent = `${data.temperature}°C`;
    $('#humidity').textContent = `${data.humidity}%`;

    $('#phoneAqi').textContent = data.aqi;
    $('#phoneStatus').textContent = data.status.toUpperCase();
    $('#phoneCity').textContent = `${data.city}, Chile`;

    setGauge(data.aqi);
    await loadRecommendations(data.aqi);
  } catch (error) {
    $('#recommendations').innerHTML = `
      <div class="recommendation-item">
        <h4>API no conectada</h4>
        <p>Levanta el backend con <strong>npm.cmd run dev</strong> en la carpeta backend.</p>
      </div>
    `;
  }
}

async function loadRecommendations(aqi) {
  const recommendations = await fetchJson(`${API_URL}/recommendations/${aqi}`);
  $('#recommendations').innerHTML = recommendations.map(item => `
    <div class="recommendation-item">
      <h4>${item.title}</h4>
      <p>${item.message}</p>
    </div>
  `).join('');
}

async function loadPlants() {
  try {
    const plants = await fetchJson(`${API_URL}/plants`);
    $('#plantsList').innerHTML = plants.map(plant => `
      <article class="glass-card">
        <span>🌿</span>
        <h3>${plant.name}</h3>
        <p>${plant.benefit}</p>
        <p><strong>Cuidado:</strong> ${plant.care_level}</p>
        <p><strong>Riego:</strong> ${plant.water_frequency}</p>
      </article>
    `).join('');
  } catch {
    $('#plantsList').innerHTML = '<p>No se pudo conectar con la API de plantas.</p>';
  }
}

async function loadRecycling() {
  try {
    const guides = await fetchJson(`${API_URL}/recycling`);
    $('#recyclingList').innerHTML = guides.map(guide => `
      <article class="glass-card">
        <span>♻️</span>
        <h3>${guide.material}</h3>
        <p>${guide.description}</p>
        <p>${guide.steps.slice(0, 2).join(' · ')}</p>
      </article>
    `).join('');
  } catch {
    $('#recyclingList').innerHTML = '<p>No se pudo conectar con la API de reciclaje.</p>';
  }
}

async function refreshProgress() {
  if (!currentUserId) return;
  const progress = await fetchJson(`${API_URL}/users/${currentUserId}/progress`);
  $('#totalActions').textContent = progress.stats.total_actions;
  $('#totalPoints').textContent = progress.stats.total_points;
  $('#totalCo2').textContent = Number(progress.stats.total_co2_saved).toFixed(1);
  $('#actionsList').innerHTML = progress.actions.map(action => `
    <li><strong>${action.action}</strong><br><small>${action.category} · ${action.points} puntos</small></li>
  `).join('');
}

function consultCity() {
  const city = $('#cityInput').value.trim();

  if (city.length < 2) {
    alert('Ingresa una ciudad válida.');
    return;
  }

  localStorage.setItem('airsenseCity', city);
  loadAirQuality(city);
}


$('#cityButton').addEventListener('click', (event) => {
  event.preventDefault();
  console.log('Botón consultar presionado');
  consultCity();
});

$('#cityInput').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    consultCity();
  }
});

$('#userForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    const user = await fetchJson(`${API_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: $('#userName').value,
        email: $('#userEmail').value || undefined,
        city: $('#userCity').value
      })
    });
    currentUserId = user.id;
    setMessage($('#userMessage'), `Usuario creado: ${user.name}`);
    await refreshProgress();
  } catch (error) {
    setMessage($('#userMessage'), error.message, true);
  }
});

$('#actionForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!currentUserId) {
    setMessage($('#actionMessage'), 'Primero crea un usuario.', true);
    return;
  }
  try {
    await fetchJson(`${API_URL}/actions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUserId,
        action: $('#actionText').value,
        category: $('#actionCategory').value,
        points: Number($('#actionPoints').value),
        co2Saved: 0.4
      })
    });
    $('#actionText').value = '';
    setMessage($('#actionMessage'), 'Acción registrada correctamente.');
    await refreshProgress();
  } catch (error) {
    setMessage($('#actionMessage'), error.message, true);
  }
});

const savedCity = localStorage.getItem('airsenseCity') || $('#cityInput').value.trim() || 'Maipú';
$('#cityInput').value = savedCity;
loadAirQuality(savedCity);
loadPlants();
loadRecycling();
