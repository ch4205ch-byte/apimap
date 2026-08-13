const state = { start: null, end: null };

const fields = ["start", "end"];
const calculateButton = document.querySelector("#calculate-button");
const message = document.querySelector("#form-message");

fields.forEach((name) => setupSearch(name));

function setupSearch(name) {
  const field = document.querySelector(`[data-field="${name}"]`);
  const input = document.querySelector(`#${name}-input`);
  const results = document.querySelector(`#${name}-results`);
  let timer;
  let controller;

  input.addEventListener("input", () => {
    state[name] = null;
    document.querySelector(`#${name}-selection`).textContent = "";
    updateButton();
    clearTimeout(timer);
    controller?.abort();
    const query = input.value.trim();
    if (query.length < 2) {
      results.replaceChildren();
      return;
    }
    timer = setTimeout(async () => {
      controller = new AbortController();
      field.classList.add("loading");
      try {
        const response = await fetch(`/.netlify/functions/search?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        if (!response.ok) throw new Error("검색 요청에 실패했습니다.");
        renderSuggestions(name, await response.json());
      } catch (error) {
        if (error.name !== "AbortError") {
          results.innerHTML = '<p class="no-result">검색 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.</p>';
        }
      } finally {
        field.classList.remove("loading");
      }
    }, 400);
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") results.replaceChildren();
  });
}

function renderSuggestions(name, places) {
  const results = document.querySelector(`#${name}-results`);
  results.replaceChildren();
  if (!places.length) {
    results.innerHTML = '<p class="no-result">일치하는 장소를 찾지 못했어요.</p>';
    return;
  }
  places.forEach((place) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "suggestion";
    button.setAttribute("role", "option");
    const primary = place.name || place.display_name.split(",")[0];
    const secondary = place.display_name;
    const title = document.createElement("b");
    const detail = document.createElement("span");
    title.textContent = primary;
    detail.textContent = secondary;
    button.append(title, detail);
    button.addEventListener("click", () => selectPlace(name, place));
    results.append(button);
  });
}

function selectPlace(name, place) {
  state[name] = { name: place.name || place.display_name.split(",")[0], displayName: place.display_name, lat: Number(place.lat), lon: Number(place.lon) };
  document.querySelector(`#${name}-input`).value = state[name].name;
  document.querySelector(`#${name}-selection`).textContent = `✓ ${state[name].displayName}`;
  document.querySelector(`#${name}-results`).replaceChildren();
  message.textContent = "";
  updateButton();
}

function updateButton() { calculateButton.disabled = !(state.start && state.end); }

document.querySelector("#swap-button").addEventListener("click", () => {
  [state.start, state.end] = [state.end, state.start];
  fields.forEach((name) => {
    document.querySelector(`#${name}-input`).value = state[name]?.name || "";
    document.querySelector(`#${name}-selection`).textContent = state[name] ? `✓ ${state[name].displayName}` : "";
  });
  updateButton();
});

calculateButton.addEventListener("click", () => {
  if (!state.start || !state.end) {
    message.textContent = "검색 결과에서 출발지와 도착지를 선택해 주세요.";
    return;
  }
  const distance = haversine(state.start.lat, state.start.lon, state.end.lat, state.end.lon);
  document.querySelector("#distance-value").textContent = distance < 1 ? Math.round(distance * 1000).toLocaleString("ko-KR") : distance.toLocaleString("ko-KR", { maximumFractionDigits: distance < 10 ? 2 : 1 });
  document.querySelector("#distance-unit").textContent = distance < 1 ? "m" : "km";
  document.querySelector("#result-start").textContent = state.start.name;
  document.querySelector("#result-end").textContent = state.end.name;
  document.querySelector("#map-link").href = buildMapUrl(state.start, state.end);
  const result = document.querySelector("#result");
  result.hidden = false;
  result.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

function haversine(lat1, lon1, lat2, lon2) {
  const toRad = (degree) => degree * Math.PI / 180;
  const earthRadiusKm = 6371.0088;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function buildMapUrl(start, end) {
  return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${start.lat}%2C${start.lon}%3B${end.lat}%2C${end.lon}`;
}

document.addEventListener("click", (event) => {
  if (!event.target.closest(".place-field")) document.querySelectorAll(".suggestions").forEach((node) => node.replaceChildren());
});
