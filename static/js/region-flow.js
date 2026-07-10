const $ = selector => document.querySelector(selector);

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
  ["경기 평택시", "41220"], ["경기 안산 상록구", "41271"], ["경기 안산 단원구", "41273"],
  ["경기 고양 덕양구", "41281"], ["경기 고양 일산동구", "41285"], ["경기 고양 일산서구", "41287"],
  ["경기 과천시", "41290"], ["경기 구리시", "41310"], ["경기 남양주시", "41360"],
  ["경기 오산시", "41370"], ["경기 시흥시", "41390"], ["경기 군포시", "41410"],
  ["경기 의왕시", "41430"], ["경기 하남시", "41450"], ["경기 용인 처인구", "41461"],
  ["경기 용인 기흥구", "41463"], ["경기 용인 수지구", "41465"], ["경기 파주시", "41480"],
  ["경기 이천시", "41500"], ["경기 안성시", "41550"], ["경기 김포시", "41570"],
  ["경기 화성시", "41590"], ["경기 광주시", "41610"], ["경기 양주시", "41630"],
  ["경기 포천시", "41650"], ["경기 여주시", "41670"], ["경기 가평군", "41820"],
  ["경기 양평군", "41830"]
].map(([name, code]) => ({ name, code }));

const POSITIONS = [[18, 22], [82, 24], [17, 78], [83, 76], [50, 10]];
const state = {
  summaries: new Map(),
  rows: []
};

init();

function init() {
  populateOriginSelect();
  normalizeFilters();
  bindEvents();
  update();
  setInterval(tick, 1000);
}

function populateOriginSelect() {
  const originEl = $("#originRegion");
  const params = new URLSearchParams(window.location.search);
  const selected = params.get("region")
    || window.JipchatgoUserRegion?.getRegionCode("41117")
    || "41117";

  REGIONS.forEach(region => originEl.add(new Option(region.name, region.code)));
  originEl.value = REGIONS.some(region => region.code === selected) ? selected : "41117";
}

function normalizeFilters() {
  const typeEl = $("#housingFilter");
  if (typeEl) {
    typeEl.innerHTML = `
      <option value="sale">매매</option>
      <option value="rent">전월세</option>
    `;
  }

  const scopeEl = $("#ageFilter");
  if (scopeEl) {
    scopeEl.innerHTML = `
      <option value="all">서울·경기</option>
      <option value="seoul">서울</option>
      <option value="gyeonggi">경기</option>
      <option value="major">주요 지역</option>
    `;
  }

  const notice = document.querySelector(".data-notice span");
  if (notice) {
    notice.textContent = "국토교통부 실거래가 API를 기준으로 출발 지역과 비교 지역의 가격, 거래량, 변동률을 분석해 관심 이동 후보를 추정합니다.";
  }
}

function bindEvents() {
  $("#analyzeBtn").addEventListener("click", update);
  $("#originRegion").addEventListener("change", update);
  $("#housingFilter").addEventListener("change", update);
  $("#ageFilter").addEventListener("change", update);
  $("#periodFilter").addEventListener("change", renderCurrentRows);
  $("#regionSearch").addEventListener("input", () => renderTable(state.rows));
}

async function update() {
  const originCode = $("#originRegion").value;

  try {
    setNotice("실거래가 API 데이터를 불러와 지역별 이동 후보를 계산하고 있습니다.");
    setLoading();

    const origin = await getSummary(originCode);
    const candidates = getCandidateRegions(originCode);
    const summaries = await Promise.all(candidates.map(region => getSummary(region.code)));
    const rows = buildRows(origin, summaries).slice(0, 5);

    state.rows = rows;
    render(rows, origin);
    setNotice(`${origin.regionName} 기준 실거래가, 거래량, 가격 차이를 반영한 관심 이동 추정 결과입니다.`);
  } catch (error) {
    console.error(error);
    renderError();
  } finally {
    tick();
  }
}

