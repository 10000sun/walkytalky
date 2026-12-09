// 카카오 도보 길찾기 API 중계 Lambda (Node.js 24, Function URL로 호출).
// 카카오 REST API 키를 앱이 아니라 Lambda 환경변수(KAKAO_REST_API_KEY)에만 둔다.
const KAKAO_WALK_URL = 'https://dapi.kakao.com/v2/routing/walk';
const COORD_PARAMS = ['start_x', 'start_y', 'end_x', 'end_y'];

export const handler = async (event) => {
  const query = event.queryStringParameters ?? {};
  const coords = COORD_PARAMS.map((key) => parseFloat(query[key]));
  if (!coords.every(Number.isFinite)) {
    return json(400, { status: 'BAD_REQUEST' });
  }

  const params = new URLSearchParams(
    COORD_PARAMS.map((key, i) => [key, String(coords[i])])
  );
  const response = await fetch(`${KAKAO_WALK_URL}?${params}`, {
    headers: { Authorization: `KakaoAK ${process.env.KAKAO_REST_API_KEY}` },
  });

  // 카카오 응답을 그대로 넘겨서 앱의 기존 파싱 코드를 그대로 쓴다.
  return {
    statusCode: response.status,
    headers: { 'content-type': 'application/json' },
    body: await response.text(),
  };
};

function json(statusCode, body) {
  return {
    statusCode,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  };
}
