# 📝 문자 인증 모듈 구동 가이드 (Quick Reference)

이 문서는 모듈을 실제 운영 환경에서 구동하기 위한 준비물과 절차를 요약한 메모입니다.

## 1. 🛠 준비물
실제 문자 발송을 위해 다음 정보가 반드시 필요합니다.

- **OK문자 API KEY**: [OK문자](https://www.okmunja.co.kr/) 사이트에서 'URL 연동 서비스' 신청 후 발급.
- **인증된 발신 번호**: OK문자 사이트에 등록된 발신용 전화번호.
- **Node.js 환경**: Node.js 16버전 이상 권장.

## 2. 🚀 실행 순서

### Step 1: 의존성 설치
프로젝트 루트에서 다음 명령어를 실행합니다.
```bash
npm install axios dotenv
```

### Step 2: 환경 변수 설정
`.env.example` 파일을 복사하여 `.env` 파일을 생성하고 정보를 입력합니다.
```bash
cp .env.example .env
# .env 파일을 열어 실제 API_KEY와 SENDER_NUMBER를 입력하세요.
```

### Step 3: 모듈 통합 및 사용
`AuthService`에 `OkmunjaClient`를 주입하여 사용합니다.

```javascript
const OkmunjaClient = require('./src/api/okmunjaClient');
const AuthService = require('./src/services/authService');

// 인스턴스화
const smsProvider = new OkmunjaClient({
  apiKey: process.env.OKMUNJA_API_KEY,
  sender: process.env.SENDER_NUMBER
});
const authService = new AuthService({ smsProvider });

// 인증번호 발송 요청
await authService.sendVerificationSms('01012345678');

// 사용자 입력값 검증 (inputCode는 사용자가 입력한 6자리)
const result = authService.verifyOtp('01012345678', inputCode);
```

## 3. 💡 참고 사항
- **단가**: SMS 기준 약 **7.6원**(CRM 비용 데이터 기준)이 차감됩니다.
- **보안**: `.env` 파일은 절대 GitHub에 올리지 마십시오. (이미 `.gitignore`에 포함되어 있습니다.)
- **테스트**: 실제 발송 전 `node test_demo.js`를 통해 로직의 정상 작동 여부를 먼저 확인하는 것을 권장합니다.
