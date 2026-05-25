let cacheCharacters = null;

export async function loadCharacters() {
  if (cacheCharacters) return cacheCharacters;

  const res = await fetch("./data/characters.json");

  if (!res.ok) {
    console.error("Khong doc duoc characters.json");
    return [];
  }

  cacheCharacters = await res.json();

  return cacheCharacters;
}

export async function getBannerCharacters() {
  const chars = await loadCharacters();

  return chars.filter(x => x.banner === true);
}

export async function getCharacterById(id) {
  const chars = await loadCharacters();

  return chars.find(x => x.id === id);
}