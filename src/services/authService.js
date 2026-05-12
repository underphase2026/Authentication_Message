const crypto = require('crypto');

/**
 * 인증 관련 비즈니스 로직을 처리하는 서비스
 * 보안 난수 생성, SMS 발송 요청, OTP 검증 등을 담당합니다.
 */
class AuthService {
  /**
   * @param {Object} providers - SMS 제공자 객체
   * @param {import('../api/okmunjaClient')} providers.smsProvider - SMS 발송을 담당할 제공자 인스턴스
   */
  constructor({ smsProvider }) {
    this.smsProvider = smsProvider;
    
    // 운영 환경에서는 Redis 등을 사용해야 하지만, 모듈의 완결성을 위해 인메모리 저장소 사용 (예시)
    this.otpStore = new Map();
    this.OTP_EXPIRY_MS = 3 * 60 * 1000; // 3분 만료
  }

  /**
   * 보안성이 보장된 6자리 OTP 생성
   * crypto.randomInt를 사용하여 예측 불가능한 난수를 생성합니다.
   * @returns {string} 6자리 숫자 문자열
   */
  generateOtp() {
    // 000000 ~ 999999 범위의 난수 생성 및 좌측 0 채움
    return crypto.randomInt(0, 1000000).toString().padStart(6, '0');
  }

  /**
   * 인증 번호를 생성하고 SMS로 발송합니다.
   * @param {string} phoneNumber - 수신자 전화번호
   * @returns {Promise<Object>} 결과 객체
   */
  async sendVerificationSms(phoneNumber) {
    const otp = this.generateOtp();
    const message = `[Underphase] 인증번호는 [${otp}] 입니다. 3분 내에 입력해 주세요.`;

    try {
      const result = await this.smsProvider.send(phoneNumber, message);
      
      if (result.success) {
        // 성공 시 인증번호 저장 (전화번호를 키로 사용)
        this.otpStore.set(phoneNumber, {
          otp,
          expiresAt: Date.now() + this.OTP_EXPIRY_MS
        });

        return {
          success: true,
          message: '인증번호가 발송되었습니다.'
        };
      }
      
      return result;
    } catch (error) {
      console.error('[AuthService Error]:', error.message);
      throw error;
    }
  }

  /**
   * 사용자가 입력한 인증 번호를 검증합니다.
   * @param {string} phoneNumber - 사용자 전화번호
   * @param {string} inputOtp - 사용자가 입력한 OTP
   * @returns {Object} 검증 결과
   */
  verifyOtp(phoneNumber, inputOtp) {
    const record = this.otpStore.get(phoneNumber);

    if (!record) {
      return { success: false, message: '인증 정보가 존재하지 않습니다.' };
    }

    if (Date.now() > record.expiresAt) {
      this.otpStore.delete(phoneNumber);
      return { success: false, message: '인증 번호가 만료되었습니다.' };
    }

    if (record.otp === inputOtp) {
      this.otpStore.delete(phoneNumber); // 인증 성공 후 삭제
      return { success: true, message: '인증에 성공하였습니다.' };
    }

    return { success: false, message: '인증 번호가 일치하지 않습니다.' };
  }
}

module.exports = AuthService;
