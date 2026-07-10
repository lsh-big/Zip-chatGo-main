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

const state = {
  summaries: new Map(),
  lastSummary: null
};

init();

function init() {
  populateRegionSelect();
  bindEvents();
  update();
  setInterval(tick, 1000);
}

function populateRegionSelect() {
  const regionEl = $("#regionFilter");
  const params = new URLSearchParams(window.location.search);
  const selectedRegion = params.get("region")
    || window.JipchatgoUserRegion?.getRegionCode("41117")
    || "41117";

  REGIONS.forEach(region => {
    regionEl.add(new Option(region.name, region.code));
  });

  regionEl.value = REGIONS.some(region => region.code === selectedRegion) ? selectedRegion : "41117";
}

function bindEvents() {
  $("#analyzeBtn").addEventListener("click", update);
  $("#regionFilter").addEventListener("change", update);
  $("#housingFilter").addEventListener("change", renderFromLastSummary);
  $("#areaFilter").addEventListener("change", renderFromLastSummary);
  $("#periodFilter").addEventListener("change", renderFromLastSummary);
}

async function update() {
  const regionCode = $("#regionFilter").value;
  const month = getTargetMonth();

  try {
    setLoading();
    const summary = await getSummary(regionCode, month);
    state.lastSummary = summary;
    renderReport(summary);
    setNotice(`${summary.regionName} ${formatMonth(summary.dealYmd)} 국토교통부 실거래가 API 기준 분석입니다.`);
  } catch (error) {
    console.error(error);
    renderError(error);
  } finally {
    tick();
  }
}

function renderFromLastSummary() {
  if (state.lastSummary) renderReport(state.lastSummary);
}

async function getSummary(regionCode, month) {
  const cacheKey = `${regionCode}-${month}`;
  if (state.summaries.has(cacheKey)) return state.summaries.get(cacheKey);

  const apiBase = getApiBase();
  const res = await fetch(`${apiBase}/api/market/summary?region=${encodeURIComponent(regionCode)}&month=${encodeURIComponent(month)}`);
  const data = await res.json();

  if (!res.ok || !data.ok) {
    throw new Error(data.message || "시장 데이터를 불러오지 못했습니다.");
  }

  data.regionCode = regionCode;
  data.regionName = getRegionName(regionCode);
  state.summaries.set(cacheKey, data);
  return data;
}

function renderReport(summary) {
  const model = buildReportModel(summary);

  $("#marketTemperature").textContent = `${model.temperature}도`;
  $("#temperatureText").textContent = model.temperatureText;
  $("#priceForecast").textContent = formatSignedPercent(model.forecastRate);
  $("#forecastRange").textContent = `향후 ${model.period}개월 예상 범위`;
  $("#tradeSignal").textContent = model.tradeSignal;
  $("#tradeText").textContent = `${Number(model.primaryCount).toLocaleString()}건 거래`;
  $("#confidence").textContent = `${model.confidence}%`;
  $("#marketScore").textContent = model.score;
  $("#scoreRing").style.setProperty("--score", `${model.score}%`);
  $("#marketSummary").textContent = model.summaryText;

  renderChart(model.chartBase, model.period, model.forecastRate);
  renderFactors(model.factors);
  renderStrategies(model);
  renderSignals(model);
}

