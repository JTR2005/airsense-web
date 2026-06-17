const cityProfiles = {
  santiago: { base: 67, pollutant: 'PM2.5', temp: 18, humidity: 55 },
  maipu: { base: 61, pollutant: 'PM2.5', temp: 19, humidity: 53 },
  'lo prado': { base: 64, pollutant: 'PM10', temp: 18, humidity: 56 },
  cerrillos: { base: 58, pollutant: 'PM2.5', temp: 19, humidity: 52 },
  valparaiso: { base: 42, pollutant: 'O3', temp: 16, humidity: 70 },
  lima: { base: 73, pollutant: 'PM2.5', temp: 22, humidity: 68 }
};

function normalizeCity(city = '') {
  return city.trim().toLowerCase();
}

function dailyVariation(city) {
  const today = new Date().toISOString().slice(0, 10);
  const seed = [...`${city}-${today}`].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return (seed % 17) - 8;
}

export function getAqiStatus(aqi) {
  if (aqi <= 50) return 'Bueno';
  if (aqi <= 100) return 'Regular';
  if (aqi <= 150) return 'Dañino para grupos sensibles';
  if (aqi <= 200) return 'Dañino';
  if (aqi <= 300) return 'Muy dañino';
  return 'Peligroso';
}

export async function getAirQuality(city = 'Santiago') {
  // Versión MVP: datos simulados pero consistentes por ciudad y día.
  // Más adelante aquí puedes conectar una API real como WAQI, OpenAQ u otra.
  const key = normalizeCity(city);
  const profile = cityProfiles[key] || cityProfiles.santiago;
  const aqi = Math.max(15, Math.min(220, profile.base + dailyVariation(key || 'santiago')));

  return {
    city: city.trim() || 'Santiago',
    aqi,
    status: getAqiStatus(aqi),
    mainPollutant: profile.pollutant,
    temperature: profile.temp + Math.round(dailyVariation(key) / 3),
    humidity: Math.max(35, Math.min(85, profile.humidity + dailyVariation(key))),
    source: 'simulated'
  };
}
