집찾GO 시장동향 상세페이지 footer 수정본

수정 내용
1. 상세페이지 8개에 /static/css/trend.css 연결 추가
2. market-detail.css 안에 있던 별도 footer 스타일 제거
3. 상세페이지 footer가 trend.html의 .trend-footer 디자인을 그대로 따라가도록 수정

덮어쓸 파일
/templates/market/sale.html
/templates/market/jeonse.html
/templates/market/volume.html
/templates/market/region.html
/templates/market/ai-report.html
/templates/market/rate.html
/templates/market/traffic.html
/templates/market/school.html
/static/css/market-detail.css

주의
기존 /static/css/trend.css 파일은 그대로 두면 됩니다.
상세페이지 footer는 trend.css의 footer 스타일을 불러와서 시장동향 화면과 같은 디자인으로 표시됩니다.
