import { findNaverPlaces } from '@/features/post-create/api/naverPlaces.server';

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  if (params.get('diagnostics') === '1') {
    return Response.json(
      {
        clientIdConfigured: Boolean(process.env.EXPO_PUBLIC_NAVER_SEARCH_CLIENT_ID?.trim()),
        clientSecretConfigured: Boolean(process.env.EXPO_PUBLIC_NAVER_SEARCH_CLIENT_SECRET?.trim()),
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  }
  const query = params.get('query')?.trim();
  if (!query || query.length > 100)
    return Response.json({ message: '검색어를 1~100자로 입력해 주세요.' }, { status: 400 });
  return findNaverPlaces(query);
}
