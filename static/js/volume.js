const volumeData= {
  "강남구": {
    sale:428,
    jeonse:563,
    rate:12.4,
    trend:[310,
    328,
    345,
    332,
    361,
    379,
    388,
    402,
    395,
    414,
    421,
    428]
  },
  "서초구": {
    sale:351,
    jeonse:442,
    rate:8.7,
    trend:[290,
    302,
    311,
    305,
    318,
    325,
    330,
    338,
    341,
    344,
    348,
    351]
  },
  "송파구": {
    sale:512,
    jeonse:685,
    rate:18.2,
    trend:[350,
    369,
    388,
    401,
    419,
    435,
    447,
    462,
    478,
    486,
    501,
    512]
  },
  "용산구": {
    sale:196,
    jeonse:277,
    rate:5.1,
    trend:[164,
    170,
    168,
    174,
    178,
    181,
    184,
    186,
    190,
    188,
    193,
    196]
  },
  "마포구": {
    sale:287,
    jeonse:398,
    rate:9.8,
    trend:[225,
    231,
    240,
    247,
    252,
    259,
    266,
    271,
    275,
    279,
    284,
    287]
  },
  "성동구": {
    sale:264,
    jeonse:371,
    rate:14.1,
    trend:[188,
    196,
    205,
    213,
    221,
    228,
    236,
    241,
    247,
    253,
    259,
    264]
  },
  "광진구": {
    sale:218,
    jeonse:314,
    rate:6.4,
    trend:[180,
    184,
    188,
    190,
    196,
    199,
    202,
    205,
    209,
    211,
    215,
    218]
  },
  "강동구": {
    sale:394,
    jeonse:527,
    rate:15.6,
    trend:[275,
    289,
    301,
    315,
    326,
    338,
    347,
    359,
    368,
    377,
    386,
    394]
  }
};
const volumeDeals=[["07.08",
"강남구",
"래미안 대치팰리스",
"매매",
84,
"27억 3,000만원"],
["07.08",
"송파구",
"잠실엘스",
"전세",
84,
"12억 8,000만원"],
["07.07",
"서초구",
"반포자이",
"매매",
84,
"28억 6,000만원"],
["07.07",
"마포구",
"마포래미안푸르지오",
"전세",
84,
"8억 9,000만원"],
["07.06",
"성동구",
"서울숲리버뷰자이",
"매매",
84,
"18억 9,000만원"],
["07.06",
"용산구",
"한가람",
"전세",
84,
"9억 8,000만원"],
["07.05",
"광진구",
"광장힐스테이트",
"매매",
84,
"14억 8,000만원"],
["07.05",
"강동구",
"고덕그라시움",
"전세",
84,
"7억 6,000만원"]];
const $=s=>document.querySelector(s),regionEl=$("#baseRegion"),regions=Object.keys(volumeData);
regions.forEach(r=>regionEl.add(new Option(r,r)));
regionEl.value="송파구";
function currentValue(r) {
  return volumeData[r][$("#tradeType").value]
}
function update() {
  const r=regionEl.value,
  d=volumeData[r],
  value=currentValue(r),
  sorted=[...regions].sort((a,b)=>currentValue(b)-currentValue(a)),
  rank=sorted.indexOf(r)+1,
  score=Math.min(99,Math.round(50+d.rate*2.2));
  $("#totalVolume").textContent=`${value.toLocaleString()}건`;
  $("#volumeRate").innerHTML=`<span class="up">▲ ${d.rate}%</span> 전월 대비`;
  $("#dailyAverage").textContent=`${(value/30).toFixed(1)}건`;
  $("#activityIndex").textContent=`${score}점`;
  $("#activityText").textContent=score>=80?"거래 매우 활발":"거래 회복 구간";
  $("#regionRank").textContent=`${rank}위`;
  $("#signalScore").textContent=score;
  $("#signalLabel").textContent=score>=80?"활발":"보통 이상";
  $("#chartLegend").textContent=`${r} ${$("#tradeType").selectedOptions[0].text}`;
  $("#volumeInsight").textContent=`${r}의 이번 달 거래량은 ${value}건으로 전월보다 ${d.rate}% 증가했습니다. 주요 지역 중 ${rank}번째로 거래가 활발합니다.`;
  renderChart(d.trend.map(v=>$("#tradeType").value==="jeonse"?Math.round(v*1.3):v),Number($("#periodFilter").value));
  renderRanking();
  renderDeals();
  tick()
}
function renderChart(source,count) {
  const svg=$("#volumeChart"),
  w=760,
  h=300,
  p=42,
  arr=Array.from( {
    length:count
  },(_,i)=>source[(i+source.length-count%source.length)%source.length]),
  max=Math.max(...arr)*1.15,
  bar=(w-p*2)/arr.length;
  svg.setAttribute("viewBox",`0 0 ${w} ${h}`);
  svg.innerHTML=`<g class="grid">${[0,1,2,3,4].map(i=>`<line x1="${p}" y1="${p+i*(h-p*2)/4}" x2="${w-p}" y2="${p+i*(h-p*2)/4}"/><text x="5" y="${p+i*(h-p*2)/4+4}">$ {
    Math.round(max-i*max/4)
  }
  건</text>`).join("")}</g><g class="volume-bars">${arr.map((v,i)=>{const bh=v/max*(h-p*2);return `<rect x="${p+i*bar+3}" y="${h-p-bh}" width="${Math.max(5,bar-6)}" height="${bh}" rx="5"/>`}).join("")}</g>`
}
function renderRanking() {
  const sorted=[...regions].sort((a,b)=>currentValue(b)-currentValue(a)),
  max=currentValue(sorted[0]);
  $("#rankingList").innerHTML=sorted.map((r,i)=>`<div class="ranking-row"><b>${i+1}</b><span>${r}</span><div><i style="width:${currentValue(r)/max*100}%"></i></div><strong>${currentValue(r).toLocaleString()}건</strong><em>+${volumeData[r].rate}%</em></div>`).join("")
}
function renderDeals() {
  const q=$("#dealSearch").value.trim(),
  type=$("#tradeType").value==="sale"?"매매":"전세",
  list=volumeDeals.filter(d=>d[1]===regionEl.value&&d[3]===type&&(!q||d[2].includes(q)));
  $("#dealTableBody").innerHTML=list.map(d=>`<tr><td>${d[0]}</td><td><b>${d[1]}</b></td><td>${d[2]}</td><td>${d[3]}</td><td>${d[4]}㎡</td><td><strong>${d[5]}</strong></td><td><span class="contract-tag">신고 완료</span></td></tr>`).join("");
  $("#emptyDeals").hidden=list.length>0
}
function tick() {
  $("#updatedAt").textContent=new Date().toLocaleTimeString("ko-KR", {
    hour12:false
  })
}
$("#compareBtn").addEventListener("click",update);
$("#dealSearch").addEventListener("input",renderDeals);
[$("#tradeType"),
$("#periodFilter"),
$("#areaFilter")].forEach(e=>e.addEventListener("change",update));
update();
setInterval(tick,1000);
