// Shared, mutable input for the 3D street. React pushes the visitor's name and
// the segment accent here; the render loop reads it every frame, so typing
// never re-renders the canvas tree.
export interface SceneInput {
  name: string
  placeholder: string
  accent: string
  open: string
  /** Names of the neighbouring shops, in street order. */
  shops: string[]
  plan: string
  stamp: string
  version: number
}

export const sceneInput: SceneInput = {
  name: '',
  placeholder: 'SEU NEGÓCIO AQUI',
  accent: '#38d9a0',
  open: 'ABERTO',
  shops: ['PADARIA', 'FARMÁCIA', 'FLORES', 'BARBEARIA', 'PAPELARIA', 'MERCADO'],
  plan: 'PLANTA',
  stamp: 'VALIDADO',
  version: 0,
}

export function setSceneInput(patch: Partial<Omit<SceneInput, 'version'>>) {
  let changed = false
  for (const key of Object.keys(patch) as (keyof typeof patch)[]) {
    if (patch[key] !== undefined && String(sceneInput[key]) !== String(patch[key])) {
      ;(sceneInput as unknown as Record<string, unknown>)[key] = patch[key]
      changed = true
    }
  }
  if (changed) sceneInput.version++
}

export const segmentAccent: Record<string, string> = {
  saude: '#38d9a0',
  alimentacao: '#ffbe2e',
  comercio: '#ff7eb6',
  startup: '#9a8cff',
  portfolio: '#4fd1ff',
}

export interface StreetScroll {
  /** 0 at the top of the page, 1 once the hero has scrolled out. */
  hero: number
  /** 0 to 1 while the camera moves in on the lot. */
  enter: number
  /** 0 (empty lot) to 5 (shop open, visitors arriving), driven by the pinned process stage. */
  build: number
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))

/** Reads the scroll position inside the #rua wrapper (hero + pinned process stage). */
export function readStreetScroll(): StreetScroll {
  if (typeof document === 'undefined') return { hero: 0, enter: 0, build: 0 }
  const rua = document.getElementById('rua')
  if (!rua) return { hero: 0, enter: 0, build: 0 }
  const vh = window.innerHeight
  const s = -rua.getBoundingClientRect().top
  const span = Math.max(rua.offsetHeight - vh * 2, 1)
  return {
    hero: clamp(s / vh),
    enter: clamp((s - vh * 0.1) / (vh * 0.9)),
    build: clamp((s - vh) / span) * 5,
  }
}

/**
 * The scroll runs through six steps. Planning (raw 1 to 2.5) pauses the building timeline,
 * so the scene's original 0..4 timeline resumes once development starts.
 */
export function mapBuild(raw: number): number {
  if (raw <= 1) return raw
  if (raw <= 2.5) return 1
  return 1 + (raw - 2.5) * 1.2
}
