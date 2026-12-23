'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { mapBuild, readStreetScroll, sceneInput } from './scene-state'

/*
 * The street: seven shopfronts in a frontal diorama, one of them an empty lot
 * that becomes the visitor's shop as the page scrolls. Everything is built
 * procedurally (no model or texture downloads); text on signs is drawn into
 * canvases with Bungee so the name the visitor types lands on a real sign.
 */

const BUILDING_W = 6
const BUILDING_D = 5.2
const PITCH = 6.7
const FRONT_Z = BUILDING_D / 2
const LOT_INDEX = 3

type ShopDef = {
  name: string
  wall: string
  awning: [string, string]
  h: number
  roof: 'flat' | 'tank' | 'slope'
}

const SHOPS: (ShopDef | null)[] = [
  { name: 'PADARIA', wall: '#e9b86a', awning: ['#ff5a36', '#fff4dc'], h: 9, roof: 'flat' },
  { name: 'FARMÁCIA', wall: '#bfe6da', awning: ['#38d9a0', '#fff4dc'], h: 11.2, roof: 'tank' },
  { name: 'FLORES', wall: '#f3b4cd', awning: ['#ff7eb6', '#fff4dc'], h: 8, roof: 'slope' },
  null,
  { name: 'BARBEARIA', wall: '#8b98e6', awning: ['#4fd1ff', '#0b0e2e'], h: 10, roof: 'flat' },
  { name: 'PAPELARIA', wall: '#efd6a0', awning: ['#6b5bd6', '#fff4dc'], h: 8.6, roof: 'slope' },
  { name: 'MERCADO', wall: '#e0906f', awning: ['#ffbe2e', '#0b0e2e'], h: 10.6, roof: 'tank' },
]

const LOT_H = 9.4

// next/font renames the family (hashed), so read it back from the CSS variable.
let BUNGEE = '"Arial Black", sans-serif'

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const g = canvas.getContext('2d')!
  draw(g)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return { tex, canvas, g }
}

function shade(hex: string, amt: number) {
  const c = new THREE.Color(hex)
  c.offsetHSL(0, 0, amt)
  return `#${c.getHexString()}`
}

/* ------------------------------ textures ------------------------------ */

function facadeTextures(wall: string, h: number, seed: number, lit: number) {
  const PX = 56
  const w = BUILDING_W * PX
  const ht = Math.round(h * PX)
  const floorH = 2.9
  const base = 3.7
  const rows = Math.max(1, Math.floor((h - base - 0.5) / floorH))
  const cols = 3
  const rand = rng(seed)
  const pattern: boolean[] = Array.from({ length: rows * cols }, () => rand() < lit)

  const draw = (g: CanvasRenderingContext2D, emissive: boolean) => {
    if (emissive) {
      g.fillStyle = '#000'
      g.fillRect(0, 0, w, ht)
    } else {
      const grad = g.createLinearGradient(0, 0, 0, ht)
      grad.addColorStop(0, shade(wall, 0.05))
      grad.addColorStop(1, shade(wall, -0.08))
      g.fillStyle = grad
      g.fillRect(0, 0, w, ht)
      // plaster grain
      const r2 = rng(seed + 9)
      for (let i = 0; i < 900; i++) {
        g.fillStyle = `rgba(0,0,0,${0.015 + r2() * 0.03})`
        g.fillRect(r2() * w, r2() * ht, 1 + r2() * 3, 1)
      }
      // cornice and floor ledges
      g.fillStyle = shade(wall, 0.12)
      g.fillRect(0, 0, w, 0.32 * PX)
      g.fillStyle = shade(wall, -0.16)
      g.fillRect(0, 0.32 * PX, w, 3)
      for (let r = 0; r <= rows; r++) {
        const y = ht - (base + r * floorH - 0.25) * PX
        g.fillStyle = shade(wall, -0.1)
        g.fillRect(0, y, w, 4)
      }
    }
    const winW = 1.15 * PX
    const winH = 1.65 * PX
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = ((c + 0.5) / cols) * w
        const y = ht - (base + r * floorH + 0.3 + 1.65) * PX
        const x = cx - winW / 2
        const isLit = pattern[r * cols + c]
        if (emissive) {
          if (!isLit) continue
          const grad = g.createLinearGradient(0, y, 0, y + winH)
          grad.addColorStop(0, '#ffe08a')
          grad.addColorStop(1, '#ffb347')
          g.fillStyle = grad
          g.fillRect(x, y, winW, winH)
          // silhouette so a lit window reads as a room
          const r3 = rng(seed + r * 11 + c)
          g.fillStyle = 'rgba(80,30,0,0.45)'
          if (r3() > 0.5) g.fillRect(x + winW * 0.55, y + winH * 0.5, winW * 0.26, winH * 0.5)
          else g.fillRect(x + winW * 0.12, y + winH * 0.62, winW * 0.38, winH * 0.38)
          g.fillStyle = 'rgba(80,30,0,0.4)'
          g.fillRect(x + winW / 2 - 2, y, 4, winH)
        } else {
          g.fillStyle = '#fff4dc'
          g.fillRect(x - 6, y - 6, winW + 12, winH + 12)
          g.fillStyle = isLit ? '#ffcf70' : '#1c2150'
          g.fillRect(x, y, winW, winH)
          g.fillStyle = '#fff4dc'
          g.fillRect(x + winW / 2 - 2, y, 4, winH)
          g.fillRect(x - 10, y + winH + 6, winW + 20, 6)
        }
      }
    }
  }

  const color = canvasTexture(w, ht, (g) => draw(g, false))
  const glow = canvasTexture(w, ht, (g) => draw(g, true))
  return { map: color.tex, emissive: glow.tex }
}

function stripedAwning(a: string, b: string) {
  return canvasTexture(256, 64, (g) => {
    const n = 8
    for (let i = 0; i < n; i++) {
      g.fillStyle = i % 2 ? b : a
      g.fillRect((i * 256) / n, 0, 256 / n + 1, 64)
    }
    g.fillStyle = 'rgba(0,0,0,0.12)'
    g.fillRect(0, 56, 256, 8)
  }).tex
}

function storeInterior(seed: number, tone = '#ffcf6b') {
  const rand = rng(seed)
  return canvasTexture(256, 160, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 160)
    grad.addColorStop(0, shade(tone, 0.08))
    grad.addColorStop(1, shade(tone, -0.12))
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 160)
    const palette = ['#ff5a36', '#38d9a0', '#ff7eb6', '#4fd1ff', '#fff4dc', '#6b5bd6']
    for (let shelf = 0; shelf < 3; shelf++) {
      const y = 24 + shelf * 40
      g.fillStyle = 'rgba(60,30,10,0.55)'
      g.fillRect(8, y + 26, 150, 5)
      let x = 12
      while (x < 150) {
        const bw = 10 + rand() * 18
        const bh = 12 + rand() * 20
        g.fillStyle = palette[Math.floor(rand() * palette.length)]
        g.fillRect(x, y + 26 - bh, bw, bh)
        x += bw + 4
      }
    }
    // door (right third) and a counter silhouette
    g.fillStyle = 'rgba(40,15,0,0.35)'
    g.fillRect(176, 28, 66, 132)
    g.fillStyle = '#fff4dc'
    g.fillRect(205, 20, 8, 140)
  }).tex
}

