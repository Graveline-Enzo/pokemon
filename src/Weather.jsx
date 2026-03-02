import { useState, useEffect } from 'react';

function Weather({ city }) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  // Remplace bien par ta clé API OpenWeatherMap
  const API_KEY = 'VOTRE_CLE_API'; 

  useEffect(() => {
    async function fetchWeather() {
      if (!city) return; // Ne rien faire si aucune ville n'est fournie
      
      setLoading(true);
      try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=fr`;
        const response = await fetch(url);
        const data = await response.json();
        setWeather(data);
      } catch (error) {
        console.error('Erreur:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchWeather();
  }, [city]);

  if (loading) return <p className="loading">Chargement...</p>;
  if (!weather || weather.cod !== 200) return <p>Ville non trouvée.</p>;

  return (
    <div className="card">
      <h2>{weather.name}</h2>
      <p className="pokemon-name">{Math.round(weather.main.temp)}°C</p>
      <p className="pokemon-type">{weather.weather[0].description}</p>
      <img 
        src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`} 
        alt="icon météo" 
      />
    </div>
  );
}

export default Weather;