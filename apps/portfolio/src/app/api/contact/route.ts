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
      body: JSON.stringify({ subject, message }),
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