async function getSummary(regionCode) {
  const month = getTargetMonth();
  const cacheKey = `${regionCode}-${month}`;
  if (state.summaries.has(cacheKey)) return state.summaries.get(cacheKey);

  const apiBase = getApiBase();
  const res = await fetch(`${apiBase}/api/market/summary?region=${encodeURIComponent(regionCode)}&month=${encodeURIComponent(month)}`);
  const data = await res.json();

  if (!res.ok || !data.ok) {
    throw new Error(data.message || "지역 데이터를 불러오지 못했습니다.");
  }

  data.regionCode = regionCode;
  data.regionName = getRegionName(regionCode);
  state.summaries.set(cacheKey, data);
  return data;
}

function getCandidateRegions(originCode) {
  const scope = $("#ageFilter").value;
  const majorCodes = new Set(["11110", "11440", "11650", "11680", "11710", "41117", "41135", "41465", "41590"]);
  const origin = REGIONS.find(region => region.code === originCode);
  const originPrefix = origin?.name.startsWith("서울") ? "서울" : "경기";

  return REGIONS
    .filter(region => region.code !== originCode)
    .filter(region => {
      if (scope === "seoul") return region.name.startsWith("서울");
      if (scope === "gyeonggi") return region.name.startsWith("경기");
      if (scope === "major") return majorCodes.has(region.code);
      return true;
    })
    .sort((a, b) => {
      const aSame = a.name.startsWith(originPrefix) ? 1 : 0;
      const bSame = b.name.startsWith(originPrefix) ? 1 : 0;
      const aMajor = majorCodes.has(a.code) ? 1 : 0;
      const bMajor = majorCodes.has(b.code) ? 1 : 0;
      return (bSame + bMajor) - (aSame + aMajor);
    })
    .slice(0, 18);
}

function buildRows(origin, summaries) {
  const type = $("#housingFilter").value;
  const originPrice = getPrimaryPrice(origin, type);
  const originVolume = getPrimaryVolume(origin, type);

  return summaries.map(summary => {
    const price = getPrimaryPrice(summary, type);
    const volume = getPrimaryVolume(summary, type);
    const rate = getPrimaryRate(summary, type);
    const volumeRate = getPrimaryVolumeRate(summary, type);
    const priceGap = originPrice ? price - originPrice : 0;
    const affordability = originPrice && price ? clamp(((originPrice - price) / originPrice) * 100, -40, 40) : 0;
    const activity = clamp((volume / Math.max(originVolume || 1, 1)) * 35, 0, 45);
    const momentum = clamp(rate * 2 + volumeRate * 0.45, -25, 35);
    const score = Math.round(clamp(45 + affordability * 0.8 + activity + momentum, 1, 100));

    return {
      code: summary.regionCode,
      name: summary.regionName,
      moves: Math.max(1, Math.round(score * 17 + volume * 0.35)),
      change: Number((rate + volumeRate * 0.2).toFixed(1)),
      price,
      priceGap,
      reason: getReason(priceGap, rate, volumeRate, type),
      score,
      summary
    };
  }).sort((a, b) => b.score - a.score);
}

function render(rows, origin) {
  if (!rows.length) {
    renderError("비교할 지역 데이터가 없습니다.");
    return;
  }

  const total = rows.reduce((sum, row) => sum + row.moves, 0);
  const top = rows[0];
  const focus = Math.round((top.moves / total) * 100);
  const avgGap = Math.round(rows.reduce((sum, row) => sum + row.priceGap, 0) / rows.length);

  $("#totalMoves").textContent = `${total.toLocaleString()}건`;
  $("#moveChange").innerHTML = `<span class="${top.change >= 0 ? "up" : "down"}">${formatRate(top.change)}</span> 실거래 지표 기반`;
  $("#topDestination").textContent = top.name;
  $("#topShare").textContent = `전체 후보 중 ${focus}%`;
  $("#budgetGap").textContent = money(Math.abs(avgGap));
  $("#budgetText").textContent = avgGap < 0 ? "후보 지역 평균가가 더 낮음" : "후보 지역 평균가가 더 높음";
  $("#flowIndex").textContent = `${Math.round(focus + 48)}점`;
  $("#flowText").textContent = focus > 25 ? "상위 지역 집중" : "관심 지역 분산";
  $("#trendLegend").textContent = `${origin.regionName} 출발`;
  $("#flowInsight").textContent = `${origin.regionName} 기준으로 ${top.name}의 이동 후보 점수가 가장 높습니다. 주요 이유는 ${top.reason}이며, ${$("#housingFilter").value === "rent" ? "전월세" : "매매"} 실거래 지표와 거래량을 함께 반영했습니다.`;

  renderMap(rows, origin);
  renderRanking(rows, total);
  renderChart(rows);
  renderReasons(rows);
  renderTable(rows);
}

