import { NextResponse } from 'next/server'

// Envia o contato por e-mail usando o webhook "POST Webhook → Gmail Forwarder"
// (Google Apps Script). Ele autentica por token na query e responde sempre HTTP 200,
// com { success, error } no JSON.
//   EMAIL_WEBHOOK_URL    — URL /exec da implantação
//   EMAIL_WEBHOOK_TOKEN  — SECRET_TOKEN das propriedades do script
//   CONTACT_TO_EMAIL     — destino (padrão: adrianomaringolo@gmail.com)
const DEFAULT_TO = 'adrianomaringolo@gmail.com'
const MAX_FIELD = 8000

const subjects: Record<string, string> = {
  'avaliacao-proposta': '⭐ Nova avaliação de proposta',
}

const clean = (value: unknown) =>
  typeof value === 'string' ? value.trim().slice(0, MAX_FIELD) : ''

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

// Sem "html" no body o webhook imprime o JSON cru; por isso montamos o e-mail aqui.
function buildHtml(subject: string, nome: string, email: string, mensagem: string) {
  const row = (label: string, value: string) =>
    `<tr><td style="padding:4px 12px 4px 0;color:#6b7280;font-size:13px;vertical-align:top">${label}</td><td style="padding:4px 0;font-size:14px;color:#111827">${value}</td></tr>`
  const mailto = `<a href="mailto:${escapeHtml(email)}" style="color:#1a56db">${escapeHtml(email)}</a>`

  return `<!DOCTYPE html>
<html><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:24px 12px;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:10px;overflow:hidden">
    <div style="background:#111827;padding:20px 28px">
      <h1 style="margin:0;font-size:18px;color:#ffffff">${escapeHtml(subject)}</h1>
    </div>
    <div style="padding:24px 28px">
      <table cellpadding="0" cellspacing="0" style="margin-bottom:20px">
        ${row('Nome', escapeHtml(nome))}
        ${row('E-mail', mailto)}
      </table>
      <div style="border-top:1px solid #e5e7eb;padding-top:18px;font-size:14px;line-height:1.7;color:#111827;white-space:pre-wrap">${escapeHtml(mensagem)}</div>
    </div>
    <div style="background:#f9fafb;padding:12px 28px;font-size:11px;color:#9ca3af">
      Enviado pelo site adrianomaringolo.dev · responda para o e-mail acima
    </div>
  </div>
</body></html>`
}

export async function POST(req: Request) {
  const url = process.env.EMAIL_WEBHOOK_URL
  const token = process.env.EMAIL_WEBHOOK_TOKEN
  if (!url || !token) {
    console.error('[contact] EMAIL_WEBHOOK_URL / EMAIL_WEBHOOK_TOKEN não configurados')
    return NextResponse.json({ status: 'error' }, { status: 500 })
  }

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ status: 'error' }, { status: 400 })
  }

  const nome = clean(body.nome) || 'Sem nome'
  const email = clean(body.email) || 'Sem e-mail'
  const mensagem = clean(body.mensagem) || 'Sem mensagem'
  const projectType = clean(body.projectType)

  const subject = subjects[projectType] ?? '📩 Novo contato pelo site'
  const message = [
    `Nome: ${nome}`,
    `E-mail: ${email}`,
    projectType ? `Tipo de projeto: ${projectType}` : null,
    '',
    mensagem,
  ]
    .filter((line) => line !== null)
    .join('\n')

  const endpoint = new URL(url)
  endpoint.searchParams.set('to', process.env.CONTACT_TO_EMAIL || DEFAULT_TO)
  endpoint.searchParams.set('token', token)
  endpoint.searchParams.set('name', 'Site adrianomaringolo.dev')

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject,
        message,
        html: buildHtml(subject, nome, email, mensagem),
      }),
    })
    const data = await response.json()
    if (data.success) return NextResponse.json({ status: 'success' })

    console.error('[contact] webhook recusou:', data.error)
    return NextResponse.json({ status: 'error' }, { status: 502 })
  } catch (error) {
    console.error('[contact] falha ao chamar o webhook:', error)
    return NextResponse.json({ status: 'error' }, { status: 502 })
  }
}