function buildReportModel(summary) {
  const transactionType = $("#housingFilter").value;
  const transactionLabel = $("#housingFilter").selectedOptions[0]?.textContent.trim() || "매매";
  const areaRatio = getAreaRatio();
  const period = Number($("#periodFilter").value || 6);
  const isRent = transactionType === "rent";

  const saleRate = Number(summary.saleChangeRate || 0);
  const rentRate = Number(summary.jeonseChangeRate || 0);
  const volumeRate = Number(summary.volumeChangeRate || 0);
  const rentVolumeRate = Number(summary.rentVolumeChangeRate || 0);
  const tradeCount = Math.round(Number(summary.tradeCount || 0));
  const rentCount = Math.round(Number(summary.rentCount || 0));
  const saleAvg = Math.round(Number(summary.saleAvg || 0) * areaRatio);
  const jeonseAvg = Math.round(Number(summary.jeonseAvgDeposit || 0) * areaRatio);
  const primaryRate = isRent ? rentRate : saleRate;
  const primaryVolumeRate = isRent ? rentVolumeRate : volumeRate;
  const primaryCount = isRent ? rentCount : tradeCount;
  const primaryAvg = isRent ? jeonseAvg : saleAvg;

  const momentum = clamp((primaryRate * 5) + (primaryVolumeRate * 0.25) + 50, 0, 100);
  const liquidity = clamp(50 + primaryVolumeRate + Math.min(primaryCount / 12, 28), 0, 100);
  const rentPressure = clamp(50 + (rentRate * 6) + (rentVolumeRate * 0.2), 0, 100);
  const priceBurden = clamp(35 + Math.min(primaryAvg / 1800, 38) + Math.max(primaryRate, 0) * 2, 0, 100);

  const score = Math.round(clamp((momentum * 0.36) + (liquidity * 0.24) + (rentPressure * 0.2) + ((100 - priceBurden) * 0.2), 0, 100));
  const temperature = Math.round(clamp(score + Math.max(primaryRate, -5) * 1.3, 0, 100));
  const forecastRate = Number((clamp((primaryRate * 0.65) + (primaryVolumeRate * 0.05), -8, 8) * (period / 6)).toFixed(1));
  const confidence = Math.round(clamp(62 + Math.min(primaryCount / 18, 24) - (summary.source === "demo" ? 18 : 0), 45, 94));
  const tradeSignal = primaryVolumeRate >= 15 ? "활발" : primaryVolumeRate <= -15 ? "둔화" : "보통";

  return {
    summary,
    regionName: summary.regionName,
    transactionType,
    transactionLabel,
    isRent,
    period,
    saleRate,
    rentRate,
    volumeRate,
    rentVolumeRate,
    primaryRate,
    primaryVolumeRate,
    tradeCount,
    rentCount,
    primaryCount,
    saleAvg,
    jeonseAvg,
    primaryAvg,
    score,
    temperature,
    forecastRate,
    confidence,
    tradeSignal,
    temperatureText: makeTemperatureText(temperature, isRent),
    summaryText: makeSummaryText(summary, transactionLabel, period, score, forecastRate, tradeSignal, primaryAvg, primaryRate, primaryCount, isRent),
    chartBase: makeChartBase(primaryAvg, primaryRate),
    factors: [
      [isRent ? "전월세 보증금 흐름" : "매매가격 흐름", Math.round(momentum), primaryRate >= 0 ? 1 : -1],
      [isRent ? "전월세 거래량 신호" : "매매 거래량 신호", Math.round(liquidity), primaryVolumeRate >= 0 ? 1 : -1],
      ["전세 수요 압력", Math.round(rentPressure), rentRate >= 0 ? 1 : -1],
      ["가격 부담", Math.round(priceBurden), priceBurden >= 65 ? -1 : 1]
    ]
  };
}

function makeTemperatureText(temperature, isRent) {
  if (isRent) {
    if (temperature >= 80) return "전월세 수요와 보증금 압력이 함께 높은 구간입니다.";
    if (temperature >= 65) return "전월세 거래와 보증금 흐름을 함께 관찰할 구간입니다.";
    return "전월세 관망세가 우세해 최근 계약 조건 확인이 중요합니다.";
  }

  if (temperature >= 80) return "매수 문의와 가격 압력이 함께 높은 구간입니다.";
  if (temperature >= 65) return "거래와 가격 흐름을 함께 관찰할 구간입니다.";
  return "관망세가 우세해 가격 확인이 중요합니다.";
}

function makeSummaryText(summary, transactionLabel, period, score, forecastRate, tradeSignal, primaryAvg, primaryRate, primaryCount, isRent) {
  const direction = forecastRate > 0.5 ? "상승 가능성" : forecastRate < -0.5 ? "하락 가능성" : "보합 가능성";
  const avgLabel = isRent ? "평균 전월세 보증금" : "평균 매매가";
  return `${summary.regionName} ${transactionLabel} 시장은 ${avgLabel} ${money(primaryAvg)}, 거래 ${primaryCount.toLocaleString()}건, 전월 대비 ${formatSignedPercent(primaryRate)} 흐름입니다. 거래량은 ${tradeSignal} 상태이며, 현재 종합 점수는 ${score}점입니다. 향후 ${period}개월은 ${formatSignedPercent(forecastRate)} 수준의 ${direction}을 참고할 수 있습니다.`;
}

function makeChartBase(currentValue, changeRate) {
  const current = Number(currentValue || 0) || 100;
  const rate = Number(changeRate || 0);
  const previous = rate === -100 ? current : Math.round(current / (1 + rate / 100)) || current;
  const steps = 6;

  return Array.from({ length: steps }, (_, index) => {
    const ratio = steps === 1 ? 1 : index / (steps - 1);
    return Math.round(previous + ((current - previous) * ratio));
  });
}