function drawSign(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  text: string,
  bg: string,
  fg: string,
  bulb: string,
  fontReady: boolean,
) {
  g.clearRect(0, 0, w, h)
  const r = 28
  g.fillStyle = bg
  g.beginPath()
  g.roundRect(0, 0, w, h, r)
  g.fill()
  g.strokeStyle = shade(bg, -0.12)
  g.lineWidth = 8
  g.beginPath()
  g.roundRect(10, 10, w - 20, h - 20, r - 8)
  g.stroke()
  // bulbs
  g.fillStyle = bulb
  const step = 46
  for (let x = 30; x < w - 20; x += step) {
    g.beginPath()
    g.arc(x, 22, 6, 0, Math.PI * 2)
    g.arc(x, h - 22, 6, 0, Math.PI * 2)
    g.fill()
  }
  const family = fontReady ? BUNGEE : '"Arial Black", sans-serif'
  const label = text.toLocaleUpperCase('pt-BR')
  let size = h * 0.5
  g.font = `${size}px ${family}`
  while (g.measureText(label).width > w * 0.86 && size > 14) {
    size -= 4
    g.font = `${size}px ${family}`
  }
  g.fillStyle = fg
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(label, w / 2, h / 2 + size * 0.04)
}

function glowTexture(inner = 'rgba(255,214,140,1)') {
  return canvasTexture(128, 128, (g) => {
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    grad.addColorStop(0, inner)
    grad.addColorStop(0.35, inner.replace(',1)', ',0.35)'))
    grad.addColorStop(1, 'rgba(255,214,140,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 128, 128)
  }).tex
}

function paperTexture() {
  return canvasTexture(256, 340, (g) => {
    g.fillStyle = '#fff4dc'
    g.fillRect(0, 0, 256, 340)
    g.fillStyle = '#0b0e2e'
    g.fillRect(24, 28, 120, 14)
    g.fillStyle = '#9a96d6'
    for (let i = 0; i < 9; i++) g.fillRect(24, 70 + i * 22, i % 3 === 2 ? 130 : 208, 7)
    g.save()
    g.translate(176, 270)
    g.rotate(-0.22)
    g.strokeStyle = '#ff5a36'
    g.lineWidth = 6
    g.strokeRect(-62, -26, 124, 52)
    g.fillStyle = '#ff5a36'
    g.font = '28px "Arial Black", sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('OK', 0, 2)
    g.restore()
  }).tex
}

/* ------------------------------ builders ------------------------------ */

function roofProps(kind: ShopDef['roof'], h: number, wall: string, seed: number): THREE.Group {
  const group = new THREE.Group()
  const rand = rng(seed)
  const dark = new THREE.MeshLambertMaterial({ color: shade(wall, -0.28) })
  const parapet = new THREE.Mesh(
    new THREE.BoxGeometry(BUILDING_W + 0.3, 0.45, BUILDING_D + 0.3),
    new THREE.MeshLambertMaterial({ color: shade(wall, -0.12) }),
  )
  parapet.position.y = h + 0.22
  group.add(parapet)

  if (kind === 'tank') {
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.9, 1.5, 14),
      new THREE.MeshLambertMaterial({ color: '#c9d4ff' }),
    )
    tank.position.set(-1.3, h + 1.2, -0.6)
    group.add(tank)
    for (const dx of [-0.6, 0.6]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.7, 0.12), dark)
      leg.position.set(-1.3 + dx, h + 0.7, -0.6)
      group.add(leg)
    }
  }
  if (kind === 'slope') {
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(BUILDING_W * 0.72, 2.2, 4),
      new THREE.MeshLambertMaterial({ color: shade(wall, -0.3) }),
    )
    roof.rotation.y = Math.PI / 4
    roof.scale.set(1, 1, BUILDING_D / BUILDING_W)
    roof.position.y = h + 1.5
    group.add(roof)
  }
  // antenna / vent
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), dark)
  ant.position.set(1.8 + rand() * 0.6, h + 1.5, 0.4)
  group.add(ant)
  return group
}

function makeShop(def: ShopDef, index: number, glowTex: THREE.Texture, fontReady: boolean) {
  const group = new THREE.Group()
  const { map, emissive } = facadeTextures(def.wall, def.h, 40 + index * 7, 0.55)
  const side = new THREE.MeshLambertMaterial({ color: shade(def.wall, -0.1) })
  const roofMat = new THREE.MeshLambertMaterial({ color: shade(def.wall, -0.2) })
  const front = new THREE.MeshLambertMaterial({ map, emissiveMap: emissive, emissive: new THREE.Color('#ffffff') })
  const body = new THREE.Mesh(new THREE.BoxGeometry(BUILDING_W, def.h, BUILDING_D), [
    side,
    side,
    roofMat,
    side,
    front,
    side,
  ])
  body.position.y = def.h / 2
  group.add(body)
  group.add(roofProps(def.roof, def.h, def.wall, 80 + index))

  // storefront glass (self-lit interior)
  const interior = new THREE.Mesh(
    new THREE.PlaneGeometry(BUILDING_W - 1.3, 2.7),
    new THREE.MeshBasicMaterial({ map: storeInterior(index + 3) }),
  )
  interior.position.set(0, 1.7, FRONT_Z + 0.02)
  group.add(interior)
  const frame = new THREE.Mesh(
    new THREE.PlaneGeometry(BUILDING_W - 1.1, 2.9),
    new THREE.MeshLambertMaterial({ color: '#0b0e2e' }),
  )
  frame.position.set(0, 1.7, FRONT_Z + 0.01)
  group.add(frame)

  // awning
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(BUILDING_W - 0.5, 0.1, 1.5),
    new THREE.MeshLambertMaterial({ map: stripedAwning(def.awning[0], def.awning[1]) }),
  )
  awning.position.set(0, 3.45, FRONT_Z + 0.65)
  awning.rotation.x = 0.38
  group.add(awning)

  // sign board
  const sign = canvasTexture(640, 150, (g) =>
    drawSign(g, 640, 150, def.name, '#0b0e2e', def.awning[0] === '#ffbe2e' ? '#ffbe2e' : def.awning[0], def.awning[0], fontReady),
  )
  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(BUILDING_W - 1.2, 1.4),
    new THREE.MeshBasicMaterial({ map: sign.tex, transparent: true }),
  )
  board.position.set(0, 4.35, FRONT_Z + 0.04)
  group.add(board)
  group.userData.sign = sign
  group.userData.def = def

  // warm spill on the sidewalk
  const spill = new THREE.Mesh(
    new THREE.PlaneGeometry(BUILDING_W + 1.5, 3),
    new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )
  spill.rotation.x = -Math.PI / 2
  spill.position.set(0, 0.22, FRONT_Z + 1.6)
  group.add(spill)

  return group
}



