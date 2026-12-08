<p align="center">
  <img src="./src/assets/img/common/character/character_moli.svg" width="116" alt="iSOL 캐릭터 몰리">
</p>
<h1 align="center">iSOL 보호자 웹</h1>
<p align="center">아이의 선택을 함께 살펴보고, 우리 가족의 돈 약속을 지켜요.</p>
<p align="center">
  <a href="https://sinhan-isol.site/parent/"><strong>보호자 데모 열기</strong></a> ·
  <a href="#화면으로-보는-기능">화면으로 보는 기능</a> ·
  <a href="https://github.com/ii-sol/frontend">자녀 웹</a> ·
  <a href="https://github.com/ii-sol/isol-backend">백엔드</a> ·
  <a href="https://github.com/ii-sol/isol-backend/tree/develop/isol/ops/e2e">검증 가이드</a>
</p>

## 화면으로 보는 기능

아래 화면은 테스트용 가족 계정으로 직접 실행한 데모입니다. 보호자 홈의 계좌번호는 일부 가렸습니다. 화면을 누르면 크게 볼 수 있어요.

### 홈에서 새 요청 확인

알림이나 홈의 `확인할 요청`에서 자녀가 보낸 요청을 열어요. 여러 자녀와 연결된 보호자는 홈에서 누구의 기록을 볼지 바꿀 수 있어요.

[![보호자 홈의 계좌 잔액 500만 원과 자녀의 새 미션 요청](docs/demo/guardian-home.webp)](docs/demo/guardian-home.webp)

### 가족에게 돈 보내기

`돈 보내기`에서 연결된 자녀를 바로 고를 수 있어요. 금액과 받는 사람을 확인해서 보내고, 결과는 계좌 입출금 내역에서 다시 봐요.

[![연결된 자녀를 받는 사람으로 고르는 돈 보내기 화면](docs/demo/family-transfer.webp)](docs/demo/family-transfer.webp)

### 용돈 요청 처리와 정기 지급

자녀가 입력한 용돈의 이유와 금액을 보고 지급하거나 거절해요. 정기 용돈을 등록하면 약정별 지급 회차와 내역을 볼 수 있어요.

[![자녀의 용돈 요청 카드와 정기 용돈 등록·지급 내역 메뉴](docs/demo/allowance-management.webp)](docs/demo/allowance-management.webp)

### 미션 완료와 보상 지급

미션을 직접 보내거나 자녀의 제안을 받아요. 자녀가 완료를 요청하면 미션을 확인하고, 보상 지급 결과와 입출금 내역을 확인해요.

[![보상 지급 완료 상태와 입출금 내역 버튼이 있는 모바일 미션 상세](docs/demo/mission-reward-mobile.webp)](docs/demo/mission-reward-mobile.webp)

### 대출 조건 검토와 상환 일정

신청 금액·기간·금리를 검토하고 승인 여부를 결정해요. 지급 뒤에는 남은 원금과 회차별 상환 예정액을 보고 해당 날짜의 캘린더를 열 수 있어요.

[![대출 승인 정보와 지급 완료, 남은 원금, 회차별 상환 일정](docs/demo/loan-repayment.webp)](docs/demo/loan-repayment.webp)

### 모의투자 계좌 함께 보기

자녀의 첫 모의 매수 요청을 검토하고, 원화·달러 주문 가능액과 보유 종목을 확인해요. `시장 탐색`에서 국내·미국 종목의 시세도 볼 수 있어요.

[![보호자가 보는 자녀의 원화·달러 모의투자 계좌, 승인 대기, 보유 종목](docs/demo/paper-investing.webp)](docs/demo/paper-investing.webp)

### 날짜별 돈 기록 확인

돈 캘린더에서 날짜와 유형을 고르면 용돈, 대출·상환, 모의투자 내역을 확인할 수 있어요. 공유 저축 목표에서는 자녀가 공유한 목표의 진행률을 봐요.

[![돈 캘린더에서 선택한 날짜의 국내·미국 모의 거래와 환전 기록](docs/demo/money-calendar.webp)](docs/demo/money-calendar.webp)

