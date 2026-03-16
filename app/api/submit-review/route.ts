import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { name, review, rating } = await req.json()

    if (!review || typeof review !== 'string') {
      return NextResponse.json({ error: 'Review is required' }, { status: 400 })
    }

    const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL

    if (!webhookUrl || webhookUrl.includes('YOUR_SCRIPT_ID')) {
      console.warn('Google Sheets webhook not configured. Logging locally:', { name, review, rating })
      // In dev/unconfigured state, pretend success so the UI can be tested
      return NextResponse.json({ success: true, dev: true })
    }

    const payload = {
      name: name || 'Anonymous',
      review,
      rating,
      timestamp: new Date().toISOString(),
    }

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      throw new Error(`Webhook returned ${response.status}`)
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Submit review error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