// Floor plan drawn like a blueprint; `phase` adds the client's sticky notes (1) and the approval stamp (2).
function blueprintTexture(phase: number, labels: { note: string; stamp: string; plan: string }, fontOk: boolean) {
  const W = 1024
  const H = 700
  return canvasTexture(W, H, (g) => {
    g.fillStyle = '#17358a'
    g.fillRect(0, 0, W, H)
    g.strokeStyle = 'rgba(190,215,255,0.18)'
    g.lineWidth = 1
    for (let x = 0; x <= W; x += 32) {
      g.beginPath()
      g.moveTo(x, 0)
      g.lineTo(x, H)
      g.stroke()
    }
    for (let y = 0; y <= H; y += 32) {
      g.beginPath()
      g.moveTo(0, y)
      g.lineTo(W, y)
      g.stroke()
    }
    g.strokeStyle = '#eaf2ff'
    g.fillStyle = '#eaf2ff'
    g.lineWidth = 8
    g.strokeRect(64, 64, 640, 440) // shop walls
    g.lineWidth = 3
    g.strokeRect(78, 78, 612, 412)
    // door gap with swing
    g.fillStyle = '#17358a'
    g.fillRect(520, 496, 110, 18)
    g.fillStyle = '#eaf2ff'
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(520, 505)
    g.lineTo(520, 400)
    g.stroke()
    g.beginPath()
    g.arc(520, 505, 105, -Math.PI / 2, 0)
    g.stroke()
    // windows
    for (const [x, w] of [[140, 220]]) {
      g.lineWidth = 6
      g.beginPath()
      g.moveTo(x, 505)
      g.lineTo(x + w, 505)
      g.stroke()
    }
    // counter, shelves, table
    g.lineWidth = 3
    g.strokeRect(120, 110, 280, 60)
    g.strokeRect(440, 110, 220, 40)
    g.strokeRect(120, 260, 120, 120)
    g.strokeRect(300, 280, 80, 80)
    g.beginPath()
    g.moveTo(120, 260)
    g.lineTo(240, 380)
    g.moveTo(240, 260)
    g.lineTo(120, 380)
    g.stroke()
    g.setLineDash([10, 8])
    g.beginPath()
    g.moveTo(380, 200)
    g.lineTo(380, 460)
    g.stroke()
    g.setLineDash([])
    // dimension lines
    g.lineWidth = 2
    const dim = (x1: number, y1: number, x2: number, y2: number, txt: string, vertical = false) => {
      g.beginPath()
      g.moveTo(x1, y1)
      g.lineTo(x2, y2)
      g.stroke()
      for (const [x, y] of [[x1, y1], [x2, y2]]) {
        g.beginPath()
        if (vertical) {
          g.moveTo(x - 8, y)
          g.lineTo(x + 8, y)
        } else {
          g.moveTo(x, y - 8)
          g.lineTo(x, y + 8)
        }
        g.stroke()
      }
      g.font = `22px ${fontOk ? BUNGEE : '"Arial Black", sans-serif'}`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      if (vertical) {
        g.save()
        g.translate(x1 - 22, (y1 + y2) / 2)
        g.rotate(-Math.PI / 2)
        g.fillText(txt, 0, 0)
        g.restore()
      } else g.fillText(txt, (x1 + x2) / 2, y1 + 26)
    }
    dim(64, 548, 704, 548, '6,0 m')
    dim(40, 64, 40, 504, '5,2 m', true)
    // title block
    g.lineWidth = 3
    g.strokeRect(730, 470, 260, 190)
    g.font = `26px ${fontOk ? BUNGEE : '"Arial Black", sans-serif'}`
    g.textAlign = 'left'
    g.fillText(labels.plan, 748, 512)
    g.font = '20px sans-serif'
    g.fillText('rev. A', 748, 548)
    if (phase >= 1) {
      // sticky notes: the client co-creates
      const note = (x: number, y: number, col: string, rot: number) => {
        g.save()
        g.translate(x, y)
        g.rotate(rot)
        g.fillStyle = col
        g.fillRect(-70, -52, 140, 104)
        g.fillStyle = 'rgba(0,0,0,0.55)'
        g.fillRect(-52, -30, 96, 8)
        g.fillRect(-52, -10, 70, 8)
        g.fillRect(-52, 10, 84, 8)
        g.restore()
      }
      note(790, 150, '#ffd24a', -0.08)
      note(900, 280, '#ff8fbf', 0.07)
      note(780, 330, '#7ee6c4', -0.04)
      g.strokeStyle = '#ffd24a'
      g.lineWidth = 5
      g.beginPath()
      g.arc(420, 120, 64, 0, Math.PI * 2)
      g.stroke()
    }
    if (phase >= 2) {
      g.save()
      g.translate(520, 330)
      g.rotate(-0.2)
      g.strokeStyle = '#38d9a0'
      g.fillStyle = '#38d9a0'
      g.lineWidth = 10
      g.strokeRect(-190, -52, 380, 104)
      g.font = `54px ${fontOk ? BUNGEE : '"Arial Black", sans-serif'}`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(labels.stamp, 0, 4)
      g.restore()
    }
  }).tex
}

/* ------------------------- people and trees ------------------------- */

const SKIN = ['#f2c9a0', '#d9a27a', '#b9805a', '#8d5a3c', '#5e3a26']
const HAIR = ['#1b1330', '#3a2418', '#7a4a22', '#c9a24a', '#d8d4e6', '#a3322e']
const CLOTH = ['#ff7eb6', '#4fd1ff', '#ffbe2e', '#38d9a0', '#9a8cff', '#ff7a58', '#f4efe2']
const PANTS = ['#2b2c6e', '#3b3f8f', '#4a2f3a', '#1d2a4d']

const torsoGeo = new THREE.CapsuleGeometry(0.27, 0.55, 3, 8)
const limbGeo = new THREE.CapsuleGeometry(0.075, 0.5, 2, 6)
const legGeo = new THREE.CapsuleGeometry(0.1, 0.62, 2, 6)
const headGeo = new THREE.SphereGeometry(0.22, 12, 10)
const hairGeo = new THREE.SphereGeometry(0.235, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55)
const shoeGeo = new THREE.BoxGeometry(0.18, 0.09, 0.3)
const bagGeo = new THREE.BoxGeometry(0.28, 0.3, 0.12)

type Person = THREE.Group & { userData: { legL: THREE.Object3D; legR: THREE.Object3D; armL: THREE.Object3D; armR: THREE.Object3D; bob: number } }

// A small low-poly person: torso, swinging arms and legs, head with hair, shoes, sometimes a bag.
function makePerson(r: () => number): Person {
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)]
  const g = new THREE.Group() as Person
  const skin = new THREE.MeshLambertMaterial({ color: pick(SKIN) })
  const cloth = new THREE.MeshLambertMaterial({ color: pick(CLOTH) })
  const pants = new THREE.MeshLambertMaterial({ color: pick(PANTS) })
  const hairM = new THREE.MeshLambertMaterial({ color: pick(HAIR) })
  const shoe = new THREE.MeshLambertMaterial({ color: '#0b0e2e' })
  const k = 0.9 + r() * 0.25
  g.scale.setScalar(k)

  const torso = new THREE.Mesh(torsoGeo, cloth)
  torso.position.y = 1.38
  g.add(torso)
  const head = new THREE.Mesh(headGeo, skin)
  head.position.y = 2.0
  const hair = new THREE.Mesh(hairGeo, hairM)
  hair.position.y = 2.03
  hair.rotation.x = -0.15
  g.add(head, hair)
  if (r() > 0.55) {
    const ponytail = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), hairM)
    ponytail.position.set(0, 1.98, -0.2)
    g.add(ponytail)
  }

  const mkLimb = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, len: number, shoeOn = false) => {
    const pivot = new THREE.Group()
    pivot.position.set(x, y, 0)
    const m = new THREE.Mesh(geo, mat)
    m.position.y = -len / 2
    pivot.add(m)
    if (shoeOn) {
      const sh = new THREE.Mesh(shoeGeo, shoe)
      sh.position.set(0, -len - 0.02, 0.05)
      pivot.add(sh)
    }
    g.add(pivot)
    return pivot
  }
  const legL = mkLimb(legGeo, pants, -0.12, 0.95, 0.72, true)
  const legR = mkLimb(legGeo, pants, 0.12, 0.95, 0.72, true)
  const armL = mkLimb(limbGeo, cloth, -0.34, 1.62, 0.56)
  const armR = mkLimb(limbGeo, cloth, 0.34, 1.62, 0.56)
  for (const a of [armL, armR]) {
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), skin)
    hand.position.y = -0.62
    a.add(hand)
  }
  if (r() > 0.6) {
    const bag = new THREE.Mesh(bagGeo, new THREE.MeshLambertMaterial({ color: pick(CLOTH) }))
    bag.position.set(0.38, 0.95, 0.02)
    g.add(bag)
  }
  g.userData = { legL, legR, armL, armR, bob: r() * 6 }
  return g
}

function walkPose(p: Person, t: number, moving: number) {
  const s = Math.sin(t) * 0.7 * moving
  p.userData.legL.rotation.x = s
  p.userData.legR.rotation.x = -s
  p.userData.armL.rotation.x = -s * 0.8
  p.userData.armR.rotation.x = s * 0.8
}

