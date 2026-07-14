/* ==============================
   user-region.js
   로그인 사용자 관심지역 기본값
============================== */

(function () {
  const DEFAULT_REGION = "41117";
  const DEFAULT_COMPARE_REGION = "41465";

  const REGIONS = [
    ["서울 종로구", "11110"], ["서울 중구", "11140"], ["서울 용산구", "11170"],
    ["서울 성동구", "11200"], ["서울 광진구", "11215"], ["서울 동대문구", "11230"],
    ["서울 중랑구", "11260"], ["서울 성북구", "11290"], ["서울 강북구", "11305"],
    ["서울 도봉구", "11320"], ["서울 노원구", "11350"], ["서울 은평구", "11380"],
    ["서울 서대문구", "11410"], ["서울 마포구", "11440"], ["서울 양천구", "11470"],
    ["서울 강서구", "11500"], ["서울 구로구", "11530"], ["서울 금천구", "11545"],
    ["서울 영등포구", "11560"], ["서울 동작구", "11590"], ["서울 관악구", "11620"],
    ["서울 서초구", "11650"], ["서울 강남구", "11680"], ["서울 송파구", "11710"],
    ["서울 강동구", "11740"],
    ["경기 수원 장안구", "41111"], ["경기 수원 권선구", "41113"], ["경기 수원 팔달구", "41115"],
    ["경기 수원 영통구", "41117"], ["경기 성남 수정구", "41131"], ["경기 성남 중원구", "41133"],
    ["경기 성남 분당구", "41135"], ["경기 의정부시", "41150"], ["경기 안양 만안구", "41171"],
    ["경기 안양 동안구", "41173"], ["경기 부천시", "41190"], ["경기 광명시", "41210"],
    ["경기 평택시", "41220"], ["경기 동두천시", "41250"], ["경기 안산 상록구", "41271"],
    ["경기 안산 단원구", "41273"], ["경기 고양 덕양구", "41281"], ["경기 고양 일산동구", "41285"],
    ["경기 고양 일산서구", "41287"], ["경기 과천시", "41290"], ["경기 구리시", "41310"],
    ["경기 남양주시", "41360"], ["경기 오산시", "41370"], ["경기 시흥시", "41390"],
    ["경기 군포시", "41410"], ["경기 의왕시", "41430"], ["경기 하남시", "41450"],
    ["경기 용인 처인구", "41461"], ["경기 용인 기흥구", "41463"], ["경기 용인 수지구", "41465"],
    ["경기 파주시", "41480"], ["경기 이천시", "41500"], ["경기 안성시", "41550"],
    ["경기 김포시", "41570"], ["경기 화성시", "41590"], ["경기 광주시", "41610"],
    ["경기 양주시", "41630"], ["경기 포천시", "41650"], ["경기 여주시", "41670"],
    ["경기 연천군", "41800"], ["경기 가평군", "41820"], ["경기 양평군", "41830"]
  ].map(([name, code]) => ({ name, code }));

  const REGION_ALIASES = new Map();
  REGIONS.forEach(region => {
    REGION_ALIASES.set(region.code, region.code);
    REGION_ALIASES.set(region.name, region.code);
    REGION_ALIASES.set(region.name.replace(/^서울\s|^경기\s/, ""), region.code);
  });

  window.JipchatgoUserRegion = {
    getRegionCode,
    getCompareRegionCode,
    getRegionName,
    normalizeRegionCode,
    regions: REGIONS
  };

  function getRegionCode(fallback = DEFAULT_REGION) {
    return findStoredRegionCode() || normalizeRegionCode(fallback) || DEFAULT_REGION;
  }

  function getCompareRegionCode(primaryCode, fallback = DEFAULT_COMPARE_REGION) {
    const primary = normalizeRegionCode(primaryCode) || getRegionCode();
    const preferredCompare = findStoredRegionCode([
      "compareRegionCode",
      "compareRegion",
      "secondaryRegionCode",
      "secondaryRegion"
    ]);
    const compare = preferredCompare || normalizeRegionCode(fallback) || DEFAULT_COMPARE_REGION;

    if (compare !== primary) return compare;
    return primary === DEFAULT_COMPARE_REGION ? DEFAULT_REGION : DEFAULT_COMPARE_REGION;
  }

  function getRegionName(code) {
    const normalized = normalizeRegionCode(code);
    return REGIONS.find(region => region.code === normalized)?.name || `${code} 지역`;
  }

  function findStoredRegionCode(customKeys) {
    const loginUser = readJson("jipchatgoLoginUser");
    const users = readJson("jipchatgoUsers") || [];
    const fullUser = loginUser?.userId
      ? users.find(user => user.userId === loginUser.userId)
      : null;

    const globalProfile = readJson("jipchatgoUserProfile");
    const favoriteRegions = readJson("jipchatgoFavoriteRegions");
    const regionSetting = localStorage.getItem("jipchatgoPreferredRegion");

    return findRegionCodeIn([
      loginUser,
      fullUser,
      globalProfile,
      favoriteRegions,
      regionSetting
    ], customKeys);
  }

  function findRegionCodeIn(sources, customKeys) {
    const keys = customKeys || [
      "preferredRegionCode",
      "preferredRegion",
      "interestRegionCode",
      "interestRegion",
      "favoriteRegionCode",
      "favoriteRegion",
      "regionCode",
      "region",
      "lawdCd",
      "lawd_cd",
      "areaCode",
      "area"
    ];

    for (const source of sources) {
      const direct = normalizeRegionCode(source);
      if (direct) return direct;

      if (Array.isArray(source)) {
        for (const item of source) {
          const found = findRegionCodeIn([item], keys);
          if (found) return found;
        }
      }

      if (source && typeof source === "object") {
        for (const key of keys) {
          const found = normalizeRegionCode(source[key]);
          if (found) return found;
        }
      }
    }

    return "";
  }

  function normalizeRegionCode(value) {
    if (value === undefined || value === null) return "";
    if (typeof value === "object") return "";

    const text = String(value).trim();
    if (!text) return "";
    if (/^\d{5}$/.test(text)) return text;
    if (REGION_ALIASES.has(text)) return REGION_ALIASES.get(text);

    const loose = REGIONS.find(region => {
      const shortName = region.name.replace(/^서울\s|^경기\s/, "");
      return region.name.includes(text) || shortName.includes(text) || text.includes(shortName);
    });

    return loose?.code || "";
  }

  function readJson(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "null");
    } catch {
      return null;
    }
  }
})();
