import { NextRequest, NextResponse } from 'next/server';
import { isMaintenanceExempt } from './services/maintenance';

const allowedOrigins = new Set([
  'https://fazag.edu.br',
  'https://matriculas.fazag.edu.br',
  'https://motivabolsas.com.br',
]);

const allowedMethods = 'GET, DELETE, PATCH, POST, PUT, OPTIONS';
const defaultAllowedHeaders =
  'Origin, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization';

function setCorsHeaders(request: NextRequest, response: NextResponse) {
  const origin = request.headers.get('origin');

  if (!origin || !allowedOrigins.has(origin)) {
    return;
  }

  response.headers.set('Access-Control-Allow-Origin', origin);
  response.headers.set('Access-Control-Allow-Credentials', 'true');
  response.headers.set('Access-Control-Allow-Methods', allowedMethods);
  response.headers.set(
    'Access-Control-Allow-Headers',
    request.headers.get('access-control-request-headers') ?? defaultAllowedHeaders
  );
  response.headers.set('Access-Control-Max-Age', '86400');
  response.headers.append('Vary', 'Origin');
}

// O middleware Edge consulta a API porque o Prisma precisa do runtime Node.js.
async function isMaintenanceEnabled(request: NextRequest) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(new URL('/api/maintenance', request.url), {
      cache: 'no-store',
      signal: controller.signal,
    });
    if (response.ok) {
      const { enabled } = await response.json();
      if (typeof enabled === 'boolean') return enabled;
    }
    console.error('Resposta inválida ao consultar a manutenção', response.status);
  } catch (error) {
    console.error('Falha ao consultar a manutenção', error);
  } finally {
    clearTimeout(timeout);
  }
  // Não exponha as páginas públicas sem confirmar que o site foi reaberto.
  return true;
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname.replace(/\/$/, '');

  if (pathname !== '/api' && !pathname.startsWith('/api/')) {
    if (!isMaintenanceExempt(pathname) && await isMaintenanceEnabled(request)) {
      return NextResponse.rewrite(new URL('/manutencao', request.url));
    }

    return NextResponse.next();
  }

  const origin = request.headers.get('origin');

  if (request.method === 'OPTIONS') {
    if (!origin || !allowedOrigins.has(origin)) {
      return new NextResponse(null, { status: 403 });
    }

    // Next.js 13.4 can incorrectly continue routing an empty 204 response and
    // turn it into a 404. A 200 response is equally valid for CORS preflights.
    const response = new NextResponse(null, { status: 200 });
    setCorsHeaders(request, response);
    return response;
  }

  const response = NextResponse.next();
  setCorsHeaders(request, response);
  return response;
}

export const config = {
  matcher: ['/api/:path*', '/((?!api(?:/|$)|_next(?:/|$)|images(?:/|$)|static(?:/|$)|favicon\\.png$).*)'],
};