function renderMap(rows, origin) {
  $("#originNode").innerHTML = `<div>${escapeHtml(shortName(origin.regionName))}<small>출발 지역</small></div>`;
  $("#destinationNodes").innerHTML = rows.map((row, index) => `
    <div class="destination-node" style="left:${POSITIONS[index][0]}%;top:${POSITIONS[index][1]}%">
      <div>${escapeHtml(shortName(row.name))}<small>${row.moves.toLocaleString()}건</small></div>
    </div>
  `).join("");
  $("#flowSvg").setAttribute("viewBox", "0 0 100 100");
  $("#flowSvg").innerHTML = rows.map((row, index) => `
    <path class="flow-line ${index % 2 ? "alt" : ""}" d="M50 50 Q${(50 + POSITIONS[index][0]) / 2 + (index % 2 ? 8 : -8)} ${(50 + POSITIONS[index][1]) / 2} ${POSITIONS[index][0]} ${POSITIONS[index][1]}" stroke-width="${Math.max(1.2, 4 - index * .55)}"/>
  `).join("");
}

function renderRanking(rows, total) {
  $("#flowRanking").innerHTML = rows.map((row, index) => `
    <div class="flow-rank-item">
      <b>${index + 1}</b>
      <span>${escapeHtml(row.name)}<small>${row.moves.toLocaleString()}건 · 비중 ${Math.round(row.moves / total * 100)}%</small></span>
      <strong>${formatRate(row.change)}</strong>
    </div>
  `).join("");
}

function renderChart(rows) {
  const svg = $("#flowChart");
  const w = 760;
  const h = 300;
  const p = 42;
  const count = Math.min(Number($("#periodFilter").value), 30);
  const base = rows.reduce((sum, row) => sum + row.moves, 0) / count;
  const arr = Array.from({ length: count }, (_, index) => Math.round(base * (.78 + index / count * .22 + Math.sin(index * 1.7) * .08)));
  const max = Math.max(...arr) * 1.15;
  const points = arr.map((value, index) => `${p + index * (w - p * 2) / Math.max(arr.length - 1, 1)},${h - p - value / max * (h - p * 2)}`).join(" ");

  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.innerHTML = `
    <g class="grid">
      ${[0, 1, 2, 3, 4].map(index => {
        const y = p + index * (h - p * 2) / 4;
        return `<line x1="${p}" y1="${y}" x2="${w - p}" y2="${y}"/><text x="5" y="${y + 4}">${Math.round(max - index * max / 4)}</text>`;
      }).join("")}
    </g>
    <polyline class="line base" points="${points}"/>
  `;
}

function renderReasons(rows) {
  $("#reasonList").innerHTML = rows.slice(0, 3).map(row => `
    <p><i class="ti ti-circle-check"></i><span><strong>${escapeHtml(row.name)}</strong> · ${escapeHtml(row.reason)}</span></p>
  `).join("");
}

function renderTable(rows = state.rows) {
  const query = $("#regionSearch").value.trim();
  const list = rows.filter(row => !query || row.name.includes(query));

  $("#flowTableBody").innerHTML = list.map((row, index) => `
    <tr>
      <td><b>${index + 1}</b></td>
      <td><strong>${escapeHtml(row.name)}</strong></td>
      <td>${row.moves.toLocaleString()}건</td>
      <td class="${row.change >= 0 ? "up" : "down"}">${formatRate(row.change)}</td>
      <td>${money(row.price)}</td>
      <td>${escapeHtml(row.reason)}</td>
      <td><span class="score-chip">${row.score}점</span></td>
    </tr>
  `).join("");
  $("#emptyRegions").hidden = list.length > 0;
}

