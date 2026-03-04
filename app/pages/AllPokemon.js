"use client";

import { useEffect, useState } from "react";
import CardPokemon from "../components/card-pokemon";
import Navbar from "../components/Navbar";
import Link from "next/link";
import { useRouter } from "next/navigation";

const POKEMON_CACHE_KEY = "pokemon:list:v1";
const POKEMON_CACHE_TTL_MS = 1000 * 60 * 15;
let inMemoryPokemonCache = null;

const isValidCacheShape = (cache) => {
  return (
    cache &&
    Date.now() - cache.savedAt < POKEMON_CACHE_TTL_MS &&
    Array.isArray(cache.data) &&
    cache.data.length > 0
  );
};

const getCachedPokemons = () => {
  if (isValidCacheShape(inMemoryPokemonCache)) {
    return inMemoryPokemonCache.data;
  }

  if (typeof window === "undefined") {
    return [];
  }

  try {
    const cachedValue = localStorage.getItem(POKEMON_CACHE_KEY);

    if (!cachedValue) {
      return [];
    }

    const parsedCache = JSON.parse(cachedValue);

    if (!isValidCacheShape(parsedCache)) {
      return [];
    }

    inMemoryPokemonCache = parsedCache;
    return parsedCache.data;
  } catch {
    return [];
  }
};

const savePokemonCache = (pokemons) => {
  const payload = {
    savedAt: Date.now(),
    data: pokemons,
  };

  inMemoryPokemonCache = payload;

  try {
    localStorage.setItem(POKEMON_CACHE_KEY, JSON.stringify(payload));
  } catch {}
};

const normalizeText = (value) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const levenshteinDistance = (a, b) => {
  const matrix = Array.from({ length: b.length + 1 }, () =>
    new Array(a.length + 1).fill(0)
  );

  for (let i = 0; i <= a.length; i += 1) {
    matrix[0][i] = i;
  }

  for (let j = 0; j <= b.length; j += 1) {
    matrix[j][0] = j;
  }

  for (let j = 1; j <= b.length; j += 1) {
    for (let i = 1; i <= a.length; i += 1) {
      const substitutionCost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,
        matrix[j - 1][i] + 1,
        matrix[j - 1][i - 1] + substitutionCost
      );
    }
  }

  return matrix[b.length][a.length];
};

const findPokemonFromVoice = (transcript, pokemons) => {
  const normalizedTranscript = normalizeText(transcript);

  if (!normalizedTranscript) {
    return null;
  }

  const directExactMatch = pokemons.find(
    (pokemon) => normalizeText(pokemon.name) === normalizedTranscript
  );

  if (directExactMatch) {
    return directExactMatch;
  }

  const containedMatch = pokemons.find((pokemon) =>
    normalizedTranscript.includes(normalizeText(pokemon.name))
  );

  if (containedMatch) {
    return containedMatch;
  }

  let bestMatch = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const pokemon of pokemons) {
    const normalizedName = normalizeText(pokemon.name);
    const distance = levenshteinDistance(normalizedTranscript, normalizedName);

    if (distance < bestDistance) {
      bestDistance = distance;
      bestMatch = pokemon;
    }
  }

  const maxAcceptedDistance = Math.max(2, Math.floor(normalizedTranscript.length * 0.25));
  return bestDistance <= maxAcceptedDistance ? bestMatch : null;
};

const AllPokemonPage = () => {
  const router = useRouter();
  const [pokemons, setPokemons] = useState(() => getCachedPokemons());
  const [isLoading, setIsLoading] = useState(() => getCachedPokemons().length === 0);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");
  const [voiceMessage, setVoiceMessage] = useState("");

  const filteredPokemons = pokemons.filter((pokemon) =>
    pokemon.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  useEffect(() => {
    if (pokemons.length > 0) {
      return;
    }

    const fetchPokemonList = async () => {
      try {
        const listResponse = await fetch("/api/pokemon?limit=75&offset=0");

        if (!listResponse.ok) {
          throw new Error("Impossible de récupérer la liste Pokémon");
        }

        const listData = await listResponse.json();
        const detailPromises = listData.results.map(async (pokemon) => {
          const detailResponse = await fetch(`/api/pokemon/${pokemon.name}`);

          if (!detailResponse.ok) {
            return null;
          }

          return detailResponse.json();
        });

        const detailedPokemons = await Promise.all(detailPromises);
        const cleanedPokemons = detailedPokemons.filter(Boolean);
        setPokemons(cleanedPokemons);
        savePokemonCache(cleanedPokemons);
      } catch {
        setError("Erreur lors de la récupération des Pokémon");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPokemonList();
  }, [pokemons.length]);

  const handleVoiceResult = (transcript) => {
    setVoiceMessage(`Commande reconnue: ${transcript}`);

    const matchedPokemon = findPokemonFromVoice(transcript, pokemons);

    if (!matchedPokemon) {
      setVoiceMessage(`Commande reconnue: ${transcript} (aucun Pokémon trouvé)`);
      return;
    }

    setSearchTerm(matchedPokemon.name);
    router.push(`/pokemon/${matchedPokemon.name}`);
  };

  return (
    <div>
      <Navbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onVoiceResult={handleVoiceResult}
      />

      <main className="mx-auto max-w-6xl p-6 text-center">
        <h1 className="mb-6 text-3xl font-bold">Welcome to the Pokemon App!</h1>
        {voiceMessage && <p className="mb-3 text-sm text-slate-600">{voiceMessage}</p>}

        {isLoading && <p>Chargement des Pokémon...</p>}
        {error && <p className="text-red-500">{error}</p>}
        {!isLoading && !error && filteredPokemons.length === 0 && (
          <p>Aucun Pokémon trouvé.</p>
        )}

        <div className="flex flex-wrap justify-center">
          {filteredPokemons.map((pokemon) => (
            <div key={pokemon.id} className="m-4 w-full max-w-xs">
              <Link href={"/pokemon/" + pokemon.name} className="block text-inherit no-underline">
                <CardPokemon pokemon={pokemon} />
              </Link>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default AllPokemonPage;