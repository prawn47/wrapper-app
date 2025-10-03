import { ImageResponse } from '@vercel/og';
import { env } from '@/lib/env';

export const runtime = 'edge';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get('title') ?? env.APP_NAME;

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          height: '100%',
          width: '100%',
          background: '#0f172a',
          color: '#f8fafc',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '120px',
          fontFamily: 'Inter'
        }}
      >
        <div style={{ fontSize: 48, opacity: 0.7 }}>{env.APP_NAME}</div>
        <div style={{ fontSize: 80, fontWeight: 700, marginTop: 24, maxWidth: '80%' }}>{title}</div>
        <div style={{ marginTop: 48, fontSize: 32, opacity: 0.6 }}>
          Auth · Billing · Blog · AI · Production Ready
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630
    }
  );
}
