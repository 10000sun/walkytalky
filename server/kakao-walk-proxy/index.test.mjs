// 실행: node --test server/kakao-walk-proxy/index.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handler } from './index.mjs';

const okQuery = { start_x: '127.0', start_y: '37.5', end_x: '127.0', end_y: '37.51' };

test('좌표가 빠지거나 숫자가 아니면 카카오를 호출하지 않고 400', async () => {
  globalThis.fetch = () => assert.fail('호출되면 안 됨');
  assert.equal((await handler({})).statusCode, 400);
  assert.equal((await handler({ queryStringParameters: { ...okQuery, end_y: 'abc' } })).statusCode, 400);
});

test('카카오에 키를 붙여 호출하고 응답을 그대로 돌려준다', async () => {
  process.env.KAKAO_REST_API_KEY = 'test-key';
  let called;
  globalThis.fetch = async (url, init) => {
    called = { url, init };
    return new Response('{"status":"OK"}', { status: 200 });
  };
  const res = await handler({ queryStringParameters: okQuery });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body, '{"status":"OK"}');
  assert.equal(called.init.headers.Authorization, 'KakaoAK test-key');
  assert.match(called.url, /start_x=127&start_y=37\.5&end_x=127&end_y=37\.51$/);
});
