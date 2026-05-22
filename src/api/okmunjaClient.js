const axios = require('axios');

/**
 * SMS 제공자를 위한 추상 베이스 클래스
 */
class SmsProvider {
  async send(to, message) {
    throw new Error('send() 메서드가 구현되지 않았습니다.');
  }
}

/**
 * 오케이문자(okmunja.co.kr) 공식 API 클라이언트
 * 규격: HTTP POST, application/x-www-form-urlencoded, Pipe(|) response
 */
class OkmunjaClient extends SmsProvider {
  /**
   * @param {Object} config
   * @param {string} config.id - 오케이문자 아이디 (remote_id)
   * @param {string} config.password - 오케이문자 패스워드 (remote_pass)
   * @param {string} config.sender - 사전 등록된 발신번호 (remote_callback)
   */
  constructor({ id, password, sender }) {
    super();
    this.id = id;
    this.password = password;
    this.sender = sender.replace(/[^0-9]/g, ''); // 숫자만 허용

    this.endpoints = {
      SMS: 'https://www.okmunja.co.kr/Remote/RemoteSms.html',
      LMS: 'https://www.okmunja.co.kr/Remote/RemoteMms.html'
    };
  }

  /**
   * 메시지 길이에 따라 SMS/LMS 엔드포인트 결정
   * @param {string} message 
   * @returns {string} Endpoint URL
   */
  _getEndpoint(message) {
    // 한글 2바이트 계산 (RFC 규격보다는 오케이문자 바이트 제한 기준)
    const byteLength = Buffer.byteLength(message, 'euc-kr'); 
    return byteLength > 90 ? this.endpoints.LMS : this.endpoints.SMS;
  }

  /**
   * 오케이문자 규격에 따른 문자 발송
   * @param {string} to - 수신자 번호
   * @param {string} message - 발송 메시지
   */
  async send(to, message) {
    const endpoint = this._getEndpoint(message);
    const receiver = to.replace(/[^0-9]/g, '');

    // Form Data 구성 (URLSearchParams 사용 시 자동으로 x-www-form-urlencoded 포맷팅)
    const params = new URLSearchParams();
    params.append('remote_id', this.id);
    params.append('remote_pass', this.password);
    params.append('remote_num', '1');
    params.append('remote_phone', receiver);
    params.append('remote_callback', this.sender);
    params.append('remote_msg', message); // Axios가 내부적으로 인코딩 처리

    try {
      const response = await axios.post(endpoint, params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        responseType: 'text' // 응답이 문자열이므로 text 형식으로 받음
      });

      return this._parseResponse(response.data);
    } catch (error) {
      this._handleError(error);
    }
  }

  /**
   * 응답 문자열 파싱 (key=value|key=value... 형태 대응)
   * @private
   */
  _parseResponse(data) {
    if (!data || typeof data !== 'string') {
      throw new Error('응답 데이터 형식이 올바르지 않습니다.');
    }

    // 파이프(|)로 분리하고 각 항목을 key=value 형태로 파싱
    const parts = data.split('|');
    const result = {};
    parts.forEach(part => {
      const [key, value] = part.split('=');
      if (key) result[key.trim()] = value ? value.trim() : '';
    });

    const code = result.code;
    const message = result.msg || '알 수 없는 응답';
    const balance = result.balance || result.etc1 || '0'; // balance 필드가 없으면 etc1 등 확인

    if (code === '0000') {
      return {
        success: true,
        code,
        message,
        balance: parseInt(balance, 10) || 0,
        raw: data
      };
    }

    // 실패 케이스
    throw {
      success: false,
      code: code || 'UNKNOWN',
      message: message,
      balance: parseInt(balance, 10) || 0,
      raw: data
    };
  }

  /**
   * HTTP 에러 핸들링
   * @private
   */
  _handleError(error) {
    if (error.success === false) throw error; // 이미 파싱된 비즈니스 에러

    console.error('[OkmunjaClient Network Error]:', error.message);
    throw {
      success: false,
      code: 'NETWORK_ERROR',
      message: '네트워크 연결 오류가 발생했습니다.',
      details: error.message
    };
  }
}

module.exports = OkmunjaClient;
