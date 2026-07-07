집찾GO 시장동향 실제 API 연결 적용 방법
========================================

이 패키지는 집찾GO 시장동향 페이지에 국토교통부 실거래가 OpenAPI를 연결하기 위한 준비 코드입니다.

포함 파일
---------
1) server/server.js
   - 국토교통부 API를 대신 호출하는 Node 서버입니다.
   - API 키가 브라우저에 노출되지 않게 서버에서만 사용합니다.

2) server/.env.example
   - 공공데이터포털 인증키를 넣는 예시 파일입니다.

3) server/package.json
   - Node 서버 실행에 필요한 설정입니다.

4) static/js/market-api.js
   - trend.html 화면에 시장동향 데이터를 자동 표시하는 프론트 JS입니다.

5) trend_summary_replace.html
   - trend.html의 trend-summary 섹션 교체용 코드입니다.

6) trend_ai_panel_replace.html
   - trend.html의 AI 시장 분석 패널 교체용 코드입니다.

7) trend_script_add.txt
   - trend.html에 추가할 script 안내입니다.

8) market_data_panel_optional.html
   - 선택사항입니다. 실제 매매/전월세 예시 리스트를 화면에 보여주고 싶을 때 추가하세요.

9) trend_css_add_for_api.txt
   - market_data_panel_optional.html을 사용할 경우 trend.css 맨 아래에 추가하세요.


1단계. 공공데이터포털 인증키 준비
-------------------------------
공공데이터포털(data.go.kr)에 로그인한 뒤 아래 API를 활용신청하세요.

- 국토교통부_아파트 매매 실거래가 자료
- 국토교통부_아파트 전월세 실거래가 자료

활용신청 후 마이페이지에서 Encoding 인증키를 복사합니다.


2단계. 파일 복사
----------------
프로젝트 루트 기준으로 아래처럼 복사하세요.

/server/package.json
/server/server.js
/server/.env.example
/static/js/market-api.js

.env.example 파일은 .env로 이름을 바꾸세요.

/server/.env.example  →  /server/.env

그리고 .env 안의 MOLIT_SERVICE_KEY 값을 본인 인증키로 바꿉니다.


3단계. trend.html 수정
---------------------
1. 기존 <section class="trend-summary"> 전체를 trend_summary_replace.html 내용으로 교체합니다.
2. 기존 AI 시장 분석 패널을 trend_ai_panel_replace.html 내용으로 교체합니다.
3. trend.html 맨 아래에 아래 스크립트를 추가합니다.

<script src="/static/js/market-api.js"></script>
<script src="/static/js/common.js"></script>

이미 common.js가 있으면 market-api.js만 추가하세요.


4단계. 서버 실행
---------------
터미널에서 server 폴더로 이동 후 실행합니다.

cd server
npm install
npm start

브라우저에서 아래 주소로 확인하세요.

http://localhost:3000/templates/market/trend.html

API 테스트 주소:

http://localhost:3000/api/market/summary?region=41117&month=202606


5단계. 지역 변경
---------------
주소 뒤에 region과 month를 붙이면 다른 지역/월을 확인할 수 있습니다.

예시:
http://localhost:3000/templates/market/trend.html?region=41117&month=202606

주요 예시 코드:
41117 = 수원시 영통구, 광교 근처
41465 = 용인시 수지구
41135 = 성남시 분당구, 판교 근처
41590 = 화성시, 동탄 근처
11110 = 서울 종로구 테스트용


주의사항
--------
- 실제 서비스에서는 API 키를 HTML이나 JS에 직접 넣지 마세요.
- 반드시 server.js처럼 백엔드에서 API 키를 관리해야 합니다.
- 공공데이터포털 API는 응답 형식이나 상세 항목명이 바뀔 수 있으므로, 문제 발생 시 Swagger/기술문서를 확인하세요.
- API 키가 없거나 .env 설정이 안 되어 있으면 데모 데이터가 표시되도록 만들었습니다.
