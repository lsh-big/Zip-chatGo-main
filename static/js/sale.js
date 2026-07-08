const marketData = {
  "강남구": {
    price: 248000,
    rate: 2.8,
    volume: 428,
    pyeong: 9740,
    trend: [220,
    224,
    226,
    229,
    231,
    234,
    236,
    238,
    241,
    243,
    246,
    248]
  },
  "서초구": {
    price: 231000,
    rate: 2.2,
    volume: 351,
    pyeong: 9070,
    trend: [210,
    213,
    215,
    217,
    219,
    220,
    222,
    224,
    226,
    228,
    229,
    231]
  },
  "송파구": {
    price: 176000,
    rate: 3.1,
    volume: 512,
    pyeong: 6920,
    trend: [154,
    157,
    159,
    160,
    163,
    165,
    167,
    169,
    171,
    173,
    174,
    176]
  },
  "용산구": {
    price: 205000,
    rate: 1.9,
    volume: 196,
    pyeong: 8050,
    trend: [190,
    191,
    193,
    194,
    196,
    197,
    199,
    200,
    201,
    202,
    204,
    205]
  },
  "마포구": {
    price: 142000,
    rate: 2.5,
    volume: 287,
    pyeong: 5580,
    trend: [128,
    130,
    131,
    132,
    134,
    135,
    136,
    138,
    139,
    140,
    141,
    142]
  },
  "성동구": {
    price: 158000,
    rate: 3.4,
    volume: 264,
    pyeong: 6210,
    trend: [139,
    141,
    143,
    145,
    147,
    149,
    151,
    152,
    154,
    155,
    157,
    158]
  },
  "광진구": {
    price: 126000,
    rate: 1.7,
    volume: 218,
    pyeong: 4950,
    trend: [117,
    118,
    119,
    120,
    121,
    122,
    123,
    123,
    124,
    125,
    125,
    126]
  },
  "강동구": {
    price: 119000,
    rate: 2.9,
    volume: 394,
    pyeong: 4670,
    trend: [105,
    107,
    108,
    109,
    111,
    112,
    113,
    114,
    115,
    117,
    118,
    119]
  }
};
const deals = [ ["07.08",
"강남구",
"래미안 대치팰리스",
84,
18,
273000,
1.8],
["07.08",
"송파구",
"잠실엘스",
84,
22,
248000,
2.1],
["07.07",
"서초구",
"반포자이",
84,
12,
286000,
0.7],
["07.07",
"마포구",
"마포래미안푸르지오",
84,
9,
157000,
-0.4],
["07.06",
"성동구",
"서울숲리버뷰자이",
84,
15,
189000,
1.2],
["07.06",
"용산구",
"한가람",
84,
8,
195000,
0.3],
["07.05",
"광진구",
"광장힐스테이트",
84,
17,
148000,
-0.6],
["07.05",
"강동구",
"고덕그라시움",
84,
20,
142000,
1.5]];
const $ = selector => document.querySelector(selector);
const baseSelect = $("#baseRegion");
const compareSelect = $("#compareRegion");
const regions = Object.keys(marketData);
regions.forEach(region => {
  baseSelect.add(new Option(region, region)); compareSelect.add(new Option(region, region));
});
baseSelect.value = "강남구";
compareSelect.value = "마포구";
function money(value) {
  const eok = Math.floor(value / 10000);
  const man = value % 10000;
  return `${eok}억${man ? ` $ {
    man.toLocaleString()
  }
  만원` : "원"}`;
}
function updateDashboard() {
  const baseName = baseSelect.value;
  const compareName = compareSelect.value;
  const base = marketData[baseName];
  const compare = marketData[compareName];
  const area = $("#areaFilter").value;
  const areaRatio = area === "59" ? .73 : area === "114" ? 1.31 : 1;
  const basePrice = Math.round(base.price * areaRatio);
  const comparePrice = Math.round(compare.price * areaRatio);
  const gap = basePrice - comparePrice;
  $("#averagePrice").textContent = money(basePrice);
  $("#averageChange").innerHTML = `<span class="up">▲ ${base.rate}%</span> 전월 대비`;
  $("#pricePerPyeong").textContent = `${base.pyeong.toLocaleString()}만원`;
  $("#pyeongDiff").textContent = `${compareName}보다 ${Math.abs(base.pyeong - compare.pyeong).toLocaleString()}만원 ${base.pyeong >= compare.pyeong ? "높음" : "낮음"}`;
  $("#tradeVolume").textContent = `${base.volume.toLocaleString()}건`;
  $("#volumeChange").innerHTML = `<span class="up">▲ ${(base.rate * .7).toFixed(1)}%</span> 전월 대비`;
  $("#priceGap").textContent = money(Math.abs(gap));
  $("#gapDescription").textContent = `${baseName}이 ${compareName}보다 ${gap >= 0 ? "높습니다" : "낮습니다"}`;
  $("#baseLegend").textContent = baseName;
  $("#compareLegend").textContent = compareName;
  $("#baseShort").textContent = baseName;
  $("#compareShort").textContent = compareName;
  $("#basePrice").textContent = money(basePrice);
  $("#comparePrice").textContent = money(comparePrice);
  $("#baseRate").textContent = `전월 대비 +${base.rate}%`;
  $("#compareRate").textContent = `전월 대비 +${compare.rate}%`;
  $("#comparisonInsight").textContent = `${baseName}의 평균 매매가는 ${compareName}보다 ${Math.abs(gap / 10000).toFixed(1)}억원 ${gap >= 0 ? "높고" : "낮고"}, 최근 상승률은 ${Math.abs(base.rate - compare.rate).toFixed(1)}%p 차이입니다.`;
  renderChart(baseName, compareName, Number($("#periodFilter").value));
  renderDeals();
  $("#updatedAt").textContent = new Date().toLocaleTimeString("ko-KR", {
    hour12: false
  });
}
function renderChart(baseName, compareName, period) {
  const svg = $("#priceChart");
  const width = 760,
  height = 300,
  pad = 42;
  const repeat = (arr, count) => Array.from( {
    length: count
  }, (_, i) => arr[(i + arr.length - count % arr.length) % arr.length] * (1 - Math.max(0, count - 12 - i) * .004));
  const a = repeat(marketData[baseName].trend, period),
  b = repeat(marketData[compareName].trend, period);
  const all = [...a,
  ...b],
  min = Math.min(...all) - 8,
  max = Math.max(...all) + 8;
  const points = arr => arr.map((v,i) => `${pad + i * (width-pad*2)/(arr.length-1)},${height-pad-(v-min)/(max-min)*(height-pad*2)}`).join(" ");
  const grid = [0,
  1,
  2,
  3,
  4].map(i => {
    const y=pad+i*(height-pad*2)/4; const val=Math.round(max-i*(max-min)/4); return `<line x1="${pad}" y1="${y}" x2="${width-pad}" y2="${y}"/><text x="4" y="${y+4}">${val/10}억</text>`;
  }).join("");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.innerHTML = `<g class="grid">${grid}</g><polyline class="line base" points="${points(a)}"/><polyline class="line compare" points="${points(b)}"/>`;
}
function renderRanking() {
  const max = Math.max(...regions.map(r => marketData[r].price));
  $("#rankingList").innerHTML = regions.sort((a,b) => marketData[b].price-marketData[a].price).map((r,i) => `<div class="ranking-row"><b>${i+1}</b><span>${r}</span><div><i style="width:${marketData[r].price/max*100}%"></i></div><strong>${money(marketData[r].price)}</strong><em>+${marketData[r].rate}%</em></div>`).join("");
}
function renderDeals() {
  const keyword = $("#dealSearch").value.trim();
  const selected = [baseSelect.value,
  compareSelect.value];
  const filtered = deals.filter(d => selected.includes(d[1]) && (!keyword || d[2].includes(keyword)));
  $("#dealTableBody").innerHTML = filtered.map(d => `<tr><td>${d[0]}</td><td><b>${d[1]}</b></td><td>${d[2]}</td><td>${d[3]}㎡</td><td>${d[4]}층</td><td><strong>${money(d[5])}</strong></td><td class="${d[6]>=0?'up':'down'}">${d[6]>=0?'▲':'▼'} ${Math.abs(d[6])}%</td></tr>`).join("");
  $("#emptyDeals").hidden = filtered.length > 0;
}
$("#compareBtn").addEventListener("click", updateDashboard);
$("#dealSearch").addEventListener("input", renderDeals);
[$("#areaFilter"),
$("#periodFilter")].forEach(el => el.addEventListener("change", updateDashboard));
renderRanking();
updateDashboard();
setInterval(() => {
  $("#updatedAt").textContent = new Date().toLocaleTimeString("ko-KR", {
    hour12: false
  });
}, 1000);