function renderChart(actual, period, forecast) {
  const svg = $("#forecastChart");
  const w = 760;
  const h = 300;
  const p = 42;
  const last = actual.at(-1) || 100;
  const future = Array.from({ length: period }, (_, index) => last * (1 + (forecast / 100) * (index + 1) / period));
  const series = [...actual, ...future];
  const min = Math.min(...series) * 0.96;
  const max = Math.max(...series) * 1.04;
  const xStep = (w - p * 2) / Math.max(series.length - 1, 1);
  const yFor = value => h - p - ((value - min) / Math.max(max - min, 1)) * (h - p * 2);
  const points = (arr, start = 0) => arr.map((value, index) => `${p + (index + start) * xStep},${yFor(value)}`).join(" ");

  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.innerHTML = `
    <g class="grid">
      ${[0, 1, 2, 3, 4].map(index => {
        const y = p + index * (h - p * 2) / 4;
        const label = Math.round(max - index * (max - min) / 4).toLocaleString();
        return `<line x1="${p}" y1="${y}" x2="${w - p}" y2="${y}"/><text x="8" y="${y + 4}">${label}</text>`;
      }).join("")}
    </g>
    <polyline class="line base" points="${points(actual)}"/>
    <polyline class="line compare forecast" points="${points([last, ...future], actual.length - 1)}"/>
  `;
}

function renderFactors(factors) {
  $("#factorGrid").innerHTML = factors.map(([name, value, direction]) => `
    <article>
      <div>
        <span>${escapeHtml(name)}</span>
        <b class="${direction > 0 ? "up" : "down"}">${direction > 0 ? "상승" : "하락"} 요인</b>
      </div>
      <strong>${value}<small>점</small></strong>
      <div class="factor-bar"><i class="${direction > 0 ? "positive" : "negative"}" style="width:${value}%"></i></div>
      <p>시장 영향도 ${value >= 85 ? "매우 높음" : value >= 70 ? "높음" : "보통"}</p>
    </article>
  `).join("");
}

function renderStrategies(model) {
  const buyers = model.isRent ? [
    `${model.regionName} 최근 전월세 실거래 보증금과 월세 조건을 먼저 비교하세요.`,
    `평균 보증금 ${money(model.jeonseAvg)} 기준으로 월세, 관리비, 갱신 조건까지 함께 계산하세요.`,
    model.score >= 78 ? "전월세 수요 신호가 강하므로 선호 단지는 빠르게 계약 조건을 확인하세요." : "관망 구간이므로 같은 예산의 인접 지역과 보증금 조건을 함께 비교하세요."
  ] : [
    `${model.regionName} 최근 매매 실거래가와 호가 차이를 먼저 비교하세요.`,
    `평균 매매가 ${money(model.saleAvg)} 기준으로 대출, 세금, 관리비를 포함한 총 부담액을 계산하세요.`,
    model.score >= 78 ? "상승 신호가 강하므로 선호 단지는 빠르게 조건을 확인하세요." : "관망 구간이므로 같은 예산의 인접 지역도 함께 비교하세요."
  ];
  const risks = model.isRent ? [
    `전월세 거래량 변화율이 ${formatSignedPercent(model.rentVolumeRate)}라서 단기 수요 변화에 주의해야 합니다.`,
    `보증금 변화율은 ${formatSignedPercent(model.rentRate)}입니다. 월세 전환 조건과 갱신 가능성을 함께 확인하세요.`,
    "개별 단지의 입주 물량, 권리관계, 보증보험 가능 여부는 계약 전 별도로 확인하세요."
  ] : [
    `매매 거래량 변화율이 ${formatSignedPercent(model.volumeRate)}라서 단기 유동성 변화에 주의해야 합니다.`,
    `매매가격 변화율은 ${formatSignedPercent(model.saleRate)}입니다. 대출 가능 금액과 자금 계획을 함께 확인하세요.`,
    "개별 단지의 입주 물량, 권리관계, 대출 가능 금액은 계약 전 별도로 확인하세요."
  ];
  drawList("#buyerStrategy", buyers);
  drawList("#riskStrategy", risks);
}

