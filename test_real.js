const OkmunjaClient = require('./src/api/okmunjaClient');
const AuthService = require('./src/services/authService');
require('dotenv').config();

/**
 * 실환경 E2E 테스트 스크립트
 */
async function runE2ETest() {
  console.log('--------------------------------------------------');
  console.log('🚀 오케이문자 실환경 E2E 테스트를 시작합니다.');
  console.log('--------------------------------------------------');

  // 1. 필요한 환경 변수 체크
  const { OKMUNJA_ID, OKMUNJA_PASS, SENDER_NUMBER } = process.env;
  if (!OKMUNJA_ID || !OKMUNJA_PASS || !SENDER_NUMBER) {
    console.error('❌ 에러: .env 파일에 OKMUNJA_ID, OKMUNJA_PASS, SENDER_NUMBER를 설정해야 합니다.');
    process.exit(1);
  }

  // 2. 서비스 초기화
  const smsProvider = new OkmunjaClient({
    id: OKMUNJA_ID,
    password: OKMUNJA_PASS,
    sender: SENDER_NUMBER
  });
  const authService = new AuthService({ smsProvider });

  // 3. 테스트 수신 번호 설정 (커맨드 라인 인자 혹은 수동 입력)
  const targetPhone = process.argv[2];
  if (!targetPhone) {
    console.log('💡 사용법: node test_real.js [수신번호]');
    console.log('예: node test_real.js 01012345678');
    process.exit(0);
  }

  try {
    // 4. 인증번호 발송 시뮬레이션
    console.log(`[Step 1] ${targetPhone} 번호로 인증번호 발송 중...`);
    const sendResult = await authService.sendVerificationSms(targetPhone);
    
    console.log('✅ 발송 결과:', sendResult.message);
    
    // 5. 발송 후 상태 출력 (잔액 등)
    // 참고: sendVerificationSms는 간소화된 결과를 리턴하므로, 
    // 실제 API 응답 상세(잔액)는 smsProvider.send의 리턴을 통해 확인 가능
    
    console.log('\n[알림] 인증번호가 정상적으로 발신되었습니다.');
    console.log('전송 성공 여부를 핸드폰에서 직접 확인해 주세요.');
    console.log('--------------------------------------------------');
    
  } catch (error) {
    console.log('--------------------------------------------------');
    console.error('❌ 테스트 실패!');
    console.error(`- 에러 코드: ${error.code || 'UNKNOWN'}`);
    console.error(`- 에러 메시지: ${error.message}`);
    if (error.raw) console.error(`- 상세 응답: ${error.raw}`);
    console.log('--------------------------------------------------');
  }
}

runE2ETest();
