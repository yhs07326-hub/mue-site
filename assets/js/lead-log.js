/*
 * 신청 기록 전송
 * 이름·연락처·이메일·선택값 등 폼 입력값은 보내지 않는다.
 */
(function () {
  var WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbxQjKMhY1CaJI6NoPRq9kDiY47Jf272Fo_5QD19ZPzGetCYhzQ/exec';
  var INGEST_KEY = '83d5eb25c29846e8813bbb32a60684770d68a21d3aeb4608a5e9d1abe039f7d0';
  var UTM_KEYS = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content'
  ];

  var sent = false;

  // 첫 방문 URL의 UTM을 같은 탭에서 유지한다.
  try {
    var incoming = new URLSearchParams(location.search);
    var hasUtm = UTM_KEYS.some(function (key) {
      return incoming.get(key);
    });

    if (hasUtm) {
      var savedUtm = new URLSearchParams();
      UTM_KEYS.forEach(function (key) {
        savedUtm.set(key, incoming.get(key) || '');
      });
      sessionStorage.setItem('lead_utm', savedUtm.toString());
    }
  } catch (error) {}

  function createEventId() {
    try {
      if (window.crypto && window.crypto.randomUUID) {
        return window.crypto.randomUUID();
      }
    } catch (error) {}

    return [
      Date.now(),
      Math.random().toString(36).slice(2),
      Math.random().toString(36).slice(2)
    ].join('-');
  }

  window.sendLeadLog = function () {
    if (sent) return;
    sent = true;

    try {
      var saved = new URLSearchParams(
        sessionStorage.getItem('lead_utm') || location.search
      );

      var params = new URLSearchParams();
      params.set('key', INGEST_KEY);
      params.set('page', location.pathname || '/');

      UTM_KEYS.forEach(function (key) {
        params.set(key, saved.get(key) || '');
      });

      params.set('event_id', createEventId());

      var url = WEBAPP_URL + '?' + params.toString();

      if (navigator.sendBeacon) {
        var accepted = navigator.sendBeacon(url);
        if (accepted) return;
      }

      fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true
      }).catch(function () {
        sent = false;
      });
    } catch (error) {
      sent = false;
    }
  };
})();
