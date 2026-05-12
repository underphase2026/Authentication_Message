# SMS Authentication Module (Clean Code)

이 프로젝트는 보안성이 강화된 OTP 생성 및 [OK문자](https://www.okmunja.co.kr/) API를 통한 문자 인증 기능을 제공하는 독립형 모듈입니다. 클린 코드 원칙을 준수하며, 추후 다른 SMS 제공자로의 확장이 용이하도록 설계되었습니다.

## 🚀 주요 특징
- **보안성**: Node.js 내장 `crypto` 모듈을 사용하여 예측 불가능한 6자리 난수 생성.
- **확장성**: `SmsProvider` 추상 클래스를 상속받아 OK문자 외 다른 제공자(알림톡 등)로 쉽게 교체 가능.
- **단가 관리**: CRM 비용 데이터를 기반으로 SMS 단가(7.6원)를 기본값으로 설정.
- **유지보수성**: JSDoc을 통한 상세한 API 문서화 및 관심사 분리.

## 📂 파일 구조
- `src/api/okmunjaClient.js`: OK문자 API와 통신하는 전용 HTTP 클라이언트.
- `src/services/authService.js`: OTP 생성, 발송 및 검증 비즈니스 로직.
- `.env.example`: 환경 변수 설정 템플릿.

## 📦 설치 및 설정

### 1. 의존성 설치
이 모듈을 사용하기 위해서는 다음 라이브러리가 필요합니다:
```bash
npm install axios dotenv
```

### 2. 환경 변수 설정
`.env.example` 파일을 `.env`로 복사한 후 실제 API 키와 발신 번호를 입력하십시오.
```bash
cp .env.example .env
```

## 🛠 사용 방법 (Example)

```javascript
const OkmunjaClient = require('./src/api/okmunjaClient');
const AuthService = require('./src/services/authService');
require('dotenv').config();

// 1. 클라이언트 초기화
const smsProvider = new OkmunjaClient({
  apiKey: process.env.OKMUNJA_API_KEY,
  sender: process.env.SENDER_NUMBER
});

// 2. 서비스 초기화 (의존성 주입)
const authService = new AuthService({ smsProvider });

// 3. 인증번호 발송
async function startAuth(phone) {
  try {
    const result = await authService.sendVerificationSms(phone);
    console.log(result.message); // "인증번호가 발송되었습니다."
  } catch (error) {
    console.error("발송 실패:", error.message);
  }
}

// 4. 인증번호 검증
function checkAuth(phone, code) {
  const result = authService.verifyOtp(phone, code);
  if (result.success) {
    console.log("인증 성공!");
  } else {
    console.log("인증 실패:", result.message);
  }
}
```

## 📄 API Documentation (JSDoc)

모든 함수는 JSDoc으로 문서화되어 있어 IDE에서 인텔리센스 지원을 받을 수 있습니다.

### AuthService
- `generateOtp()`: 보안성 높은 6자리 OTP를 생성합니다.
- `sendVerificationSms(phoneNumber)`: OTP를 생성하고 선택된 공급자를 통해 전송합니다.
- `verifyOtp(phoneNumber, inputOtp)`: 입력된 번호를 저장된 값과 비교(만료 시간 체크 포함)합니다.

### OkmunjaClient
- `send(to, message)`: OK문자 REST API를 통해 실제 문자를 발송합니다.
- `unitPrice`: SMS 발송 단가 (기본값: 7.6원).

## ⚖️ 라이선스
MIT License
