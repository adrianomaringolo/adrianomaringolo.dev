import { NextResponse } from 'next/server'

// Envia o pedido de orçamento por e-mail pelo webhook "POST Webhook → Gmail Forwarder"
// (Google Apps Script), o mesmo do apps/portfolio. Ele autentica por token na query e
// responde HTTP 200 com { success, error } no JSON, mesmo quando falha.
//   EMAIL_WEBHOOK_URL    — URL /exec da implantação
//   EMAIL_WEBHOOK_TOKEN  — SECRET_TOKEN das propriedades do script
//   CONTACT_TO_EMAIL     — destino (padrão: adrianomaringolo@gmail.com)
const DEFAULT_TO = 'adrianomaringolo@gmail.com'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

const packageLabels: Record<string, string> = {
  site: 'Site institucional',
  landing: 'Landing page',
  webapp: 'Web app / sistema sob medida',
  help: 'Ainda não sabe, precisa de ajuda',
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Sem "html" no body o webhook imprime o JSON cru; por isso o e-mail é montado aqui.
function buildHtml(subject: string, rows: [string, string][], message: string) {
  const row = ([label, value]: [string, string]) =>
    `<tr><td style="padding:4px 12px 4px 0;color:#6b7280;font-size:13px;vertical-align:top">${label}</td><td style="padding:4px 0;font-size:14px;color:#111827">${value}</td></tr>`
  return `<!DOCTYPE html>
<html><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:24px 12px;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:10px;overflow:hidden">
    <div style="background:#111827;padding:20px 28px">
      <h1 style="margin:0;font-size:18px;color:#ffffff">${escapeHtml(subject)}</h1>
    </div>
    <div style="padding:24px 28px">
      <table cellpadding="0" cellspacing="0" style="margin-bottom:20px">${rows.map(row).join('')}</table>
      <div style="border-top:1px solid #e5e7eb;padding-top:18px;font-size:14px;line-height:1.7;color:#111827;white-space:pre-wrap">${escapeHtml(message)}</div>
    </div>
    <div style="background:#f9fafb;padding:12px 28px;font-size:11px;color:#9ca3af">
      Enviado por websites.adrianomaringolo.dev · responda para o e-mail acima
    </div>
  </div>
</body></html>`
}

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'invalid body' }, { status: 400 })
  }

  // Honeypot: a hidden field real visitors never fill. Answer like a success
  // so bots don't learn to skip it, but don't forward anything.
  if (str(body.website, 200)) {
    return NextResponse.json({ status: 'success' })
  }

  const data = {
    name: str(body.name, 200),
    email: str(body.email, 200),
    package: str(body.package, 50),
    addons: Array.isArray(body.addons) ? body.addons.map((a) => str(a, 100)).filter(Boolean).slice(0, 10) : [],
    message: str(body.message, 5000),
  }

  if (!data.name || !EMAIL.test(data.email) || !data.message) {
    return NextResponse.json({ error: 'missing or invalid fields' }, { status: 400 })
  }

  const url = process.env.EMAIL_WEBHOOK_URL
  const token = process.env.EMAIL_WEBHOOK_TOKEN
  if (!url || !token) {
    console.error('[contact] EMAIL_WEBHOOK_URL / EMAIL_WEBHOOK_TOKEN não configurados')
    return NextResponse.json({ error: 'not configured' }, { status: 500 })
  }

  const pkg = packageLabels[data.package] ?? (data.package || 'Não informado')
  const addons = data.addons.length ? data.addons.join(', ') : 'Nenhum'
  const subject = `📩 Novo pedido de orçamento: ${pkg}`
  const text = [
    `Nome: ${data.name}`,
    `E-mail: ${data.email}`,
    `Pacote de interesse: ${pkg}`,
    `Serviços adicionais: ${addons}`,
    '',
    data.message,
  ].join('\n')

  const endpoint = new URL(url)
  endpoint.searchParams.set('to', process.env.CONTACT_TO_EMAIL || DEFAULT_TO)
  endpoint.searchParams.set('token', token)
  endpoint.searchParams.set('name', 'Site websites.adrianomaringolo.dev')

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject,
        message: text,
        html: buildHtml(
          subject,
          [
            ['Nome', escapeHtml(data.name)],
            ['E-mail', `<a href="mailto:${escapeHtml(data.email)}" style="color:#1a56db">${escapeHtml(data.email)}</a>`],
            ['Pacote', escapeHtml(pkg)],
            ['Adicionais', escapeHtml(addons)],
          ],
          data.message,
        ),
      }),
    })

    // O script responde 200 até quando falha: vale só o { success: true } do JSON.
    const raw = await response.text()
    let result: { success?: boolean; error?: string } | undefined
    try {
      result = JSON.parse(raw)
    } catch {
      // não é JSON: tratado abaixo
    }

    if (!response.ok || result?.success !== true) {
      console.error('[contact] webhook recusou:', response.status, result?.error ?? raw.slice(0, 300))
      return NextResponse.json({ error: 'delivery failed' }, { status: 502 })
    }

    return NextResponse.json({ status: 'success' })
  } catch (error) {
    console.error('[contact] falha ao chamar o webhook:', error)
    return NextResponse.json({ error: 'delivery failed' }, { status: 502 })
  }
}
