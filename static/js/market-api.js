/* ==============================
   market-api.js
   집찾GO 부동산 분석 API 화면 연결
============================== */

(function () {
  const DEFAULT_REGION = "41117";

  const REGION_NAMES = {
    "41117": "수원 영통구 · 광교",
    "41465": "용인 수지구",
    "41135": "성남 분당구",
    "41590": "화성시 · 동탄",
    "11110": "서울 종로구"
  };

  document.addEventListener("DOMContentLoaded", () => {
    loadMarketSummary();
  });

  async function loadMarketSummary() {
    const region = getSelectedRegion();
    const month = getTargetMonth();

    try {
      setLoadingState(region, month);

      const apiBase = getApiBase();
      const res = await fetch(`${apiBase}/api/market/summary?region=${encodeURIComponent(region)}&month=${encodeURIComponent(month)}`);
      const data = await res.json();

      if (!res.ok || !data.ok) {
        throw new Error(data.message || "부동산 분석 데이터를 불러오지 못했습니다.");
      }

      renderMarketSummary(data, region, month);
    } catch (error) {
      console.error(error);
      renderErrorState(region, month);
    }
  }

  function renderMarketSummary(data, region, month) {
    const regionName = normalizeRegionName(data.regionName, region);

    setText("marketSource", data.source === "demo" ? "데모 데이터" : "국토교통부 실거래가 API");
    setText("marketMonth", formatMonth(data.dealYmd || month));
    setText("regionName", regionName);

    setText("saleStatus", data.saleStatus || "데이터 없음");
    setText("saleText", data.saleText || "해당 월의 매매 실거래 데이터가 충분하지 않습니다.");
    setText("saleAvg", formatMoney(data.saleAvg, "데이터 없음"));
    setText("saleRate", formatRate(data.saleChangeRate, "변동률 없음"));

    setText("jeonseStatus", data.jeonseStatus || "데이터 없음");
    setText("jeonseText", data.jeonseText || "해당 월의 전월세 실거래 데이터가 충분하지 않습니다.");
    setText("jeonseAvg", formatMoney(data.jeonseAvgDeposit, "데이터 없음"));
    setText("jeonseRate", formatRate(data.jeonseChangeRate, "변동률 없음"));

    setText("volumeStatus", data.volumeStatus || "데이터 없음");
    setText("volumeText", data.volumeText || "전월 대비 거래량 변화를 계산할 데이터가 부족합니다.");
    setText("tradeCount", formatCount(data.tradeCount));
    setText("volumeRate", formatRate(data.volumeChangeRate, "변동률 없음"));

    setText("hotRegion", data.hotRegion || regionName);
    setText("aiText", data.aiText || `${regionName}의 매매, 전월세, 거래량 데이터를 함께 확인해 AI 리포트에서 자세히 볼 수 있습니다.`);

    renderTradeList(data.sampleTradeList || []);
    renderRentList(data.sampleRentList || []);
  }

  function renderTradeList(list) {
    const el = document.querySelector('[data-market-list="trade"]');
    if (!el) return;

    if (!list.length) {
      el.innerHTML = "<li>표시할 매매 실거래 예시가 없습니다.</li>";
      return;
    }

    el.innerHTML = list.map(item => `
      <li>
        <strong>${escapeHtml(item.aptName)}</strong>
        <span>${escapeHtml(item.dong)} · ${escapeHtml(item.area)}㎡ · ${escapeHtml(item.floor)}층 · ${formatMoney(item.amount, "-")}</span>
      </li>
    `).join("");
  }

  function renderRentList(list) {
    const el = document.querySelector('[data-market-list="rent"]');
    if (!el) return;

    if (!list.length) {
      el.innerHTML = "<li>표시할 전월세 실거래 예시가 없습니다.</li>";
      return;
    }

    el.innerHTML = list.map(item => `
      <li>
        <strong>${escapeHtml(item.aptName)}</strong>
        <span>${escapeHtml(item.dong)} · ${escapeHtml(item.area)}㎡ · 보증금 ${formatMoney(item.deposit, "-")} · 월세 ${Number(item.monthlyRent || 0).toLocaleString()}만원</span>
      </li>
    `).join("");
  }

  function setLoadingState(region, month) {
    setText("marketSource", "불러오는 중");
    setText("marketMonth", formatMonth(month));
    setText("regionName", normalizeRegionName("", region));

    setText("saleStatus", "불러오는 중");
    setText("saleText", "국토교통부 매매 실거래가 데이터를 확인하고 있어요.");
    setText("saleAvg", "계산 중");
    setText("saleRate", "계산 중");

    setText("jeonseStatus", "불러오는 중");
    setText("jeonseText", "국토교통부 전월세 실거래가 데이터를 확인하고 있어요.");
    setText("jeonseAvg", "계산 중");
    setText("jeonseRate", "계산 중");

    setText("volumeStatus", "불러오는 중");
    setText("volumeText", "전월 대비 거래량 변화를 계산하고 있어요.");
    setText("tradeCount", "계산 중");
    setText("volumeRate", "계산 중");

    setText("hotRegion", "확인 중");
    setText("aiText", "실거래가 데이터를 불러와 매매, 전월세, 거래량 흐름을 함께 분석하고 있어요.");

  }

  function renderErrorState(region, month) {
    setText("marketSource", "연결 필요");
    setText("marketMonth", formatMonth(month));
    setText("regionName", normalizeRegionName("", region));

    setText("saleStatus", "확인 필요");
    setText("saleText", "API 서버 또는 인증키 상태를 확인해 주세요.");
    setText("saleAvg", "데이터 없음");
    setText("saleRate", "변동률 없음");

    setText("jeonseStatus", "확인 필요");
    setText("jeonseText", "API 서버 또는 인증키 상태를 확인해 주세요.");
    setText("jeonseAvg", "데이터 없음");
    setText("jeonseRate", "변동률 없음");

    setText("volumeStatus", "확인 필요");
    setText("volumeText", "거래량 데이터를 불러오지 못했습니다.");
    setText("tradeCount", "데이터 없음");
    setText("volumeRate", "변동률 없음");

    setText("hotRegion", "확인 필요");
    setText("aiText", "API 데이터를 불러오지 못했습니다. 서버 실행 상태 또는 공공데이터 인증키를 확인해 주세요.");

  }

  function setText(key, value) {
    document.querySelectorAll(`[data-market="${key}"]`).forEach(el => {
      el.textContent = value ?? "데이터 없음";
    });
  }

  function getSelectedRegion() {
    const params = new URLSearchParams(window.location.search);
    return params.get("region")
      || document.body.dataset.region
      || window.JipchatgoUserRegion?.getRegionCode(DEFAULT_REGION)
      || DEFAULT_REGION;
  }

  function getTargetMonth() {
    const params = new URLSearchParams(window.location.search);
    if (/^\d{6}$/.test(params.get("month") || "")) return params.get("month");

    const today = new Date();
    today.setMonth(today.getMonth() - 1);
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    return `${year}${month}`;
  }

  function getApiBase() {
    if (window.location.protocol === "file:") return "http://localhost:3000";
    if (window.location.port && window.location.port !== "3000") return "http://localhost:3000";
    return "";
  }

  function normalizeRegionName(value, code) {
    if (value && !/^\d{5}\s*지역$/.test(value)) return value;
    return REGION_NAMES[code] || `${code} 지역`;
  }

  function formatRate(rate, emptyText = "-") {
    if (rate === undefined || rate === null || rate === "") return emptyText;
    const num = Number(rate);
    if (!Number.isFinite(num)) return emptyText;
    const sign = num > 0 ? "+" : "";
    return `${sign}${num}%`;
  }

  function formatMoney(value, emptyText = "-") {
    const num = Number(value || 0);
    if (!num) return emptyText;
    if (num >= 10000) {
      const eok = Math.floor(num / 10000);
      const man = num % 10000;
      return man ? `${eok}억 ${man.toLocaleString()}만원` : `${eok}억원`;
    }
    return `${num.toLocaleString()}만원`;
  }

  function formatCount(value) {
    const num = Number(value || 0);
    if (!num) return "데이터 없음";
    return `${num.toLocaleString()}건`;
  }

  function formatMonth(ymd) {
    if (!ymd || ymd.length !== 6) return "확인 중";
    return `${ymd.slice(0, 4)}년 ${Number(ymd.slice(4, 6))}월`;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }
})();