const GREENS = ['#2fbf8e', '#27a37a', '#41d1a0', '#1f8f6a']

// Low-poly tree: tapered trunk with two branches and a canopy of several jittered blobs.
function makeTree(r: () => number, pine = false): THREE.Group {
  const g = new THREE.Group()
  const bark = new THREE.MeshLambertMaterial({ color: '#4a2f3a', flatShading: true })
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.19, 1.9, 7), bark)
  trunk.position.y = 0.95
  g.add(trunk)
  // sidewalk tree pit
  const pit = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.12, 10), new THREE.MeshLambertMaterial({ color: '#58427a' }))
  pit.position.y = 0.06
  g.add(pit)
  if (pine) {
    for (let i = 0; i < 4; i++) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(1.25 - i * 0.24, 1.15, 8),
        new THREE.MeshLambertMaterial({ color: GREENS[i % GREENS.length], flatShading: true }),
      )
      cone.position.y = 1.9 + i * 0.7
      cone.rotation.y = r() * 3
      g.add(cone)
    }
    return g
  }
  for (const [bx, bz] of [
    [0.5, 0.1],
    [-0.45, -0.15],
  ]) {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.9, 5), bark)
    branch.position.set(bx * 0.5, 1.9, bz * 0.5)
    branch.rotation.z = bx > 0 ? -0.9 : 0.9
    g.add(branch)
  }
  const blobs: [number, number, number, number][] = [
    [0, 3.0, 0, 1.15],
    [0.85, 2.55, 0.2, 0.85],
    [-0.85, 2.6, -0.1, 0.9],
    [0.15, 3.65, 0.1, 0.8],
    [0.1, 2.5, 0.75, 0.75],
  ]
  blobs.forEach(([x, y, z, rad], i) => {
    const m = new THREE.Mesh(
      new THREE.IcosahedronGeometry(rad, 1),
      new THREE.MeshLambertMaterial({ color: GREENS[(i + Math.floor(r() * 3)) % GREENS.length], flatShading: true }),
    )
    m.position.set(x, y, z)
    m.rotation.set(r() * 3, r() * 3, 0)
    m.scale.set(1, 0.9 + r() * 0.2, 1)
    g.add(m)
  })
  return g
}

/* ------------------------------ the scene ------------------------------ */

type Rig = {
  update: (dt: number, time: number) => void
  resize: (w: number, h: number) => void
  dispose: () => void
}

