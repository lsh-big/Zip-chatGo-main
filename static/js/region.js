const regionData= {
  "강남구": {
    price:248000,
    ratio:47.6,
    volume:428,
    transport:94,
    school:98,
    life:92,
    value:62,
    trend:[84,
    85,
    86,
    87,
    88,
    89,
    90,
    91,
    92,
    93,
    94,
    95]
  },
  "서초구": {
    price:231000,
    ratio:48.5,
    volume:351,
    transport:91,
    school:96,
    life:90,
    value:65,
    trend:[82,
    83,
    84,
    85,
    86,
    87,
    88,
    89,
    90,
    91,
    92,
    93]
  },
  "송파구": {
    price:176000,
    ratio:51.7,
    volume:512,
    transport:89,
    school:91,
    life:93,
    value:76,
    trend:[78,
    80,
    81,
    82,
    84,
    85,
    86,
    87,
    89,
    90,
    91,
    92]
  },
  "용산구": {
    price:205000,
    ratio:46.8,
    volume:196,
    transport:96,
    school:82,
    life:88,
    value:67,
    trend:[80,
    81,
    82,
    83,
    84,
    85,
    86,
    87,
    88,
    89,
    90,
    91]
  },
  "마포구": {
    price:142000,
    ratio:55.6,
    volume:287,
    transport:93,
    school:84,
    life:91,
    value:82,
    trend:[76,
    77,
    78,
    80,
    81,
    82,
    83,
    85,
    86,
    87,
    88,
    89]
  },
  "성동구": {
    price:158000,
    ratio:54.4,
    volume:264,
    transport:90,
    school:86,
    life:89,
    value:79,
    trend:[74,
    76,
    77,
    79,
    81,
    82,
    84,
    85,
    87,
    88,
    90,
    91]
  },
  "광진구": {
    price:126000,
    ratio:56.3,
    volume:218,
    transport:85,
    school:83,
    life:86,
    value:86,
    trend:[72,
    73,
    74,
    75,
    76,
    77,
    78,
    79,
    80,
    81,
    82,
    83]
  },
  "강동구": {
    price:119000,
    ratio:57.1,
    volume:394,
    transport:82,
    school:88,
    life:87,
    value:89,
    trend:[70,
    71,
    72,
    73,
    74,
    76,
    77,
    78,
    80,
    81,
    82,
    84]
  }
};
const $=s=>document.querySelector(s),baseEl=$("#baseRegion"),compareEl=$("#compareRegion"),regions=Object.keys(regionData);
regions.forEach(r=> {
  baseEl.add(new Option(r,r)); compareEl.add(new Option(r,r))
});
baseEl.value="마포구";
compareEl.value="송파구";
function money(v) {
  const e=Math.floor(v/10000),
  m=v%10000;
  return `${e}억${m?` $ {
    m.toLocaleString()
  }
  만원`:"원"}`
}
function score(d,priority) {
  const weights= {
    balanced:[.25,
    .25,
    .25,
    .25],
    transport:[.5,
    .18,
    .17,
    .15],
    school:[.18,
    .52,
    .15,
    .15],
    value:[.15,
    .15,
    .15,
    .55]
  }
  [priority];
  return Math.round(d.transport*weights[0]+d.school*weights[1]+d.life*weights[2]+d.value*weights[3])
}
function update() {
  const aName=baseEl.value,
  bName=compareEl.value,
  a=regionData[aName],
  b=regionData[bName],
  priority=$("#priorityFilter").value,
  ratio=$("#areaFilter").value==="59"?.73:$("#areaFilter").value==="114"?1.31:1,
  aScore=score(a,priority),
  bScore=score(b,priority);
  $("#averagePrice").textContent=money(Math.round(a.price*ratio));
  $("#priceCompare").textContent=`${bName}보다 ${Math.abs(a.price-b.price)/10000}억원 ${a.price>=b.price?"높음":"낮음"}`;
  $("#jeonseRatio").textContent=`${a.ratio}%`;
  $("#ratioCompare").textContent=`${bName} 대비 ${a.ratio>=b.ratio?"+":""}${(a.ratio-b.ratio).toFixed(1)}%p`;
  $("#tradeVolume").textContent=`${a.volume}건`;
  $("#volumeCompare").textContent=`${bName}보다 ${Math.abs(a.volume-b.volume)}건 ${a.volume>=b.volume?"많음":"적음"}`;
  $("#totalScore").textContent=`${aScore}점`;
  $("#scoreLabel").textContent=aScore>=88?"매우 추천":"추천 지역";
  ["baseLegend",
  "baseShort"].forEach(id=>$("#"+id).textContent=aName);
  ["compareLegend",
  "compareShort"].forEach(id=>$("#"+id).textContent=bName);
  $("#baseScore").textContent=`${aScore}점`;
  $("#compareScore").textContent=`${bScore}점`;
  const strengths=[['교통',
  a.transport,
  b.transport],
  ['학군',
  a.school,
  b.school],
  ['생활편의',
  a.life,
  b.life],
  ['가격 경쟁력',
  a.value,
  b.value]].sort((x,y)=>(y[1]-y[2])-(x[1]-x[2]));
  $("#regionInsight").textContent=`${aName}은 ${strengths[0][0]}에서 ${bName}보다 강점이 있습니다. ${bName}은 ${strengths[3][0]}을 중요하게 볼 때 함께 검토할 만합니다.`;
  renderChart(a.trend,b.trend);
  renderIndicators(aName,bName,a,b);
  renderTable();
  tick()
}
function renderChart(a,b) {
  const svg=$("#regionChart"),
  w=760,
  h=300,
  p=42,
  all=[...a,
  ...b],
  min=Math.min(...all)-5,
  max=Math.max(...all)+5,
  pts=arr=>arr.map((v,i)=>`${p+i*(w-p*2)/(arr.length-1)},${h-p-(v-min)/(max-min)*(h-p*2)}`).join(' ');
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  svg.innerHTML=`<g class="grid">${[0,1,2,3,4].map(i=>{const y=p+i*(h-p*2)/4;return `<line x1="${p}" y1="${y}" x2="${w-p}" y2="${y}"/><text x="8" y="${y+4}">$ {
    Math.round(max-i*(max-min)/4)
  }
  </text>`}).join('')}</g><polyline class="line base" points="${pts(a)}"/><polyline class="line compare" points="${pts(b)}"/>`
}
function renderIndicators(aName,bName,a,b) {
  const labels=[['교통 접근성',
  'transport',
  'ti-train'],
  ['학군 환경',
  'school',
  'ti-school'],
  ['생활 편의',
  'life',
  'ti-building-store'],
  ['가격 경쟁력',
  'value',
  'ti-coin']];
  $("#indicatorGrid").innerHTML=labels.map(([label,key,icon])=>`<article><div><i class="ti ${icon}"></i><strong>${label}</strong></div><p><span>${aName}</span><b>${a[key]}점</b></p><div class="dual-bar"><i style="width:${a[key]}%"></i></div><p><span>${bName}</span><b>${b[key]}점</b></p><div class="dual-bar compare"><i style="width:${b[key]}%"></i></div></article>`).join('')
}
function renderTable() {
  const q=$("#regionSearch").value.trim(),
  priority=$("#priorityFilter").value,
  list=regions.filter(r=>!q||r.includes(q));
  $("#regionTableBody").innerHTML=list.sort((a,b)=>score(regionData[b],priority)-score(regionData[a],priority)).map(r=> {
    const d=regionData[r]; return `<tr><td><b>${r}</b></td><td><strong>${money(d.price)}</strong></td><td>${d.ratio}%</td><td>${d.volume}건</td><td>${d.transport}점</td><td>${d.school}점</td><td><span class="score-chip">${score(d,priority)}점</span></td></tr>`
  }).join('');
  $("#emptyRegions").hidden=list.length>0
}
function tick() {
  $("#updatedAt").textContent=new Date().toLocaleTimeString('ko-KR', {
    hour12:false
  })
}
$("#compareBtn").addEventListener('click',update);
$("#regionSearch").addEventListener('input',renderTable);
[$("#areaFilter"),
$("#priorityFilter")].forEach(e=>e.addEventListener('change',update));
update();
setInterval(tick,1000);
