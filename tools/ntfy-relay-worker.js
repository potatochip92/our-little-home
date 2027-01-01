/* Cloudflare Worker: '행복한 우리집' 불러내기 알림 중계
   ntfy.sh가 2026-12-16부터 웹페이지에서 직접 보내는 알림을 막아서, 이 Worker가 대신 보내 줌.
   - 우리 사이트(potatochip92.github.io)에서 온 요청만 받음
   - 우리 알림 주소(olh-로 시작)만 보냄, 제목·내용 길이 제한 */
const ALLOW_ORIGIN = 'https://potatochip92.github.io';
const cors = { 'Access-Control-Allow-Origin': ALLOW_ORIGIN, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
export default {
  async fetch(req) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST' || req.headers.get('Origin') !== ALLOW_ORIGIN) return new Response('no', { status: 403, headers: cors });
    let m; try { m = await req.json(); } catch (e) { return new Response('bad', { status: 400, headers: cors }); }
    if (typeof m.topic !== 'string' || !/^olh-[0-9a-f]{22}$/.test(m.topic)) return new Response('bad topic', { status: 400, headers: cors });
    const out = { topic: m.topic, title: String(m.title || '').slice(0, 80), message: String(m.message || '').slice(0, 300),
      tags: Array.isArray(m.tags) ? m.tags.slice(0, 4).map(String) : [], priority: Math.min(5, Math.max(1, +m.priority || 3)),
      click: typeof m.click === 'string' && m.click.startsWith(ALLOW_ORIGIN) ? m.click : undefined };
    let r, txt = '';
    for (let i = 0; i < 2; i++) { r = await fetch('https://ntfy.sh/', { method: 'POST', headers: { 'Content-Type': 'application/json', 'User-Agent': 'olh-relay/1.1' }, body: JSON.stringify(out) }); if (r.ok) break; txt = (await r.text().catch(() => '')).slice(0, 60); if (r.status < 500) break; await new Promise(res => setTimeout(res, 800)); }
    return new Response(r.ok ? 'ok' : 'ntfy ' + r.status + (txt ? ' ' + txt : ''), { status: r.ok ? 200 : 502, headers: cors });   /* 실패하면 ntfy가 준 이유를 그대로 돌려줌 */
  }
};
