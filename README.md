# SMS Authentication Module (Clean Code)

이 프로젝트는 보안성이 강화된 OTP 생성 및 [오케이문자](https://www.okmunja.co.kr/) 공식 API를 통한 문자 인증 기능을 제공하는 독립형 모듈입니다.

## 🚀 주요 특징
- **공식 API 준수**: 오케이문자의 HTTP POST (Form 데이터) 및 파이프(`|`) 응답 규격을 완벽히 지원.
- **보안성**: Node.js 내장 `crypto` 모듈을 사용하여 예측 불가능한 6자리 난수 생성.
- **확장성**: `SmsProvider` 추상 클래스를 상속받아 타사 API로의 교체가 용이한 구조.
- **지능형 전송**: 메시지 길이를 계산하여 SMS/LMS 엔드포인트를 자동으로 분기.

## 📂 파일 구조
- `src/api/okmunjaClient.js`: 오케이문자 공식 규격 기반 HTTP 클라이언트.
- `src/services/authService.js`: OTP 생성, 발송 및 검증 비즈니스 로직.
- `test_real.js`: 실환경 E2E 테스트 스크립트.

## 📦 설치 및 설정

### 1. 의존성 설치
```bash
npm install axios dotenv
```

### 2. 환경 변수 설정 (.env)
```bash
OKMUNJA_ID=your_id          # 오케이문자 회원 아이디
OKMUNJA_PASS=your_password  # 오케이문자 회원 패스워드
SENDER_NUMBER=01012345678   # 사전 등록된 발신번호
```

## 🛠 사용 방법 (Example)

```javascript
const OkmunjaClient = require('./src/api/okmunjaClient');
const AuthService = require('./src/services/authService');
require('dotenv').config();

const authService = new AuthService({
  smsProvider: new OkmunjaClient({
    id: process.env.OKMUNJA_ID,
    password: process.env.OKMUNJA_PASS,
    sender: process.env.SENDER_NUMBER
  })
});

// 인증번호 발송
await authService.sendVerificationSms('010-1234-5678');
```

## ✅ 실환경 테스트
```bash
node test_real.js [수신번호]
```

## ⚖️ 라이선스
MIT License