function buildStreet(canvas: HTMLCanvasElement, reduced: boolean, light: boolean, fontReady: boolean): Rig {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !light, alpha: false, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, light ? 1.25 : 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.localClippingEnabled = true

  const scene = new THREE.Scene()
  const sky = canvasTexture(4, 256, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 256)
    grad.addColorStop(0, '#12154f')
    grad.addColorStop(0.45, '#3b2f8f')
    grad.addColorStop(0.78, '#9a5fb4')
    grad.addColorStop(1, '#ff9a7a')
    g.fillStyle = grad
    g.fillRect(0, 0, 4, 256)
  }).tex
  scene.background = sky
  scene.fog = new THREE.Fog('#3a2f86', 46, 120)

  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 220)

  scene.add(new THREE.HemisphereLight('#8f9cff', '#2a1a4a', 1.25))
  const moon = new THREE.DirectionalLight('#b9c6ff', 1.15)
  moon.position.set(-14, 26, 18)
  scene.add(moon)

  const glowTex = glowTexture()
  const disposables: { dispose: () => void }[] = []

  // ground: road, sidewalk, curb
  const road = new THREE.Mesh(new THREE.PlaneGeometry(220, 60), new THREE.MeshLambertMaterial({ color: '#1a1b49' }))
  road.rotation.x = -Math.PI / 2
  road.position.set(0, 0, 24)
  scene.add(road)
  const walk = new THREE.Mesh(
    new THREE.BoxGeometry(110, 0.2, 3.4),
    new THREE.MeshLambertMaterial({ color: '#7d7cc2' }),
  )
  walk.position.set(0, 0.1, FRONT_Z + 1.7)
  scene.add(walk)
  const curb = new THREE.Mesh(new THREE.BoxGeometry(110, 0.26, 0.28), new THREE.MeshLambertMaterial({ color: '#b9b6ee' }))
  curb.position.set(0, 0.13, FRONT_Z + 3.5)
  scene.add(curb)
  // lane dashes + crosswalk
  const dashMat = new THREE.MeshBasicMaterial({ color: '#fff4dc' })
  for (let i = -8; i <= 8; i++) {
    if (i > 2 && i < 6) continue
    const d = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.2), dashMat)
    d.rotation.x = -Math.PI / 2
    d.position.set(i * 4.2, 0.02, 12)
    scene.add(d)
  }
  for (let i = 0; i < 9; i++) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 5.6), dashMat)
    s.rotation.x = -Math.PI / 2
    s.position.set(14.3 + i * 1.2, 0.02, FRONT_Z + 6.4)
    scene.add(s)
  }

  // shops
  const shopGroups: THREE.Group[] = []
  SHOPS.forEach((def, i) => {
    if (!def) return
    const g = makeShop(def, i, glowTex, fontReady)
    g.position.x = (i - LOT_INDEX) * PITCH
    scene.add(g)
    shopGroups.push(g)
  })

  // distant skyline
  const skyMat = new THREE.MeshBasicMaterial({ color: '#2a2576' })
  const sr = rng(7)
  for (let i = 0; i < 26; i++) {
    const w = 3 + sr() * 5
    const h = 8 + sr() * 22
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3), skyMat)
    b.position.set(-70 + i * 5.6 + sr() * 2, h / 2, -26 - sr() * 8)
    scene.add(b)
  }
  const dots = new THREE.BufferGeometry()
  const pts: number[] = []
  for (let i = 0; i < 160; i++) pts.push(-72 + sr() * 144, 2 + sr() * 24, -24.2)
  dots.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  scene.add(new THREE.Points(dots, new THREE.PointsMaterial({ color: '#ffd27a', size: 0.5, sizeAttenuation: true })))

  // stars and moon
  const starGeo = new THREE.BufferGeometry()
  const sp: number[] = []
  for (let i = 0; i < 260; i++) sp.push(-90 + sr() * 180, 26 + sr() * 50, -70)
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3))
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.5, fog: false, transparent: true, opacity: 0.8 })))
  const moonSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,250,235,1)'), fog: false, depthWrite: false }))
  moonSprite.scale.set(16, 16, 1)
  moonSprite.position.set(-34, 38, -60)
  scene.add(moonSprite)

  // lamps
  const lampMat = new THREE.MeshLambertMaterial({ color: '#2b2c6e' })
  const lampGlow = new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: '#ffd9a0' })
  const lamps: THREE.Sprite[] = []
  for (const x of [-13, -3.4, 3.3, 13]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 5.2, 8), lampMat)
    pole.position.set(x, 2.6, FRONT_Z + 3.1)
    scene.add(pole)
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.07, 0.07), lampMat)
    arm.position.set(x + 0.4, 5.15, FRONT_Z + 3.1)
    scene.add(arm)
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), new THREE.MeshBasicMaterial({ color: '#fff0c8' }))
    bulb.position.set(x + 0.85, 5.05, FRONT_Z + 3.1)
    scene.add(bulb)
    const halo = new THREE.Sprite(lampGlow)
    halo.scale.set(3.4, 3.4, 1)
    halo.position.copy(bulb.position)
    scene.add(halo)
    lamps.push(halo)
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(6.5, 6.5),
      new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }),
    )
    pool.rotation.x = -Math.PI / 2
    pool.position.set(x + 0.5, 0.24, FRONT_Z + 2.2)
    scene.add(pool)
  }

  // street life: a car and a few people
  const carBody = new THREE.Group()
  const carShell = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.8, 1.6), new THREE.MeshLambertMaterial({ color: '#ff5a36' }))
  carShell.position.y = 0.7
  const carTop = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 1.4), new THREE.MeshLambertMaterial({ color: '#ff7a58' }))
  carTop.position.set(-0.1, 1.38, 0)
  carBody.add(carShell, carTop)
  for (const [wx, wz] of [
    [-1.1, 0.8],
    [1.1, 0.8],
    [-1.1, -0.8],
    [1.1, -0.8],
  ]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.28, 12), new THREE.MeshLambertMaterial({ color: '#0b0e2e' }))
    wheel.rotation.x = Math.PI / 2
    wheel.position.set(wx, 0.34, wz)
    carBody.add(wheel)
  }
  const headlight = new THREE.Sprite(lampGlow.clone())
  headlight.scale.set(2.2, 2.2, 1)
  headlight.position.set(1.9, 0.8, 0.5)
  carBody.add(headlight)
  carBody.position.set(-40, 0, 15.5)
  scene.add(carBody)

  // pedestrians on the sidewalk
  const pr = rng(11)
  const people: { p: Person; x0: number; dir: number; speed: number }[] = []
  ;[-17, -11.5, -6.2, 5.6, 12, 17.5].forEach((x, i) => {
    const p = makePerson(pr)
    p.position.set(x, 0.2, FRONT_Z + 1.5 + (i % 3) * 0.55)
    p.rotation.y = i % 2 ? Math.PI / 2 : -Math.PI / 2
    scene.add(p)
    people.push({ p, x0: x, dir: i % 2 ? 1 : -1, speed: 0.25 + pr() * 0.2 })
  })

  // trees along the curb
  const tr = rng(23)
  const trees: THREE.Group[] = []
  ;[-13.6, -4.7, 4.9, 13.4, 20].forEach((x, i) => {
    const t = makeTree(tr, i === 4)
    t.position.set(x, 0.2, FRONT_Z + 3.0)
    t.rotation.y = tr() * 6
    t.scale.setScalar(0.9 + tr() * 0.25)
    scene.add(t)
    trees.push(t)
  })

  /* ---- the lot, and the shop that grows on it ---- */
  const lotX = 0
  const lot = new THREE.Group()
  lot.position.x = lotX
  scene.add(lot)

  const gravel = new THREE.Mesh(new THREE.BoxGeometry(BUILDING_W, 0.22, BUILDING_D), new THREE.MeshLambertMaterial({ color: '#8c6f5a' }))
  gravel.position.y = 0.11
  lot.add(gravel)

  // fence
  const fenceTex = canvasTexture(128, 64, (g) => {
    g.fillStyle = '#ffbe2e'
    g.fillRect(0, 0, 128, 64)
    g.fillStyle = '#0b0e2e'
    for (let i = -2; i < 8; i++) {
      g.beginPath()
      g.moveTo(i * 24, 64)
      g.lineTo(i * 24 + 16, 64)
      g.lineTo(i * 24 + 48, 0)
      g.lineTo(i * 24 + 32, 0)
      g.closePath()
      g.fill()
    }
  }).tex
  fenceTex.wrapS = THREE.RepeatWrapping
  fenceTex.repeat.set(3, 1)
  const fenceGroup = new THREE.Group()
  const fenceL = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.3, 0.12), new THREE.MeshLambertMaterial({ map: fenceTex }))
  fenceL.position.set(-1.9, 0.85, FRONT_Z + 0.5)
  const fenceR = fenceL.clone()
  fenceR.position.x = 1.9
  fenceGroup.add(fenceL, fenceR)
  for (const [cx, cz] of [
    [-0.55, FRONT_Z + 0.9],
    [0.55, FRONT_Z + 1.2],
  ]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 10), new THREE.MeshLambertMaterial({ color: '#ff5a36' }))
    cone.position.set(cx, 0.55, cz)
    fenceGroup.add(cone)
  }
  const mound = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.7, 7), new THREE.MeshLambertMaterial({ color: '#a88367' }))
  mound.position.set(1.9, 0.55, -1.4)
  fenceGroup.add(mound)
  lot.add(fenceGroup)

  // billboard (name goes here before the shop exists)
  const billboardSign = canvasTexture(900, 360, () => undefined)
  const billboard = new THREE.Group()
  const bMat = new THREE.MeshBasicMaterial({ map: billboardSign.tex })
  const bBoard = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 2.12), bMat)
  bBoard.position.set(0, 6.2, 0.4)
  const bBack = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.3, 0.2), new THREE.MeshLambertMaterial({ color: '#0b0e2e' }))
  bBack.position.set(0, 6.2, 0.28)
  billboard.add(bBack, bBoard)
  for (const px of [-2.2, 2.2]) {
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.2, 0.16), new THREE.MeshLambertMaterial({ color: '#2b2c6e' }))
    pole.position.set(px, 2.6, 0.2)
    billboard.add(pole)
  }
  const billboardGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: '#ffbe2e', opacity: 0.35 }),
  )
  billboardGlow.scale.set(10, 6, 1)
  billboardGlow.position.set(0, 6.2, 0.8)
  billboard.add(billboardGlow)
  lot.add(billboard)

  // proposal paper
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 2.9),
    new THREE.MeshBasicMaterial({ map: paperTexture(), side: THREE.DoubleSide, transparent: true }),
  )
  paper.position.set(0, 8.6, 1.4)
  lot.add(paper)

  // shell (clipped so it rises like a wall being built)
  const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)
  const lotFacade = facadeTextures('#f1ead8', LOT_H, 131, 0.7)
  const lotSide = new THREE.MeshLambertMaterial({ color: '#cfc6b0', clippingPlanes: [clip] })
  const lotFront = new THREE.MeshLambertMaterial({
    map: lotFacade.map,
    emissiveMap: lotFacade.emissive,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0,
    clippingPlanes: [clip],
  })
  const lotRoof = new THREE.MeshLambertMaterial({ color: '#b9b09a', clippingPlanes: [clip] })
  const shell = new THREE.Mesh(new THREE.BoxGeometry(BUILDING_W, LOT_H, BUILDING_D), [lotSide, lotSide, lotRoof, lotSide, lotFront, lotSide])
  shell.position.y = LOT_H / 2
  lot.add(shell)

  // storefront, awning, sign, open neon
  const lotInterior = new THREE.MeshBasicMaterial({ map: storeInterior(99, '#ffd68a'), transparent: true, opacity: 0 })
  const interiorM = new THREE.Mesh(new THREE.PlaneGeometry(BUILDING_W - 1.3, 2.7), lotInterior)
  interiorM.position.set(0, 1.7, FRONT_Z + 0.02)
  const lotFrame = new THREE.Mesh(new THREE.PlaneGeometry(BUILDING_W - 1.1, 2.9), new THREE.MeshLambertMaterial({ color: '#0b0e2e', transparent: true, opacity: 0 }))
  lotFrame.position.set(0, 1.7, FRONT_Z + 0.01)
  const lotAwningMat = new THREE.MeshLambertMaterial({ map: stripedAwning('#38d9a0', '#fff4dc') })
  const lotAwning = new THREE.Mesh(new THREE.BoxGeometry(BUILDING_W - 0.5, 0.1, 1.5), lotAwningMat)
  lotAwning.position.set(0, 3.45, FRONT_Z + 0.65)
  lotAwning.rotation.x = 0.38
  const shopSign = canvasTexture(640, 150, () => undefined)
  const shopBoard = new THREE.Mesh(new THREE.PlaneGeometry(BUILDING_W - 1.2, 1.4), new THREE.MeshBasicMaterial({ map: shopSign.tex, transparent: true }))
  shopBoard.position.set(0, 4.35, FRONT_Z + 0.04)
  const openNeon = canvasTexture(256, 96, () => undefined)
  const openMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.52), new THREE.MeshBasicMaterial({ map: openNeon.tex, transparent: true }))
  openMesh.position.set(1.6, 2.4, FRONT_Z + 0.08)
  const spillLot = new THREE.Mesh(
    new THREE.PlaneGeometry(BUILDING_W + 1.5, 3),
    new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }),
  )
  spillLot.rotation.x = -Math.PI / 2
  spillLot.position.set(0, 0.22, FRONT_Z + 1.6)
  const shopParts = new THREE.Group()
  shopParts.add(lotFrame, interiorM, lotAwning, shopBoard, openMesh, spillLot)
  lot.add(shopParts)

  // scaffold
  const scaffold = new THREE.Group()
  const steel = new THREE.MeshLambertMaterial({ color: '#c9ccf5' })
  const sx = BUILDING_W / 2 + 0.2
  for (const px of [-sx, -sx / 3, sx / 3, sx]) {
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.1, LOT_H + 0.6, 0.1), steel)
    pole.position.set(px, (LOT_H + 0.6) / 2, FRONT_Z + 1.2)
    scaffold.add(pole)
  }
  for (let lvl = 1; lvl <= 4; lvl++) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(BUILDING_W + 0.6, 0.08, 0.08), steel)
    beam.position.set(0, lvl * 2.2, FRONT_Z + 1.2)
    scaffold.add(beam)
    const plank = new THREE.Mesh(new THREE.BoxGeometry(BUILDING_W + 0.6, 0.06, 1.1), new THREE.MeshLambertMaterial({ color: '#c08a4a' }))
    plank.position.set(0, lvl * 2.2 - 0.04, FRONT_Z + 0.65)
    scaffold.add(plank)
  }
  const brace = new THREE.Mesh(new THREE.BoxGeometry(0.07, 9.4, 0.07), steel)
  brace.position.set(0, 4.6, FRONT_Z + 1.2)
  brace.rotation.z = 0.62
  scaffold.add(brace)
  scaffold.visible = false
  lot.add(scaffold)

  // step 5: visitors walk to the door and step inside, while the shop glows
  const vr = rng(77)
  const VISITORS = 9
  const DOOR_X = 1.49
  const visitors: { p: Person; side: number; doorX: number; offset: number; lane: number }[] = []
  for (let i = 0; i < VISITORS; i++) {
    const p = makePerson(vr)
    p.visible = false
    scene.add(p)
    visitors.push({ p, side: i % 2 ? 1 : -1, doorX: DOOR_X + (vr() - 0.5) * 0.3, offset: i / VISITORS, lane: FRONT_Z + 1.25 + vr() * 1.3 })
  }
  // step 3: planning. A blueprint floats over the lot and a ghost wireframe previews the building.
  const bpLabels = { note: '', stamp: sceneInput.stamp, plan: sceneInput.plan }
  const bpMat = new THREE.MeshBasicMaterial({ map: blueprintTexture(0, bpLabels, fontReady), side: THREE.DoubleSide, transparent: true })
  const blueprint = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 4.5), bpMat)
  blueprint.position.set(0, 6.9, 1.9)
  blueprint.visible = false
  lot.add(blueprint)
  const bpFrame = new THREE.Mesh(new THREE.PlaneGeometry(6.9, 4.8), new THREE.MeshBasicMaterial({ color: '#0b0e2e', side: THREE.DoubleSide, transparent: true }))
  bpFrame.position.set(0, 6.9, 1.86)
  bpFrame.visible = false
  lot.add(bpFrame)
  const ghostMat = new THREE.LineBasicMaterial({ color: '#8fd0ff', transparent: true, opacity: 0 })
  const ghost = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(BUILDING_W, LOT_H, BUILDING_D)), ghostMat)
  ghost.position.y = LOT_H / 2
  const ghostDoor = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.6, 2.8, 0.05)), ghostMat)
  ghostDoor.position.set(0, 1.7, FRONT_Z + 0.03)
  const ghostGroup = new THREE.Group()
  ghostGroup.add(ghost, ghostDoor)
  ghostGroup.visible = false
  lot.add(ghostGroup)
  let bpPhases = [bpMat.map as THREE.Texture, blueprintTexture(1, bpLabels, fontReady), blueprintTexture(2, bpLabels, fontReady)]
  let bpPhase = 0

  // the shop door: a real door the visitors walk through (opens while someone enters)
  const doorG = new THREE.Group()
  doorG.position.set(DOOR_X, 0.2, FRONT_Z + 0.06)
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.34, 2.5, 0.1), new THREE.MeshLambertMaterial({ color: '#0b0e2e' }))
  doorFrame.position.y = 1.25
  const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 2.34), new THREE.MeshBasicMaterial({ color: '#ffe2a0' }))
  doorGlow.position.set(0, 1.2, 0.056)
  const leafPivot = new THREE.Group()
  leafPivot.position.set(-0.54, 0, 0.07)
  const leafMat = new THREE.MeshLambertMaterial({ color: '#232a7a', side: THREE.DoubleSide })
  const leaf = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 2.34), leafMat)
  leaf.position.set(0.54, 1.2, 0)
  const leafGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.2), new THREE.MeshBasicMaterial({ color: '#ffd98a', side: THREE.DoubleSide }))
  leafGlass.position.set(0.54, 1.45, 0.006)
  const handle = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: '#ffbe2e' }))
  handle.position.set(0.95, 1.1, 0.04)
  leafPivot.add(leaf, leafGlass, handle)
  doorG.add(doorFrame, doorGlow, leafPivot)
  doorG.visible = false
  lot.add(doorG)
  let doorAngle = 0
  const beam = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: '#ffd27a', opacity: 0 }),
  )
  beam.scale.set(18, 15, 1)
  beam.position.set(0, 4.2, FRONT_Z + 0.9)
  lot.add(beam)
  const shopLight = new THREE.PointLight('#ffcf7a', 0, 16, 1.6)
  shopLight.position.set(0, 2.6, FRONT_Z + 2.4)
  lot.add(shopLight)
  const sparkGeo = new THREE.BufferGeometry()
  const sparkBase: number[] = []
  for (let i = 0; i < 46; i++) {
    const ang = vr() * Math.PI * 2
    const rad = 2.4 + vr() * 3.2
    sparkBase.push(Math.cos(ang) * rad, 3 + vr() * 5, FRONT_Z + 0.8 + Math.sin(ang) * 1.2)
  }
  sparkGeo.setAttribute('position', new THREE.Float32BufferAttribute(sparkBase.slice(), 3))
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ color: '#fff1b8', size: 0.28, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }))
  lot.add(sparks)
  const otherFronts: THREE.MeshLambertMaterial[] = []
  const otherInteriors: THREE.MeshBasicMaterial[] = []
  shopGroups.forEach((g) => {
    g.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh) return
      if (Array.isArray(m.material) && m.material.length === 6) otherFronts.push(m.material[4] as THREE.MeshLambertMaterial)
      else if ((m.material as THREE.MeshBasicMaterial).map && m.geometry.type === 'PlaneGeometry' && m.position.y === 1.7 && m.position.z === FRONT_Z + 0.02)
        otherInteriors.push(m.material as THREE.MeshBasicMaterial)
    })
  })
  const hemi = scene.children.find((c) => (c as THREE.HemisphereLight).isHemisphereLight) as THREE.HemisphereLight
  const fontDraw = { ready: fontReady }
  let lastVersion = -1
  let bpBuilt = ''
  const redrawSigns = () => {
    const label = sceneInput.name.trim() || sceneInput.placeholder
    drawSign(billboardSign.g, 900, 360, label, '#0b0e2e', sceneInput.name.trim() ? sceneInput.accent : '#ffbe2e', '#ffbe2e', fontDraw.ready)
    billboardSign.tex.needsUpdate = true
    drawSign(shopSign.g, 640, 150, sceneInput.name.trim() || sceneInput.placeholder, sceneInput.accent, '#0b0e2e', '#fff4dc', fontDraw.ready)
    shopSign.tex.needsUpdate = true
    const g = openNeon.g
    g.clearRect(0, 0, 256, 96)
    g.fillStyle = '#0b0e2e'
    g.beginPath()
    g.roundRect(0, 0, 256, 96, 18)
    g.fill()
    g.strokeStyle = '#ff5a36'
    g.lineWidth = 6
    g.beginPath()
    g.roundRect(8, 8, 240, 80, 12)
    g.stroke()
    g.fillStyle = '#ff7a58'
    g.font = `46px ${fontDraw.ready ? BUNGEE : '"Arial Black", sans-serif'}`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(sceneInput.open, 128, 50)
    openNeon.tex.needsUpdate = true
    // neighbouring shop names follow the language
    shopGroups.forEach((g, k) => {
      const sg = g.userData.sign as { g: CanvasRenderingContext2D; tex: THREE.Texture }
      const def = g.userData.def as ShopDef
      drawSign(sg.g, 640, 150, sceneInput.shops[k] ?? def.name, '#0b0e2e', def.awning[0], def.awning[0], fontDraw.ready)
      sg.tex.needsUpdate = true
    })
    // blueprint labels follow the language
    const bpKey = `${sceneInput.plan}|${sceneInput.stamp}|${fontDraw.ready}`
    if (bpKey !== bpBuilt) {
      bpBuilt = bpKey
      bpLabels.plan = sceneInput.plan
      bpLabels.stamp = sceneInput.stamp
      bpPhases.forEach((t) => t.dispose())
      bpPhases = [0, 1, 2].map((ph) => blueprintTexture(ph, bpLabels, fontDraw.ready))
      bpMat.map = bpPhases[bpPhase]
      bpMat.needsUpdate = true
    }
    // awning colour follows the segment
    lotAwningMat.map = stripedAwning(sceneInput.accent, '#fff4dc')
    lotAwningMat.needsUpdate = true
  }

  const settleFont = () => {
    if (fontDraw.ready || !document.fonts) return
    const family = getComputedStyle(document.body).getPropertyValue('--font-bungee').trim()
    if (!family) return
    document.fonts.load(`40px ${family}`).then(() => {
      BUNGEE = `${family}, "Arial Black", sans-serif`
      fontDraw.ready = true
      lastVersion = -1
    })
  }
  settleFont()

  /* ---- camera rig ---- */
  let aspect = 1
  let viewW = 1
  let viewH = 1
  let viewLift = 0
  let cardEl: Element | null = null
  let cardTop = 0.5
  const target = new THREE.Vector3(0, 4.6, 0)
  const pos = new THREE.Vector3(0, 8, 30)
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
  const onMove = (e: PointerEvent) => {
    mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2
    mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2
  }
  if (!reduced && !light) window.addEventListener('pointermove', onMove, { passive: true })

  const heroDistance = () => {
    const fov = THREE.MathUtils.degToRad(camera.fov)
    const half = aspect >= 1 ? 22 : 8.5
    return half / (Math.tan(fov / 2) * Math.max(aspect, 0.3))
  }

  const lookTarget = new THREE.Vector3()

  const update = (dt: number, time: number) => {
    if (lastVersion !== sceneInput.version) {
      lastVersion = sceneInput.version
      redrawSigns()
    }
    const scroll = readStreetScroll()
    const raw = clamp(scroll.build, 0, 5)
    const b = mapBuild(raw)

    // lot stages
    const fenceOn = 1 - smooth(1.55, 1.95, b)
    fenceGroup.visible = fenceOn > 0.01
    fenceGroup.scale.y = Math.max(0.001, fenceOn)
    billboard.visible = fenceOn > 0.01
    billboard.position.y = (1 - fenceOn) * -3.5
    const flick = sceneInput.name.trim() || reduced ? 1 : 0.78 + 0.22 * Math.sin(time * 9) * Math.sin(time * 3.1)
    billboardGlow.material.opacity = 0.3 * flick * fenceOn
    bMat.color.setScalar(flick)

    const paperIn = smooth(0.55, 0.95, b) * (1 - smooth(1.2, 1.55, raw))
    paper.visible = paperIn > 0.01
    paper.scale.setScalar(Math.max(0.001, paperIn))
    paper.position.y = 7.2 + Math.sin(time * 1.4) * 0.15 - (1 - paperIn) * 1.6
    paper.rotation.y = Math.sin(time * 0.8) * 0.35

    // planning: blueprint in, sticky notes, validated stamp, then it folds away as construction starts
    const planIn = smooth(1.55, 2.0, raw) * (1 - smooth(2.4, 2.75, raw))
    blueprint.visible = planIn > 0.01
    bpFrame.visible = blueprint.visible
    blueprint.scale.setScalar(Math.max(0.001, planIn))
    bpFrame.scale.setScalar(Math.max(0.001, planIn))
    blueprint.position.y = 6.9 + Math.sin(time * 1.2) * 0.12 - (1 - planIn) * 1.4
    bpFrame.position.y = blueprint.position.y
    blueprint.rotation.y = bpFrame.rotation.y = Math.sin(time * 0.7) * 0.12
    const phase = raw > 2.2 ? 2 : raw > 1.85 ? 1 : 0
    if (phase !== bpPhase) {
      bpPhase = phase
      bpMat.map = bpPhases[phase]
      bpMat.needsUpdate = true
    }
    const ghostOn = smooth(1.5, 1.9, raw) * (1 - smooth(2.5, 3.0, raw))
    ghostGroup.visible = ghostOn > 0.01
    ghostMat.opacity = 0.75 * ghostOn * (reduced ? 1 : 0.85 + 0.15 * Math.sin(time * 3))
    ghostGroup.scale.y = Math.max(0.001, ghostOn)

    const rise = smooth(1.15, 2.2, b)
    clip.constant = 0.01 + rise * (LOT_H + 0.4)
    shell.visible = rise > 0.001
    const scaf = smooth(1.1, 1.5, b) * (1 - smooth(2.5, 2.85, b))
    scaffold.visible = scaf > 0.01
    scaffold.scale.set(1, Math.max(0.001, scaf), 1)

    const awn = smooth(2.3, 2.65, b)
    lotAwning.scale.set(1, 1, Math.max(0.001, awn))
    lotAwning.visible = awn > 0.01
    const signOn = smooth(2.55, 2.85, b)
    shopBoard.visible = signOn > 0.01
    shopBoard.scale.setScalar(Math.max(0.001, signOn))
    const glow = smooth(2.7, 3, b)
    lotInterior.opacity = glow
    lotFrame.material.opacity = smooth(2.4, 2.7, b)
    lotFrame.visible = lotFrame.material.opacity > 0.01
    interiorM.visible = glow > 0.01
    lotFront.emissiveIntensity = glow
    ;(spillLot.material as THREE.MeshBasicMaterial).opacity = 0.55 * glow
    openMesh.visible = glow > 0.4
    ;(openMesh.material as THREE.MeshBasicMaterial).opacity = glow * (reduced ? 1 : 0.8 + 0.2 * Math.sin(time * 5))

    // step 5: the shop glows, the rest of the street dims, visitors go inside
    const spot = smooth(3.15, 3.85, b)
    const pulse = reduced ? 1 : 0.88 + 0.12 * Math.sin(time * 2.4)
    if (hemi) hemi.intensity = 1.25 - 0.7 * spot
    moon.intensity = 1.15 - 0.7 * spot
    otherFronts.forEach((m) => (m.emissiveIntensity = 1 - 0.7 * spot))
    otherInteriors.forEach((m) => m.color.setScalar(1 - 0.55 * spot))
    lotFront.emissiveIntensity = glow * (1 + 0.9 * spot)
    ;(spillLot.material as THREE.MeshBasicMaterial).opacity = (0.55 + 0.35 * spot * pulse) * glow
    beam.material.opacity = 0.85 * spot * pulse
    shopLight.intensity = 70 * spot * pulse
    sparks.material.opacity = 0.9 * spot
    sparks.rotation.y = reduced ? 0 : Math.sin(time * 0.4) * 0.15
    if (!reduced) {
      const sp = sparkGeo.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < sp.count; i++) sp.setY(i, sparkBase[i * 3 + 1] + Math.sin(time * 1.3 + i) * 0.35)
      sp.needsUpdate = true
    }
    shopBoard.scale.setScalar(Math.max(0.001, signOn) * (1 + 0.035 * spot * (pulse - 0.88) / 0.12))
    const crowd = Math.floor(VISITORS * smooth(3.2, 3.7, b) + 0.001)
    let doorWant = 0
    visitors.forEach((v, i) => {
      v.p.visible = i < crowd
      if (!v.p.visible) return
      const cycle = 13
      const u = ((time + v.offset * cycle) % cycle) / cycle
      const startX = v.side * 15
      const along = clamp(u / 0.72)
      const x = lerp(startX, v.doorX, along)
      let z = v.lane
      let moving = 1
      let yaw = v.side > 0 ? -Math.PI / 2 : Math.PI / 2
      if (u > 0.72) {
        const t2 = clamp((u - 0.72) / 0.2)
        z = lerp(v.lane, FRONT_Z + 0.12, t2)
        yaw = Math.PI
        if (u > 0.92) v.p.visible = false // stepped through the door
        if (u > 0.8 && u < 0.95) doorWant = 1
      }
      if (reduced) moving = 0
      v.p.position.set(x, 0.2, z)
      v.p.rotation.y = yaw
      v.p.scale.setScalar(0.95)
      walkPose(v.p, time * 7 + i, moving)
    })
    doorG.visible = glow > 0.4
    doorAngle += ((doorWant ? 1.25 : 0) - doorAngle) * (reduced ? 1 : 0.12)
    leafPivot.rotation.y = -doorAngle

    // street life
    if (!reduced) {
      carBody.position.x = ((time * 3.2 + 40) % 100) - 50
      lamps.forEach((s, i) => (s.material.opacity = 0.9 + 0.1 * Math.sin(time * 2.1 + i)))
      people.forEach(({ p, x0, dir, speed }, i) => {
        const x = x0 + Math.sin(time * speed * 0.35 + i) * 1.8 * dir
        p.position.x = x
        p.rotation.y = Math.cos(time * speed * 0.35 + i) * dir > 0 ? Math.PI / 2 : -Math.PI / 2
        walkPose(p, time * 5 + i * 2, 0.8)
      })
      trees.forEach((t, i) => (t.rotation.z = Math.sin(time * 0.8 + i * 1.7) * 0.012))
    }

    // camera
    const d = heroDistance()
    const through = smooth(0, 1, Math.min(b, 3) / 3)
    // On wide screens the headline sign sits left, so the lot is nudged to the right of centre.
    const shift = aspect > 1.25 ? -5.5 : 0
    const wide = new THREE.Vector3(shift, 7.8, d)
    const mixToClose = smooth(0, 0.6, scroll.enter)
    // Portrait: the step card covers the lower half, so pull back a little and lift the picture into the free band above it.
    const portrait = aspect < 0.9 ? 1 : 0
    const pull = 1 + 0.3 * portrait * mixToClose
    const close = new THREE.Vector3(lerp(0, 3.6, through), lerp(5.4, 6.8, through), d * lerp(0.56, 0.6, through) * (1 + 0.16 * spot) * pull)
    if (portrait) {
      cardEl ??= document.querySelector('#como-funciona .enamel')
      const top = cardEl ? clamp(cardEl.getBoundingClientRect().top / Math.max(window.innerHeight, 1), 0.3, 0.75) : 0.5
      cardTop += (top - cardTop) * (reduced ? 1 : 0.15)
    }
    // The taller the card (later steps), the higher the shop has to sit to stay in view.
    const lift = Math.round(viewH * (0.1 + Math.max(0, 0.5 - cardTop) * 2) * portrait * mixToClose)
    if (lift !== viewLift) {
      viewLift = lift
      if (lift > 0) camera.setViewOffset(viewW, viewH, 0, lift, viewW, viewH)
      else camera.clearViewOffset()
      camera.updateProjectionMatrix()
    }
    pos.lerpVectors(wide, close, mixToClose)
    lookTarget.set(lerp(shift, 0.4, mixToClose), lerp(5.3, 4.1, mixToClose), 0)
    const k = reduced ? 1 : 1 - Math.pow(0.0015, dt)
    target.lerp(lookTarget, k)
    camera.position.x += (pos.x + mouse.x * 0.9 - camera.position.x) * k
    camera.position.y += (pos.y - mouse.y * 0.35 - camera.position.y) * k
    camera.position.z += (pos.z - camera.position.z) * k
    mouse.x += (mouse.tx - mouse.x) * 0.05
    mouse.y += (mouse.ty - mouse.y) * 0.05
    camera.lookAt(target)
    renderer.render(scene, camera)
  }

  const resize = (w: number, h: number) => {
    aspect = w / Math.max(h, 1)
    viewW = w
    viewH = h
    viewLift = 0
    camera.clearViewOffset()
    camera.aspect = aspect
    camera.fov = aspect < 1 ? 46 : 34
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    camera.position.set(0, 7.5, heroDistance())
  }

  return {
    update,
    resize,
    dispose: () => {
      window.removeEventListener('pointermove', onMove)
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh
        mesh.geometry?.dispose?.()
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
        else mat?.dispose?.()
      })
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
    },
  }
}

