(function () {
  const DEFAULT_REGION = '41117';
  const DEFAULT_MONTH = getDefaultMonth();

  function getDefaultMonth() {
    const today = new Date();
    today.setMonth(today.getMonth() - 1);
    return `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}`;
  }

  function buildDemoSummary(region = DEFAULT_REGION, month = DEFAULT_MONTH) {
    const normalizedRegion = String(region || DEFAULT_REGION);
    const normalizedMonth = String(month || DEFAULT_MONTH);
    const regionName = getRegionName(normalizedRegion);
    const saleAvg = 6500 + Number(normalizedRegion.slice(-2)) % 7 * 180;
    const jeonseAvg = 4200 + Number(normalizedRegion.slice(-2)) % 5 * 140;
    const tradeCount = 28 + Number(normalizedRegion.slice(-2)) % 9 * 3;
    const rentCount = 16 + Number(normalizedRegion.slice(-2)) % 7 * 2;
    const saleRate = 1.2 + ((Number(normalizedMonth.slice(-2)) % 5) * 0.3);
    const jeonseRate = 0.6 + ((Number(normalizedMonth.slice(-2)) % 4) * 0.2);
    const volumeRate = 3.2 + ((Number(normalizedRegion.slice(-2)) % 6) * 0.4);
    const rentVolumeRate = 2.1 + ((Number(normalizedRegion.slice(-2)) % 5) * 0.3);

    return {
      ok: true,
      source: 'demo',
      regionCode: normalizedRegion,
      regionName,
      dealYmd: normalizedMonth,
      prevYmd: getPrevMonth(normalizedMonth),
      saleStatus: '데모 기준',
      jeonseStatus: '데모 기준',
      volumeStatus: '데모 기준',
      hotRegion: regionName,
      saleAvg,
      saleChangeRate: saleRate,
      jeonseAvgDeposit: jeonseAvg,
      jeonseChangeRate: jeonseRate,
      tradeCount,
      tradeCountPrev: Math.max(1, tradeCount - 5),
      volumeChangeRate: volumeRate,
      rentCount,
      rentCountPrev: Math.max(1, rentCount - 3),
      rentVolumeChangeRate: rentVolumeRate,
      sampleTradeList: [
        { aptName: '데모 아파트', dong: '데모동', area: '84.98', floor: '15', amount: saleAvg },
        { aptName: '데모 단지', dong: '데모동', area: '59.95', floor: '7', amount: saleAvg - 400 }
      ],
      sampleRentList: [
        { aptName: '데모 전월세', dong: '데모동', area: '84.98', floor: '15', deposit: jeonseAvg, monthlyRent: 80 }
      ],
      saleText: 'GitHub Pages 환경에서는 데모 데이터로 표시됩니다. 로컬 서버가 열려 있으면 실제 실거래 데이터로 자동 전환됩니다.',
      jeonseText: 'GitHub Pages 환경에서는 데모 데이터로 표시됩니다. 로컬 서버가 열려 있으면 실제 실거래 데이터로 자동 전환됩니다.',
      volumeText: '데모 기반 거래량 흐름입니다.',
      aiText: `${regionName}의 매매·전월세·거래량 흐름을 데모 기준으로 빠르게 확인할 수 있습니다.`
    };
  }

  function getPrevMonth(month) {
    const year = Number(String(month).slice(0, 4));
    const mon = Number(String(month).slice(4, 6));
    const prev = new Date(year, mon - 2, 1);
    return `${prev.getFullYear()}${String(prev.getMonth() + 1).padStart(2, '0')}`;
  }

  function getRegionName(regionCode) {
    const map = {
      '11110': '서울 종로구',
      '41117': '수원 영통구 · 광교',
      '41465': '용인 수지구',
      '41135': '성남 분당구 · 판교',
      '41590': '화성시 · 동탄'
    };
    return map[regionCode] || `${regionCode} 지역`;
  }

  async function fetchSummary(region = DEFAULT_REGION, month = DEFAULT_MONTH) {
    const params = new URLSearchParams({ region, month });
    const candidates = [
      `/api/market/summary?${params}`,
      `http://localhost:3000/api/market/summary?${params}`
    ];

    for (const url of candidates) {
      try {
        const response = await fetch(url, { cache: 'no-store' });
        if (!response.ok) continue;
        const data = await response.json();
        if (data && data.ok) return data;
      } catch (error) {
        // Ignore and try the next fallback.
      }
    }

    return buildDemoSummary(region, month);
  }

  window.marketApi = {
    fetchSummary,
    buildDemoSummary
  };
})();
