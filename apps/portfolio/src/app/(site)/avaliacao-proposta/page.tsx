'use client'

import { Button, Input, Label, Textarea, toast, Toaster } from 'buildgrid-ui'
import { motion } from 'framer-motion'
import { Check, Send } from 'lucide-react'
import type React from 'react'
import { useEffect, useState } from 'react'

const ease: [number, number, number, number] = [0.16, 1, 0.3, 1]

const ratingQuestions = [
  {
    key: 'clareza',
    label: 'Clareza',
    hint: 'Ficou fácil entender o que seria entregue?',
  },
  {
    key: 'detalhamento',
    label: 'Detalhamento',
    hint: 'Escopo, etapas e prazos tinham informação suficiente?',
  },
  {
    key: 'valores',
    label: 'Valores e condições',
    hint: 'Preço, pagamento e o que não está incluso estavam claros?',
  },
  {
    key: 'apresentacao',
    label: 'Apresentação',
    hint: 'O formato (PDF e página) passou confiança e foi agradável de ler?',
  },
] as const

const scaleLabels = ['Ruim', 'Regular', 'Bom', 'Muito bom', 'Excelente']

const sources = [
  'Indicação',
  'Instagram',
  'LinkedIn',
  'Google',
  'Blog / site',
  'Já era cliente',
  'Outro',
]

const outcomes = [
  { value: 'fechei', label: 'Fechei' },
  { value: 'avaliando', label: 'Ainda estou avaliando' },
  { value: 'nao-fechei', label: 'Não fechei' },
]

type RatingKey = (typeof ratingQuestions)[number]['key']

function ChoiceChip({
  selected,
  onClick,
  children,
}: {
  selected: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={[
        'rounded-full border px-4 py-2 text-sm transition-colors cursor-pointer',
        selected
          ? 'border-primary bg-primary/10 text-primary font-medium'
          : 'border-border/50 text-muted-foreground hover:border-primary/50 hover:text-foreground',
      ].join(' ')}
    >
      {children}
    </button>
  )
}

function Scale({
  value,
  onChange,
  max,
  min = 1,
  name,
}: {
  value: number | null
  onChange: (n: number) => void
  max: number
  min?: number
  name: string
}) {
  const options = Array.from({ length: max - min + 1 }, (_, i) => i + min)
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-2">
      {options.map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          onClick={() => onChange(n)}
          className={[
            'h-10 min-w-10 rounded-lg border px-3 text-sm font-mono tabular-nums transition-colors cursor-pointer',
            value === n
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border/50 text-muted-foreground hover:border-primary/50 hover:text-foreground',
          ].join(' ')}
        >
          {n}
        </button>
      ))}
    </div>
  )
}

function SectionTitle({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <p className="text-xs tracking-[0.2em] text-muted-foreground/50 uppercase font-mono mb-6">
      <span className="text-primary mr-2">{n}</span>
      {children}
    </p>
  )
}