export default function StreetScene({ onFallback }: { onFallback: () => void }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const nav = navigator as Navigator & { deviceMemory?: number }
    const weak = (nav.hardwareConcurrency ?? 8) <= 2 || (nav.deviceMemory ?? 8) <= 2
    const mobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 760
    if (weak) {
      onFallback()
      return
    }

    let rig: Rig
    try {
      rig = buildStreet(canvas, reduced, mobile, false)
    } catch (error) {
      console.error('[street] WebGL scene failed, using the flat fallback', error)
      onFallback()
      return
    }

    const rua = document.getElementById('rua')
    let visible = true
    const measure = () => {
      const w = wrap.clientWidth
      const h = wrap.clientHeight
      rig.resize(w, h)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(wrap)

    const io = rua
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting
          wrap.style.visibility = visible ? 'visible' : 'hidden'
        })
      : null
    if (rua && io) io.observe(rua)

    let raf = 0
    let last = performance.now()
    const start = last
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!visible || document.hidden) {
        last = now
        return
      }
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      rig.update(dt, (now - start) / 1000)
    }
    if (reduced) {
      // Static: re-render only when the scroll or the sign text changes.
      const once = () => rig.update(1, 0)
      once()
      window.addEventListener('scroll', once, { passive: true })
      const poll = window.setInterval(once, 400)
      return () => {
        window.clearInterval(poll)
        window.removeEventListener('scroll', once)
        ro.disconnect()
        io?.disconnect()
        rig.dispose()
      }
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io?.disconnect()
      rig.dispose()
    }
  }, [onFallback])

  return (
    <div ref={wrapRef} className="street-canvas" aria-hidden>
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  )
}