## 자녀의 금융 연습에 함께하기

iSOL의 보호자 화면은 아이가 보내는 요청의 이유와 금액을 확인하는 곳입니다. 보호자가 먼저 미션과 정기 용돈을 제안할 수도 있습니다. 공유된 저축 목표, 생활 계좌와 돈 캘린더로 약속이 어떻게 이어지는지 함께 봅니다.

| 화면 | 할 수 있는 일 |
| --- | --- |
| 홈 · 알림 | 자녀를 선택하고, 용돈·미션·대출·모의투자 알림에서 요청 상세 열기 |
| 생활 계좌 | 500만원의 교육용 가입 지원금과 입출금 기록 확인, 연결된 가족에게 송금 |
| 용돈 관리 | 요청 이유와 금액을 보고 지급 여부 결정, 정기 용돈 약정과 지급 회차 확인 |
| 미션 관리 | 미션을 보내거나 수락하고, 완료 확인 뒤 보상 지급 상태 확인 |
| 대출 관리 | 자녀별 한도와 금리를 설정하고, 신청과 지급·상환 기록 확인 |
| 함께 보는 기록 | 공유 저축 목표의 진행률과 돈 캘린더 확인, 국내·미국 모의투자 시세와 자녀의 첫 매수 조건 검토 |

## 화면에서 해결한 문제

- **요청이 들어온 곳에서 처리하기**가 가능합니다. 알림에서 미션·용돈·대출 등의 상세 화면으로 이동하고, 선택한 자녀의 상태를 확인합니다. [알림과 역할별 경로](src/router/main-router.jsx)
- **승인 결과 확인하기**는 미션 완료와 보상 지급 상태를 보여 줍니다. 보상 지급이 진행 중이면 상태를 새로고침할 수 있고, 잔액이 부족하면 같은 미션에서 지급을 다시 요청할 수 있습니다. [미션 관리 화면](src/pages/Mission)
- **송금과 모의 매수 검토하기**에서 금액과 함께 수취 가족의 가려진 계좌번호 또는 주문 가격 조건을 확인합니다. 송금 결과는 계좌 입출금 내역에서 다시 볼 수 있습니다. [계좌 화면](src/pages/Account) · [모의투자 화면](src/pages/Investment)

## 로컬에서 실행하기

React, Vite, React Router, Redux Toolkit과 Styled Components를 사용합니다. 차트는 Lightweight Charts로 그립니다. 두 역할을 함께 사용하려면 백엔드 가이드의 통합 환경을 먼저 준비합니다. [백엔드 실행 가이드](https://github.com/ii-sol/isol-backend#로컬에서-실행하기)

```sh
npm ci
VITE_API_BASE_URL=http://localhost:41810/api/parent VITE_OTHER_APP_URL=http://localhost:5173 \
  npm run dev -- --port 5174 --strictPort
```

`http://localhost:5174`에서 보호자 웹을 엽니다. 보호자 API를 직접 띄운 경우 기본 API 주소는 `http://localhost:8081/api`입니다. 통합 배포는 `/parent/` 아래에 배치합니다.

```sh
npm run lint
VITE_API_BASE_URL=/api/parent VITE_OTHER_APP_URL=/child/ npm run build -- --base=/parent/
```

자녀를 선택하면 라우터가 현재 선택에 맞는 경로를 엽니다. 주요 흐름은 같은 브라우저의 양쪽 역할, 요청 처리와 지급 단계, 모바일부터 데스크톱 화면까지 이어서 검증합니다. [자녀 선택 라우터](src/router/ChildScope.jsx) · [화면·업무 검증 가이드](https://github.com/ii-sol/isol-backend/tree/develop/isol/ops/e2e)

## 만든 사람들

신한투자증권 프로디지털 아카데미 3기 1조 · 김현수, 김미래, 박예린, 박지민, 양은수, 정우성. [원 프로젝트 역할 분담](https://github.com/ii-sol/isol-backend#원-프로젝트-팀)