function FeedbackContent() {
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [proposal, setProposal] = useState('')

  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [ratings, setRatings] = useState<Partial<Record<RatingKey, number>>>({})
  const [source, setSource] = useState<string | null>(null)
  const [sourceDetail, setSourceDetail] = useState('')
  const [outcome, setOutcome] = useState<string | null>(null)
  const [missing, setMissing] = useState('')
  const [improve, setImprove] = useState('')
  const [nps, setNps] = useState<number | null>(null)

  // Link da proposta pode trazer ?p=<slug> para saber a qual proposta se refere.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get('p')
    if (p) setProposal(p.slice(0, 80))
  }, [])

  const allRated = ratingQuestions.every((q) => ratings[q.key])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!allRated || !source || !outcome || nps === null) {
      toast.error('Faltam algumas respostas obrigatórias (marcadas com *).')
      return
    }

    const outcomeLabel = outcomes.find((o) => o.value === outcome)?.label
    const mensagem = [
      `AVALIAÇÃO DA PROPOSTA${proposal ? ` — ${proposal}` : ''}`,
      '',
      'NOTAS (1 a 5)',
      ...ratingQuestions.map((q) => `- ${q.label}: ${ratings[q.key]}/5`),
      '',
      `COMO CHEGOU ATÉ MIM: ${source}${sourceDetail ? ` (${sourceDetail})` : ''}`,
      `SITUAÇÃO DA PROPOSTA: ${outcomeLabel}`,
      `INDICARIA (0 a 10): ${nps}`,
      '',
      `FALTOU ALGUMA INFORMAÇÃO?\n${missing || '(em branco)'}`,
      '',
      `O QUE EU PODERIA MELHORAR?\n${improve || '(em branco)'}`,
    ].join('\n')

    setLoading(true)
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          nome,
          email,
          mensagem,
          projectType: 'avaliacao-proposta',
        }),
      })
      const result = await response.json()
      if (result.status === 'success') {
        setSent(true)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        toast.error('Não consegui enviar agora. Tenta de novo em instantes?')
      }
    } catch {
      toast.error('Não consegui enviar agora. Tenta de novo em instantes?')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <section className="py-24 px-6 md:px-12 lg:px-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="max-w-xl mx-auto text-center"
        >
          <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-primary/50 bg-primary/10 text-primary">
            <Check className="h-6 w-6" aria-hidden />
          </div>
          <h1
            className="font-bold tracking-tight text-foreground [font-family:var(--font-geist-sans)] text-wrap-balance"
            style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)' }}
          >
            Obrigado pela sinceridade
          </h1>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            Sua avaliação chegou direto no meu e-mail e vai ajudar a deixar as próximas
            propostas mais claras. Se quiser conversar sobre algo, é só me chamar.
          </p>
        </motion.div>
      </section>
    )
  }

  return (
    <section className="py-24 px-6 md:px-12 lg:px-20">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="mb-14"
        >
          <p className="text-xs tracking-[0.2em] text-primary uppercase font-mono mb-4">
            Avaliação da proposta
          </p>
          <h1
            className="font-bold tracking-tight text-foreground [font-family:var(--font-geist-sans)] text-wrap-balance"
            style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)' }}
          >
            Como foi receber minha proposta?
          </h1>
          <p className="mt-3 text-muted-foreground leading-relaxed">
            Leva uns 2 minutos. Suas respostas me ajudam a melhorar a forma como apresento
            meu trabalho, independente de você ter fechado ou não.
          </p>
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease }}
          className="space-y-14"
        >
          {/* 01 — Quem é */}
          <div>
            <SectionTitle n="01">Quem está avaliando</SectionTitle>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <Label htmlFor="nome" className="text-sm font-medium text-foreground">
                  Nome *
                </Label>
                <Input
                  id="nome"
                  name="nome"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  required
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="email" className="text-sm font-medium text-foreground">
                  E-mail *
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="mt-2"
                />
              </div>
            </div>
          </div>

          {/* 02 — Notas */}
          <div>
            <SectionTitle n="02">Sobre a proposta</SectionTitle>
            <p className="text-sm text-muted-foreground/70 -mt-3 mb-6">
              De 1 ({scaleLabels[0]}) a 5 ({scaleLabels[4]}).
            </p>
            <div className="space-y-8">
              {ratingQuestions.map((q) => (
                <div key={q.key}>
                  <p className="text-sm font-medium text-foreground">{q.label} *</p>
                  <p className="text-sm text-muted-foreground/60 mt-0.5 mb-3">{q.hint}</p>
                  <Scale
                    name={q.label}
                    max={5}
                    value={ratings[q.key] ?? null}
                    onChange={(n) => setRatings((r) => ({ ...r, [q.key]: n }))}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 03 — Origem e situação */}
          <div>
            <SectionTitle n="03">Como nos conhecemos</SectionTitle>
            <div className="space-y-8">
              <div>
                <p className="text-sm font-medium text-foreground mb-3">
                  Como você chegou até mim? *
                </p>
                <div className="flex flex-wrap gap-2">
                  {sources.map((s) => (
                    <ChoiceChip
                      key={s}
                      selected={source === s}
                      onClick={() => setSource(s)}
                    >
                      {s}
                    </ChoiceChip>
                  ))}
                </div>
                {source && (
                  <div className="mt-4">
                    <Label
                      htmlFor="sourceDetail"
                      className="text-sm text-muted-foreground"
                    >
                      {source === 'Indicação'
                        ? 'Quem indicou? (opcional)'
                        : 'Quer detalhar? (opcional)'}
                    </Label>
                    <Input
                      id="sourceDetail"
                      value={sourceDetail}
                      onChange={(e) => setSourceDetail(e.target.value)}
                      className="mt-2"
                    />
                  </div>
                )}
              </div>

              <div>
                <p className="text-sm font-medium text-foreground mb-3">
                  Em que pé está a proposta? *
                </p>
                <div className="flex flex-wrap gap-2">
                  {outcomes.map((o) => (
                    <ChoiceChip
                      key={o.value}
                      selected={outcome === o.value}
                      onClick={() => setOutcome(o.value)}
                    >
                      {o.label}
                    </ChoiceChip>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 04 — Abertas */}
          <div>
            <SectionTitle n="04">Para eu melhorar</SectionTitle>
            <div className="space-y-8">
              <div>
                <Label htmlFor="missing" className="text-sm font-medium text-foreground">
                  Faltou alguma informação para você decidir?
                </Label>
                <Textarea
                  id="missing"
                  value={missing}
                  onChange={(e) => setMissing(e.target.value)}
                  rows={3}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="improve" className="text-sm font-medium text-foreground">
                  O que eu poderia fazer diferente?
                </Label>
                <Textarea
                  id="improve"
                  value={improve}
                  onChange={(e) => setImprove(e.target.value)}
                  rows={4}
                  className="mt-2"
                  placeholder="Pode ser sobre a proposta, o atendimento, o prazo, o que quiser."
                />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  Você me indicaria para um amigo ou colega? *
                </p>
                <p className="text-sm text-muted-foreground/60 mt-0.5 mb-3">
                  De 0 (jamais) a 10 (com certeza).
                </p>
                <Scale name="Indicaria" min={0} max={10} value={nps} onChange={setNps} />
              </div>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full bg-primary text-primary-foreground hover:opacity-90"
            isLoading={loading}
          >
            <Send className="h-4 w-4 mr-2" aria-hidden />
            Enviar avaliação
          </Button>
        </motion.form>
      </div>
    </section>
  )
}

export default function ProposalFeedbackPage() {
  return (
    <>
      <Toaster expand />
      <FeedbackContent />
    </>
  )
}