function renderCurrentRows() {
  if (state.rows.length) {
    renderChart(state.rows);
    renderTable(state.rows);
  }
}

function setLoading() {
  $("#totalMoves").textContent = "계산 중";
  $("#moveChange").textContent = "실거래 지표 분석 중";
  $("#topDestination").textContent = "확인 중";
  $("#topShare").textContent = "-";
  $("#budgetGap").textContent = "계산 중";
  $("#budgetText").textContent = "-";
  $("#flowIndex").textContent = "계산 중";
  $("#flowText").textContent = "-";
}

function renderError(message = "API 데이터를 불러오지 못했습니다.") {
  $("#totalMoves").textContent = "확인 필요";
  $("#moveChange").textContent = message;
  $("#topDestination").textContent = "확인 필요";
  $("#topShare").textContent = "-";
  $("#budgetGap").textContent = "-";
  $("#budgetText").textContent = "-";
  $("#flowIndex").textContent = "-";
  $("#flowText").textContent = "-";
  $("#flowInsight").textContent = "서버 실행 상태 또는 공공데이터 인증키를 확인해 주세요.";
  $("#flowRanking").innerHTML = "";
  $("#reasonList").innerHTML = "";
  $("#flowTableBody").innerHTML = "";
  setNotice("API 데이터를 불러오지 못했습니다. 서버 또는 인증키 상태를 확인해 주세요.");
}

function getPrimaryPrice(summary, type) {
  return Number(type === "rent" ? summary.jeonseAvgDeposit : summary.saleAvg) || 0;
}

function getPrimaryVolume(summary, type) {
  return Number(type === "rent" ? summary.rentCount : summary.tradeCount) || 0;
}

function getPrimaryRate(summary, type) {
  return Number(type === "rent" ? summary.jeonseChangeRate : summary.saleChangeRate) || 0;
}

function getPrimaryVolumeRate(summary, type) {
  return Number(type === "rent" ? summary.rentVolumeChangeRate : summary.volumeChangeRate) || 0;
}

function getReason(priceGap, rate, volumeRate, type) {
  if (priceGap < -5000) return type === "rent" ? "보증금 부담 완화" : "가격 경쟁력";
  if (volumeRate >= 10) return "거래량 회복";
  if (rate >= 3) return "가격 상승 신호";
  if (priceGap > 8000) return "상급지 비교 수요";
  return "시장 흐름 유사";
}

function getTargetMonth() {
  const params = new URLSearchParams(window.location.search);
  if (/^\d{6}$/.test(params.get("month") || "")) return params.get("month");

  const today = new Date();
  today.setMonth(today.getMonth() - 1);
  return `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}`;
}

function getApiBase() {
  if (window.location.protocol === "file:") return "http://localhost:3000";
  if (window.location.port && window.location.port !== "3000") return "http://localhost:3000";
  return "";
}

function getRegionName(code) {
  return window.JipchatgoUserRegion?.getRegionName(code)
    || REGIONS.find(region => region.code === code)?.name
    || `${code} 지역`;
}

function shortName(name) {
  return String(name || "").replace(/^서울\s|^경기\s/, "");
}

function money(value) {
  const num = Number(value || 0);
  if (!num) return "-";
  if (num >= 10000) {
    const eok = Math.floor(num / 10000);
    const man = num % 10000;
    return man ? `${eok}억 ${man.toLocaleString()}만원` : `${eok}억원`;
  }
  return `${num.toLocaleString()}만원`;
}

function formatRate(value) {
  const num = Number(value || 0);
  const sign = num > 0 ? "+" : "";
  return `${sign}${num.toFixed(Math.abs(num) % 1 ? 1 : 0)}%`;
}

function setNotice(text) {
  const notice = document.querySelector(".data-notice span");
  if (notice) notice.textContent = text;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function tick() {
  $("#updatedAt").textContent = new Date().toLocaleTimeString("ko-KR", {
    hour12: false
  });
}
