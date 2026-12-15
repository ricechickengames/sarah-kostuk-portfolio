// Website editing has been retired. Never start or complete an OAuth exchange.
export function onRequest(){return new Response('Website editing is disabled.',{status:410,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Set-Cookie':'cms_oauth_state=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0'}})}