function renderSignals(model) {
  const summary = model.summary;
  const firstTrade = summary.sampleTradeList?.[0];
  const firstRent = summary.sampleRentList?.[0];
  const signals = model.isRent ? [
    ["방금", "전월세", `${summary.regionName} 평균 보증금은 ${money(model.jeonseAvg)}이며 전월 대비 ${formatSignedPercent(model.rentRate)}입니다.`, "ti-home-dollar"],
    ["최근", "거래량", `전월세 ${model.rentCount.toLocaleString()}건, 전월 대비 ${formatSignedPercent(model.rentVolumeRate)} 흐름입니다.`, "ti-activity"],
    ["참고", "매매", `같은 지역 평균 매매가는 ${money(model.saleAvg)}이며 전월 대비 ${formatSignedPercent(model.saleRate)}입니다.`, "ti-chart-bar"],
    ["샘플", "전월세", firstRent ? `${firstRent.dong} ${firstRent.aptName} 보증금 ${money(firstRent.deposit)} / 월세 ${Number(firstRent.monthlyRent || 0).toLocaleString()}만원` : "표시할 전월세 실거래 샘플이 없습니다.", "ti-key"],
    ["샘플", "매매", firstTrade ? `${firstTrade.dong} ${firstTrade.aptName} ${firstTrade.area}㎡ ${money(firstTrade.amount)}` : "표시할 매매 실거래 샘플이 없습니다.", "ti-building-estate"]
  ] : [
    ["방금", "매매", `${summary.regionName} 평균 매매가는 ${money(model.saleAvg)}이며 전월 대비 ${formatSignedPercent(model.saleRate)}입니다.`, "ti-chart-bar"],
    ["최근", "거래량", `매매 ${model.tradeCount.toLocaleString()}건, 전월 대비 ${formatSignedPercent(model.volumeRate)} 흐름입니다.`, "ti-activity"],
    ["참고", "전월세", `평균 전월세 보증금은 ${money(model.jeonseAvg)}이며 전월 대비 ${formatSignedPercent(model.rentRate)}입니다.`, "ti-home-dollar"],
    ["샘플", "매매", firstTrade ? `${firstTrade.dong} ${firstTrade.aptName} ${firstTrade.area}㎡ ${money(firstTrade.amount)}` : "표시할 매매 실거래 샘플이 없습니다.", "ti-building-estate"],
    ["샘플", "전월세", firstRent ? `${firstRent.dong} ${firstRent.aptName} 보증금 ${money(firstRent.deposit)} / 월세 ${Number(firstRent.monthlyRent || 0).toLocaleString()}만원` : "표시할 전월세 실거래 샘플이 없습니다.", "ti-key"]
  ];

  $("#signalRegion").textContent = model.regionName;
  $("#signalFeed").innerHTML = signals.map(([time, label, text, icon]) => `
    <article>
      <i class="ti ${icon}"></i>
      <div>
        <span>${escapeHtml(time)} · ${escapeHtml(label)}</span>
        <p>${escapeHtml(text)}</p>
      </div>
    </article>
  `).join("");
}

function drawList(selector, list) {
  $(selector).innerHTML = list.map((text, index) => `<li><b>${index + 1}</b><span>${escapeHtml(text)}</span></li>`).join("");
}

function setLoading() {
  $("#marketTemperature").textContent = "-";
  $("#temperatureText").textContent = "실거래가 API 데이터를 불러오는 중입니다.";
  $("#priceForecast").textContent = "-";
  $("#forecastRange").textContent = "-";
  $("#tradeSignal").textContent = "-";
  $("#tradeText").textContent = "-";
  $("#confidence").textContent = "-";
  $("#marketScore").textContent = "-";
  $("#marketSummary").textContent = "분석 데이터를 불러오는 중입니다.";
  setNotice("국토교통부 실거래가 API 데이터를 불러오는 중입니다.");
}

function renderError(error) {
  $("#marketTemperature").textContent = "확인 필요";
  $("#temperatureText").textContent = "서버 실행 상태 또는 공공데이터 인증키를 확인해 주세요.";
  $("#priceForecast").textContent = "-";
  $("#forecastRange").textContent = "-";
  $("#tradeSignal").textContent = "오류";
  $("#tradeText").textContent = "-";
  $("#confidence").textContent = "-";
  $("#marketScore").textContent = "-";
  $("#marketSummary").textContent = error.message || "시장 데이터를 불러오지 못했습니다.";
  $("#factorGrid").innerHTML = "";
  $("#buyerStrategy").innerHTML = "";
  $("#riskStrategy").innerHTML = "";
  $("#signalFeed").innerHTML = "";
  setNotice("API 데이터를 불러오지 못했습니다. 서버 또는 인증키 상태를 확인해 주세요.");
}

function setNotice(text) {
  const notice = document.querySelector(".data-notice span");
  if (notice) notice.textContent = text;
}

function getAreaRatio() {
  const value = $("#areaFilter").value;
  if (value === "59") return 0.7;
  if (value === "84") return 1;
  if (value === "114") return 1.36;
  return 1;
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
  return REGIONS.find(region => region.code === code)?.name || `${code} 지역`;
}

function formatMonth(ymd) {
  if (!/^\d{6}$/.test(String(ymd || ""))) return "-";
  return `${ymd.slice(0, 4)}년 ${Number(ymd.slice(4, 6))}월`;
}

function formatSignedPercent(value) {
  const num = Number(value || 0);
  const sign = num > 0 ? "+" : "";
  return `${sign}${num.toFixed(Math.abs(num) % 1 ? 1 : 0)}%`;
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
