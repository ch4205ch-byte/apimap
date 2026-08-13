const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";

exports.handler = async (event) => {
  const query = (event.queryStringParameters?.q || "").trim();
  if (query.length < 2 || query.length > 200) {
    return json(400, { error: "검색어는 2자 이상 입력해 주세요." });
  }

  try {
    const params = new URLSearchParams({
      q: query,
      format: "jsonv2",
      addressdetails: "1",
      limit: "5",
      "accept-language": "ko,en"
    });
    const response = await fetch(`${NOMINATIM_URL}?${params}`, {
      headers: {
        "User-Agent": "TwoPointsDistanceWebApp/1.0 (Netlify deployment)",
        "Accept-Language": "ko,en"
      }
    });
    if (!response.ok) throw new Error(`Nominatim responded with ${response.status}`);
    const data = await response.json();
    return json(200, data.map(({ place_id, lat, lon, display_name, name, type }) => ({ place_id, lat, lon, display_name, name, type })));
  } catch (error) {
    console.error("Nominatim search failed", error);
    return json(502, { error: "장소 검색 서비스에 연결할 수 없습니다." });
  }
};

function json(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=300" },
    body: JSON.stringify(body)
  };
}
