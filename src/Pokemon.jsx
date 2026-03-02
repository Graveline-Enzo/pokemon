import { useState, useEffect } from 'react';
import './app.css';

const STAT_LABELS = {
  HP: 'HP',
  attack: 'ATQ',
  defense: 'DÉF',
  special_attack: 'SP.ATQ',
  special_defense: 'SP.DÉF',
  speed: 'VIT',
};

const STAT_MAX = {
  HP: 255,
  attack: 190,
  defense: 230,
  special_attack: 194,
  special_defense: 230,
  speed: 200,
};

function parseStats(p) {
  if (p.apiStats && typeof p.apiStats === 'object' && !Array.isArray(p.apiStats)) {
    return p.apiStats;
  }
  if (p.stats && typeof p.stats === 'object' && !Array.isArray(p.stats)) {
    return p.stats;
  }
  if (Array.isArray(p.apiStats)) {
    return p.apiStats.reduce((acc, s) => {
      acc[s.name || s.stat?.name] = s.base_stat ?? s.value ?? s.base ?? 0;
      return acc;
    }, {});
  }
  const direct = {};
  if (p.HP !== undefined)              direct.HP = p.HP;
  if (p.attack !== undefined)          direct.attack = p.attack;
  if (p.defense !== undefined)         direct.defense = p.defense;
  if (p.special_attack !== undefined)  direct.special_attack = p.special_attack;
  if (p.special_defense !== undefined) direct.special_defense = p.special_defense;
  if (p.speed !== undefined)           direct.speed = p.speed;
  if (Object.keys(direct).length > 0)  return direct;
  return {};
}

function StatBar({ label, value, max }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  const color = pct < 33 ? '#ef4444' : pct < 66 ? '#f59e0b' : '#22c55e';

  return (
    <div style={{ marginBottom: '5px' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '0.65rem',
        marginBottom: '3px',
        color: '#94a3b8',
      }}>
        <span style={{ fontWeight: 700, letterSpacing: '0.05em' }}>{label}</span>
        <span style={{ fontWeight: 700, color: '#e2e8f0' }}>{value}</span>
      </div>
      <div style={{
        background: 'rgba(255,255,255,0.08)',
        borderRadius: '99px',
        height: '5px',
        overflow: 'hidden',
      }}>
        <div style={{
          width: `${pct}%`,
          height: '100%',
          borderRadius: '99px',
          background: color,
          boxShadow: `0 0 6px ${color}88`,
          transition: 'width 0.8s cubic-bezier(.17,.67,.35,1.2)',
        }} />
      </div>
    </div>
  );
}

function Pokemon() {
  const [pokemon, setPokemon] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchPokemon() {
      try {
        const response = await fetch(`https://pokebuildapi.fr/api/v1/pokemon`);
        const data = await response.json();

        if (data.length > 0) {
          console.log('=== Structure du 1er Pokémon ===');
          console.log(data[0]);
          console.log('apiStats :', data[0].apiStats);
          console.log('stats    :', data[0].stats);
        }

        setPokemon(data);
      } catch (error) {
        console.error('Erreur fetch:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchPokemon();
  }, []);

  const filteredPokemon = pokemon.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="loading">Chargement du Pokédex...</div>;

  return (
    <div className="app-container">
      <h1 className="main-title">Pokédex</h1>

      <div className="search-wrapper">
        <input
          type="text"
          placeholder="Rechercher un Pokémon..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <span className="search-icon">🔍</span>
      </div>

      <div className="pokemon-container">

        {filteredPokemon.map((p) => {
          const stats = parseStats(p);
          return (
            <div key={p.id} className="card">
              <span className="pokemon-number">#{String(p.id).padStart(3, '0')}</span>
              <img
                src={p.sprite}
                alt={p.name}
                className="pokemon-img"
                loading="lazy"
              />
              <h3 className="pokemon-name">{p.name}</h3>
              <div className="types-container">
                {p.apiTypes.map((type, index) => (
                  <span key={index} className="type-badge">
                    {type.name}
                  </span>
                ))}
              </div>

              <div className="divider" />

              <div className="stats-section">
                {Object.entries(STAT_LABELS).map(([key, label]) => (
                  <StatBar
                    key={key}
                    label={label}
                    value={stats[key] ?? 0}
                    max={STAT_MAX[key]}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Pokemon;