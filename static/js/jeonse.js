const jeonseData = {
  "강남구": {
    price: 118000,
    rate: 1.6,
    volume: 563,
    ratio: 47.6,
    trend: [108,
    109,
    110,
    111,
    112,
    113,
    114,
    114,
    115,
    116,
    117,
    118]
  },
  "서초구": {
    price: 112000,
    rate: 1.3,
    volume: 442,
    ratio: 48.5,
    trend: [104,
    105,
    106,
    106,
    107,
    108,
    108,
    109,
    110,
    110,
    111,
    112]
  },
  "송파구": {
    price: 91000,
    rate: 2.4,
    volume: 685,
    ratio: 51.7,
    trend: [81,
    82,
    83,
    84,
    85,
    86,
    87,
    88,
    89,
    89,
    90,
    91]
  },
  "용산구": {
    price: 96000,
    rate: 1.1,
    volume: 277,
    ratio: 46.8,
    trend: [90,
    90,
    91,
    92,
    92,
    93,
    93,
    94,
    94,
    95,
    95,
    96]
  },
  "마포구": {
    price: 79000,
    rate: 2.1,
    volume: 398,
    ratio: 55.6,
    trend: [71,
    72,
    73,
    74,
    75,
    75,
    76,
    76,
    77,
    78,
    78,
    79]
  },
  "성동구": {
    price: 86000,
    rate: 2.7,
    volume: 371,
    ratio: 54.4,
    trend: [76,
    77,
    78,
    79,
    80,
    81,
    82,
    82,
    83,
    84,
    85,
    86]
  },
  "광진구": {
    price: 71000,
    rate: 1.8,
    volume: 314,
    ratio: 56.3,
    trend: [65,
    66,
    66,
    67,
    67,
    68,
    68,
    69,
    69,
    70,
    70,
    71]
  },
  "강동구": {
    price: 68000,
    rate: 2.5,
    volume: 527,
    ratio: 57.1,
    trend: [60,
    61,
    62,
    62,
    63,
    64,
    64,
    65,
    66,
    66,
    67,
    68]
  }
};
const jeonseDeals = [ ["07.08",
"강남구",
"래미안 대치팰리스",
84,
18,
142000,
"신규"],
["07.08",
"송파구",
"잠실엘스",
84,
22,
128000,
"갱신"],
["07.07",
"서초구",
"반포자이",
84,
12,
154000,
"신규"],
["07.07",
"마포구",
"마포래미안푸르지오",
84,
9,
89000,
"갱신"],
["07.06",
"성동구",
"서울숲리버뷰자이",
84,
15,
105000,
"신규"],
["07.06",
"용산구",
"한가람",
84,
8,
98000,
"갱신"],
["07.05",
"광진구",
"광장힐스테이트",
84,
17,
79000,
"신규"],
["07.05",
"강동구",
"고덕그라시움",
84,
20,
76000,
"갱신"]];
const $ = selector => document.querySelector(selector);
const baseSelect = $("#baseRegion"), compareSelect = $("#compareRegion");
const regions = Object.keys(jeonseData);
regions.forEach(region => {
  baseSelect.add(new Option(region, region)); compareSelect.add(new Option(region, region));
});
baseSelect.value = "강남구";
compareSelect.value = "마포구";
function money(value) {
  const eok=Math.floor(value/10000),
  man=value%10000;
  return `${eok}억${man?` $ {
    man.toLocaleString()
  }
  만원`:"원"}`;
}
function updateDashboard() {
  const baseName=baseSelect.value,
  compareName=compareSelect.value;
  const base=jeonseData[baseName],
  compare=jeonseData[compareName];
  const area=$("#areaFilter").value,
  ratio=area==="59"?.73:area==="114"?1.31:1;
  const basePrice=Math.round(base.price*ratio),
  comparePrice=Math.round(compare.price*ratio),
  gap=basePrice-comparePrice;
  $("#averagePrice").textContent=money(basePrice);
  $("#averageChange").innerHTML=`<span class="up">▲ ${base.rate}%</span> 전월 대비`;
  $("#jeonseRatio").textContent=`${base.ratio}%`;
  $("#ratioDiff").textContent=`${compareName}보다 ${Math.abs(base.ratio-compare.ratio).toFixed(1)}%p ${base.ratio>=compare.ratio?"높음":"낮음"}`;
  $("#tradeVolume").textContent=`${base.volume.toLocaleString()}건`;
  $("#volumeChange").innerHTML=`<span class="up">▲ ${(base.rate*.8).toFixed(1)}%</span> 전월 대비`;
  $("#priceGap").textContent=money(Math.abs(gap));
  $("#gapDescription").textContent=`${baseName}이 ${compareName}보다 ${gap>=0?"높습니다":"낮습니다"}`;
  ["baseLegend",
  "baseShort"].forEach(id=>$("#"+id).textContent=baseName);
  ["compareLegend",
  "compareShort"].forEach(id=>$("#"+id).textContent=compareName);
  $("#basePrice").textContent=money(basePrice);
  $("#comparePrice").textContent=money(comparePrice);
  $("#baseRate").textContent=`전월 대비 +${base.rate}%`;
  $("#compareRate").textContent=`전월 대비 +${compare.rate}%`;
  $("#comparisonInsight").textContent=`${baseName}의 평균 전세보증금은 ${compareName}보다 ${Math.abs(gap/10000).toFixed(1)}억원 ${gap>=0?"높고":"낮으며"}, 전세가율은 ${Math.abs(base.ratio-compare.ratio).toFixed(1)}%p 차이입니다.`;
  renderChart(baseName,compareName,Number($("#periodFilter").value));
  renderDeals();
  updateTime();
}
function renderChart(baseName,compareName,period) {
  const svg=$("#priceChart"),
  width=760,
  height=300,
  pad=42;
  const expand=(arr,count)=>Array.from( {
    length:count
  },(_,i)=>arr[(i+arr.length-count%arr.length)%arr.length]*(1-Math.max(0,count-12-i)*.004));
  const a=expand(jeonseData[baseName].trend,period),
  b=expand(jeonseData[compareName].trend,period),
  all=[...a,
  ...b],
  min=Math.min(...all)-5,
  max=Math.max(...all)+5;
  const points=arr=>arr.map((v,i)=>`${pad+i*(width-pad*2)/(arr.length-1)},${height-pad-(v-min)/(max-min)*(height-pad*2)}`).join(" ");
  const grid=[0,
  1,
  2,
  3,
  4].map(i=> {
    const y=pad+i*(height-pad*2)/4,val=Math.round(max-i*(max-min)/4); return `<line x1="${pad}" y1="${y}" x2="${width-pad}" y2="${y}"/><text x="4" y="${y+4}">${val/10}억</text>`
  }).join("");
  svg.setAttribute("viewBox",`0 0 ${width} ${height}`);
  svg.innerHTML=`<g class="grid">${grid}</g><polyline class="line base" points="${points(a)}"/><polyline class="line compare" points="${points(b)}"/>`;
}
function renderRanking() {
  const max=Math.max(...regions.map(r=>jeonseData[r].price));
  $("#rankingList").innerHTML=[...regions].sort((a,b)=>jeonseData[b].price-jeonseData[a].price).map((r,i)=>`<div class="ranking-row"><b>${i+1}</b><span>${r}</span><div><i style="width:${jeonseData[r].price/max*100}%"></i></div><strong>${money(jeonseData[r].price)}</strong><em>+${jeonseData[r].rate}%</em></div>`).join("")
}
function renderDeals() {
  const keyword=$("#dealSearch").value.trim(),
  selected=[baseSelect.value,
  compareSelect.value],
  list=jeonseDeals.filter(d=>selected.includes(d[1])&&(!keyword||d[2].includes(keyword)));
  $("#dealTableBody").innerHTML=list.map(d=>`<tr><td>${d[0]}</td><td><b>${d[1]}</b></td><td>${d[2]}</td><td>${d[3]}㎡</td><td>${d[4]}층</td><td><strong>${money(d[5])}</strong></td><td><span class="contract-tag ${d[6]==='갱신'?'renew':''}">${d[6]}</span></td></tr>`).join("");
  $("#emptyDeals").hidden=list.length>0
}
function updateTime() {
  $("#updatedAt").textContent=new Date().toLocaleTimeString("ko-KR", {
    hour12:false
  })
}
$("#compareBtn").addEventListener("click",updateDashboard);
$("#dealSearch").addEventListener("input",renderDeals);
[$("#areaFilter"),
$("#periodFilter")].forEach(el=>el.addEventListener("change",updateDashboard));
renderRanking();
updateDashboard();
setInterval(updateTime,1000);
