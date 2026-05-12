/**
 * SMS 제공자를 위한 추상 베이스 클래스 (인터페이스 역할)
 * 추후 다른 알림톡/SMS API로 교체 시 이 클래스를 상속받아 구현합니다.
 */
class SmsProvider {
  /**
   * 문자 발송 메서드
   * @param {string} to - 수신 번호
   * @param {string} message - 발송 메시지
   * @returns {Promise<any>}
   */
  async send(to, message) {
    throw new Error('send() 메서드가 구현되지 않았습니다.');
  }
}

/**
 * OK문자 API 전용 클라이언트
 * @extends SmsProvider
 */
const axios = require('axios');

class OkmunjaClient extends SmsProvider {
  /**
   * @param {Object} config - 설정 객체
   * @param {string} config.apiKey - OK문자 API 키
   * @param {string} config.sender - 발신 번호
   * @param {string} [config.baseUrl='https://api.okmunja.co.kr'] - API 기본 URL (가칭)
   */
  constructor({ apiKey, sender, baseUrl = 'https://api.okmunja.co.kr' }) {
    super();
    this.apiKey = apiKey;
    this.sender = sender;
    this.client = axios.create({
      baseURL: baseUrl,
      timeout: 5000,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    // SMS 단가 설정 (CRM 비용.xlsx 참고: 7.6원)
    this.unitPrice = 7.6;
  }

  /**
   * OK문자 API를 통한 SMS 발송
   * @param {string} to - 수신 번호
   * @param {string} message - 발송 메시지
   * @returns {Promise<Object>} API 응답 데이터
   */
  async send(to, message) {
    try {
      // 실제 OK문자 API 스펙에 맞춰 필드명 조정 필요 (가상의 스펙 기반)
      const response = await this.client.post('/v1/send/sms', {
        sender: this.sender,
        receiver: to,
        content: message,
        type: 'SMS', // 단문 메시지
        price: this.unitPrice // 참고용 단가 정보 포함 가능
      });

      return {
        success: true,
        messageId: response.data?.id || 'unknown',
        raw: response.data
      };
    } catch (error) {
      this._handleError(error);
    }
  }

  /**
   * 에러 핸들링 내부 메서드
   * @private
   */
  _handleError(error) {
    const errorResponse = error.response?.data;
    console.error('[OkmunjaClient Error]:', errorResponse || error.message);
    
    throw {
      success: false,
      status: error.response?.status || 500,
      message: errorResponse?.message || 'SMS 발송 중 오류가 발생했습니다.',
      details: errorResponse
    };
  }
}

module.exports = OkmunjaClient;
