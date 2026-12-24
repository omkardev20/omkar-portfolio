import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import { projects } from '../data'

type SelectHandler = (id: string) => void

type Exhibit = {
  id: string
  group: THREE.Group
  baseY: number
  glow: THREE.PointLight
  materials: THREE.MeshStandardMaterial[]
}

export class WorkshopScene {
  private renderer: THREE.WebGLRenderer
  private composer: EffectComposer
  private labels: CSS2DRenderer
  private scene = new THREE.Scene()
  private camera: THREE.PerspectiveCamera
  private frame = 0
  private start = performance.now()
  private pointer = new THREE.Vector2()
  private raycaster = new THREE.Raycaster()
  private exhibits: Exhibit[] = []
  private pickables: THREE.Object3D[] = []
  private leds: THREE.MeshStandardMaterial[] = []
  private clockHand: THREE.Object3D | null = null
  private orbiters: THREE.Object3D[] = []
  private dust: THREE.Points | null = null
  private dragging = false
  private moved = false
  private lastX = 0
  private lastY = 0
  private yaw = 0.08
  private targetYaw = 0.08
  private pitch = 0.28
  private targetPitch = 0.28
  private scroll = 0
  private hovered: string | null = null
  private selected: string | null = null
  private onSelect: SelectHandler
  private canvas: HTMLCanvasElement
  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  private disposed = false

  constructor(canvas: HTMLCanvasElement, labelHost: HTMLElement, onSelect: SelectHandler) {
    this.canvas = canvas
    this.onSelect = onSelect
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.08

    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 90)
    this.scene.background = new THREE.Color(0x0c1018)
    this.scene.fog = new THREE.FogExp2(0x0c1018, 0.028)

    this.composer = new EffectComposer(this.renderer)
    this.composer.addPass(new RenderPass(this.scene, this.camera))
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.12, 0.28, 0.62))
    this.composer.addPass(new OutputPass())

    this.labels = new CSS2DRenderer()
    this.labels.domElement.className = 'workshop-labels'
    labelHost.appendChild(this.labels.domElement)

    this.buildWorld()
    this.bind()
    this.resize()
    this.tick()
  }

  setSelected(id: string | null) {
    this.selected = id
    this.exhibits.forEach((exhibit) => {
      const active = exhibit.id === id
      exhibit.materials.forEach((material) => {
        material.emissiveIntensity = active ? 1.55 : 0.62
      })
      exhibit.glow.intensity = active ? 8 : 3.4
      exhibit.group.scale.setScalar(active ? 1.42 : 1.32)
    })
  }

  dispose() {
    this.disposed = true
    cancelAnimationFrame(this.frame)
    window.removeEventListener('resize', this.resize)
    window.removeEventListener('scroll', this.onScroll)
    window.removeEventListener('pointerup', this.onPointerUp)
    window.removeEventListener('pointermove', this.onPointerMove)
    this.canvas.removeEventListener('pointerdown', this.onPointerDown)
    this.canvas.removeEventListener('pointerleave', this.onPointerLeave)
    this.labels.domElement.remove()
    this.composer.dispose()
    this.renderer.dispose()
    this.scene.traverse((object) => {
      const mesh = object as THREE.Mesh
      mesh.geometry?.dispose()
      const material = mesh.material
      if (Array.isArray(material)) material.forEach((item) => item.dispose())
      else material?.dispose()
    })
  }

  private buildWorld() {
    this.scene.add(new THREE.HemisphereLight(0xd5def2, 0x1a140c, 0.95))
    const key = new THREE.DirectionalLight(0xffe6c4, 2.1)
    key.position.set(5, 9, 4)
    this.scene.add(key)
    const rim = new THREE.DirectionalLight(0x7aa2ff, 0.7)
    rim.position.set(-6, 3, -4)
    this.scene.add(rim)

    this.scene.add(this.makeSky())
    this.scene.add(this.makeStars())
    this.dust = this.makeDust()
    this.scene.add(this.dust)

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(8.6, 72),
      new THREE.MeshStandardMaterial({
        color: 0x101018,
        metalness: 0.72,
        roughness: 0.28,
      }),
    )
    floor.rotation.x = -Math.PI / 2
    this.scene.add(floor)

    const rimRing = new THREE.Mesh(
      new THREE.TorusGeometry(8.55, 0.045, 12, 120),
      new THREE.MeshStandardMaterial({
        color: 0xe4b15a,
        emissive: 0x8a6230,
        emissiveIntensity: 1.1,
        metalness: 0.4,
        roughness: 0.25,
      }),
    )
    rimRing.rotation.x = Math.PI / 2
    rimRing.position.y = 0.03
    this.scene.add(rimRing)

    const grid = new THREE.GridHelper(16, 28, 0x2a3348, 0x161822)
    grid.position.y = 0.01
    this.scene.add(grid)

    this.addDesk()
    this.addLaptop()
    this.addPhone()
    this.addRack()

    const exhibitSpots: Record<string, [number, number, number]> = {
      vistora: [-2.55, 0, 1.15],
      slotsync: [-0.85, 0, 1.45],
      crackit: [0.95, 0, 1.45],
      nexashop: [2.6, 0, 1.15],
    }

    projects.forEach((project) => {
      const group = this.makeExhibit(project.id, project.color)
      const spot = exhibitSpots[project.id] ?? [0, 0, -2]
      group.position.set(spot[0], spot[1], spot[2])
      group.rotation.y = spot[0] * -0.12
      group.scale.setScalar(1.32)
      this.scene.add(group)

      const label = document.createElement('div')
      label.className = 'model-label'
      label.textContent = project.name
      const tag = new CSS2DObject(label)
      tag.position.set(0, 2.15, 0)
      group.add(tag)

      const glow = new THREE.PointLight(project.color, 3.4, 5.5)
      glow.position.set(0, 1.7, 0)
      group.add(glow)

      const materials: THREE.MeshStandardMaterial[] = []
      group.traverse((object) => {
        const mesh = object as THREE.Mesh
        if (!mesh.isMesh) return
        mesh.userData.id = project.id
        this.pickables.push(mesh)
        const material = mesh.material
        if (material instanceof THREE.MeshStandardMaterial && material.emissive.getHex() !== 0) {
          materials.push(material)
        }
      })

      this.exhibits.push({ id: project.id, group, baseY: 0, glow, materials })
    })
  }

  private makeSky() {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 512
    const ctx = canvas.getContext('2d')
    if (!ctx) return new THREE.Group()
    const gradient = ctx.createLinearGradient(0, 0, 0, 512)
    gradient.addColorStop(0, '#1a2438')
    gradient.addColorStop(0.45, '#101624')
    gradient.addColorStop(1, '#0c1018')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 1024, 512)
    const blobs: Array<[number, number, number, string]> = [
      [220, 140, 180, 'rgba(120, 150, 210, 0.2)'],
      [760, 90, 160, 'rgba(228, 177, 90, 0.16)'],
      [520, 200, 210, 'rgba(143, 191, 176, 0.12)'],
    ]
    blobs.forEach(([x, y, r, color]) => {
      const blob = ctx.createRadialGradient(x, y, 10, x, y, r)
      blob.addColorStop(0, color)
      blob.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = blob
      ctx.fillRect(0, 0, 1024, 512)
    })
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return new THREE.Mesh(
      new THREE.SphereGeometry(42, 32, 20),
      new THREE.MeshBasicMaterial({ map: texture, side: THREE.BackSide, fog: false }),
    )
  }

  private makeStars() {
    const count = 1200
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      const radius = 18 + Math.random() * 20
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI * 0.55
      positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius
      positions[i * 3 + 1] = Math.cos(phi) * radius * 0.7 + 2
      positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return new THREE.Points(
      geometry,
      new THREE.PointsMaterial({ color: 0xe7eeff, size: 0.05, transparent: true, opacity: 0.9 }),
    )
  }

  private makeDust() {
    const count = 280
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 16
      positions[i * 3 + 1] = Math.random() * 6
      positions[i * 3 + 2] = (Math.random() - 0.5) * 16
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color: 0xe4b15a,
        size: 0.035,
        transparent: true,
        opacity: 0.45,
      }),
    )
  }

  private addDesk() {
    const desk = new THREE.Mesh(
      new RoundedBoxGeometry(3.4, 0.12, 1.8, 3, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x2a241c, metalness: 0.25, roughness: 0.55 }),
    )
    desk.position.set(0.1, 0.72, -2.55)
    this.scene.add(desk)

    const legMat = new THREE.MeshStandardMaterial({ color: 0x1a1814, metalness: 0.5, roughness: 0.4 })
    ;[
      [-1.3, 0.36, -3.2],
      [1.5, 0.36, -3.2],
      [-1.3, 0.36, -1.9],
      [1.5, 0.36, -1.9],
    ].forEach(([x, y, z]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), legMat)
      leg.position.set(x, y, z)
      this.scene.add(leg)
    })
  }

  private addLaptop() {
    const group = new THREE.Group()
    const body = new THREE.Mesh(
      new RoundedBoxGeometry(1.7, 0.06, 1.15, 3, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x2c3038, metalness: 0.7, roughness: 0.28 }),
    )
    body.position.y = 0.03
    group.add(body)

    const keyMat = new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.6 })
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 11; col += 1) {
        const key = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, 0.11), keyMat)
        key.position.set(-0.62 + col * 0.125, 0.07, -0.28 + row * 0.14)
        group.add(key)
      }
    }

    const pad = new THREE.Mesh(
      new RoundedBoxGeometry(0.42, 0.012, 0.28, 2, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x3a404a, metalness: 0.4, roughness: 0.35 }),
    )
    pad.position.set(0, 0.068, 0.38)
    group.add(pad)

    const lid = new THREE.Group()
    const shell = new THREE.Mesh(
      new RoundedBoxGeometry(1.7, 1.08, 0.05, 3, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x242830, metalness: 0.65, roughness: 0.3 }),
    )
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.52, 0.9),
      new THREE.MeshBasicMaterial({
        map: this.screenTexture(
          ['workshop.ts', 'react  native', 'fastify   spring', 'auth  roles  tests'],
          '#8fbfb0',
        ),
        toneMapped: false,
      }),
    )
    screen.position.z = 0.03
    lid.add(shell, screen)
    lid.position.set(0, 0.56, -0.54)
    lid.rotation.x = -0.22
    group.add(lid)

    group.position.set(0.05, 0.78, -2.65)
    group.scale.setScalar(0.82)
    this.scene.add(group)
  }

  private addPhone() {
    const group = new THREE.Group()
    const body = new THREE.Mesh(
      new RoundedBoxGeometry(0.34, 0.68, 0.05, 3, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x12141a, metalness: 0.6, roughness: 0.3 }),
    )
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 0.56),
      new THREE.MeshBasicMaterial({
        map: this.screenTexture(['inXits', 'slots', 'book'], '#e4b15a'),
        toneMapped: false,
      }),
    )
    screen.position.z = 0.028
    const cam = new THREE.Mesh(
      new THREE.CircleGeometry(0.018, 12),
      new THREE.MeshStandardMaterial({ color: 0x0a0c10, metalness: 0.8, roughness: 0.2 }),
    )
    cam.position.set(0, 0.28, 0.03)
    group.add(body, screen, cam)
    group.position.set(0.95, 1.02, -2.15)
    group.rotation.set(-0.9, 0.4, 0.15)
    this.scene.add(group)
  }

  private addRack() {
    const group = new THREE.Group()
    const shell = new THREE.Mesh(
      new RoundedBoxGeometry(1.05, 1.7, 0.62, 2, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x171922, metalness: 0.55, roughness: 0.35 }),
    )
    shell.position.y = 0.85
    group.add(shell)

    for (let i = 0; i < 5; i += 1) {
      const unit = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.22, 0.04),
        new THREE.MeshStandardMaterial({ color: 0x0e1016, metalness: 0.4, roughness: 0.4 }),
      )
      unit.position.set(0, 0.28 + i * 0.28, 0.32)
      group.add(unit)
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.025, 10, 10),
        new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? 0x8fbfb0 : 0xe4b15a,
          emissive: i % 2 === 0 ? 0x8fbfb0 : 0xe4b15a,
          emissiveIntensity: 1.4,
        }),
      )
      led.position.set(0.34, 0.28 + i * 0.28, 0.35)
      group.add(led)
      this.leds.push(led.material as THREE.MeshStandardMaterial)
    }

    group.position.set(-3.15, 0, -2.35)
    this.scene.add(group)
  }

  private makeExhibit(id: string, color: string) {
    const group = new THREE.Group()
    const tint = new THREE.Color(color)
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.7, 0.16, 28),
      new THREE.MeshStandardMaterial({ color: 0x16141c, metalness: 0.5, roughness: 0.35 }),
    )
    pedestal.position.y = 0.08
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.018, 8, 40),
      new THREE.MeshStandardMaterial({
        color: tint,
        emissive: tint,
        emissiveIntensity: 0.35,
      }),
    )
    halo.rotation.x = Math.PI / 2
    halo.position.y = 0.17
    group.add(pedestal, halo)

    if (id === 'vistora') this.buildCinema(group, tint)
    else if (id === 'slotsync') this.buildClock(group, tint)
    else if (id === 'crackit') this.buildTerminal(group, tint)
    else this.buildShop(group, tint)

    return group
  }

  private buildCinema(group: THREE.Group, tint: THREE.Color) {
    const screen = new THREE.Mesh(
      new RoundedBoxGeometry(0.95, 0.62, 0.06, 2, 0.03),
      new THREE.MeshStandardMaterial({
        color: 0x0c1218,
        emissive: tint,
        emissiveIntensity: 0.04,
      }),
    )
    screen.position.set(0, 0.78, -0.08)
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.78, 0.46),
      new THREE.MeshBasicMaterial({
        map: this.screenTexture(['VISTORA', 'OTP  MPIN', 'refresh'], '#d7efe8'),
        toneMapped: true,
        color: 0x88aa99,
      }),
    )
    glow.position.set(0, 0.78, 0.02)
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x2a2230, roughness: 0.6 })
    ;[-0.22, 0.22].forEach((x) => {
      const seat = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.16, 0.28, 2, 0.03), seatMat)
      seat.position.set(x, 0.28, 0.28)
      group.add(seat)
    })
    const ticket = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.16, 0.02),
      new THREE.MeshStandardMaterial({ color: tint, emissive: tint, emissiveIntensity: 0.5 }),
    )
    ticket.position.set(0.42, 1.15, 0.1)
    ticket.rotation.z = -0.3
    group.add(screen, glow, ticket)
  }

  private buildClock(group: THREE.Group, tint: THREE.Color) {
    const face = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.48, 0.08, 32),
      new THREE.MeshStandardMaterial({ color: 0x1a1612, metalness: 0.4, roughness: 0.35 }),
    )
    face.rotation.x = Math.PI / 2
    face.position.y = 0.78
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.035, 10, 40),
      new THREE.MeshStandardMaterial({ color: tint, emissive: tint, emissiveIntensity: 0.28 }),
    )
    ring.position.y = 0.78
    const hand = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.34, 0.03),
      new THREE.MeshStandardMaterial({ color: tint, emissive: tint, emissiveIntensity: 1 }),
    )
    hand.position.set(0, 0.9, 0.06)
    this.clockHand = hand
    for (let i = 0; i < 6; i += 1) {
      const slot = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.1, 0.1),
        new THREE.MeshStandardMaterial({ color: tint, emissive: tint, emissiveIntensity: 0.55 }),
      )
      const angle = (i / 6) * Math.PI * 2
      slot.position.set(Math.cos(angle) * 0.72, 0.78, Math.sin(angle) * 0.72)
      slot.userData.orbit = angle
      this.orbiters.push(slot)
      group.add(slot)
    }
    group.add(face, ring, hand)
  }

  private buildTerminal(group: THREE.Group, tint: THREE.Color) {
    for (let i = 0; i < 3; i += 1) {
      const card = new THREE.Mesh(
        new RoundedBoxGeometry(0.7, 0.9, 0.04, 2, 0.03),
        new THREE.MeshStandardMaterial({
          color: 0x121826,
          emissive: tint,
          emissiveIntensity: 0.25 + i * 0.08,
        }),
      )
      card.position.set((i - 1) * 0.08, 0.72, -i * 0.06)
      card.rotation.y = (i - 1) * 0.12
      group.add(card)
    }
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.52, 0.62),
      new THREE.MeshBasicMaterial({
        map: this.screenTexture(['crackit', 'run tests', 'hidden ok'], '#b7c6ff'),
        toneMapped: true,
      }),
    )
    screen.position.set(0, 0.74, 0.08)
    group.add(screen)
  }

  private buildShop(group: THREE.Group, tint: THREE.Color) {
    const body = new THREE.Mesh(
      new RoundedBoxGeometry(0.95, 0.7, 0.7, 2, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x241820, roughness: 0.5 }),
    )
    body.position.y = 0.52
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.08, 0.28),
      new THREE.MeshStandardMaterial({ color: tint, emissive: tint, emissiveIntensity: 0.22 }),
    )
    awning.position.set(0, 0.92, 0.28)
    awning.rotation.x = 0.25
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.38, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x120e12, emissive: tint, emissiveIntensity: 0.25 }),
    )
    door.position.set(0, 0.38, 0.36)
    const windowPane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 0.24),
      new THREE.MeshStandardMaterial({ color: tint, emissive: tint, emissiveIntensity: 0.55 }),
    )
    windowPane.position.set(-0.26, 0.58, 0.36)
    const bag = new THREE.Mesh(
      new RoundedBoxGeometry(0.18, 0.22, 0.1, 2, 0.02),
      new THREE.MeshStandardMaterial({ color: tint, emissive: tint, emissiveIntensity: 0.45 }),
    )
    bag.position.set(0.42, 0.3, 0.42)
    group.add(body, awning, door, windowPane, bag)
  }

  private screenTexture(lines: string[], accent: string) {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 320
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.fillStyle = '#071018'
      ctx.fillRect(0, 0, 512, 320)
      ctx.fillStyle = accent
      ctx.font = '700 36px monospace'
      lines.forEach((line, index) => ctx.fillText(line, 28, 64 + index * 52))
    }
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }

  private bind() {
    window.addEventListener('resize', this.resize)
    window.addEventListener('scroll', this.onScroll, { passive: true })
    window.addEventListener('pointerup', this.onPointerUp)
    window.addEventListener('pointermove', this.onPointerMove)
    this.canvas.addEventListener('pointerdown', this.onPointerDown)
    this.canvas.addEventListener('pointerleave', this.onPointerLeave)
    this.onScroll()
  }

  private onPointerDown = (event: PointerEvent) => {
    this.dragging = true
    this.moved = false
    this.lastX = event.clientX
    this.lastY = event.clientY
    this.canvas.setPointerCapture(event.pointerId)
  }

  private onPointerUp = (event: PointerEvent) => {
    if (!this.dragging) return
    this.dragging = false
    if (this.moved) return
    this.updatePointer(event)
    const id = this.hitId()
    if (id) this.onSelect(id)
  }

  private onPointerMove = (event: PointerEvent) => {
    this.updatePointer(event)
    if (this.dragging) {
      const dx = event.clientX - this.lastX
      const dy = event.clientY - this.lastY
      if (Math.hypot(dx, dy) > 4) this.moved = true
      this.targetYaw += dx * 0.005
      this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dy * 0.003, 0.05, 0.55)
      this.lastX = event.clientX
      this.lastY = event.clientY
    }
    const id = this.hitId()
    this.hovered = id
    this.canvas.style.cursor = id ? 'pointer' : this.dragging ? 'grabbing' : 'grab'
  }

  private onPointerLeave = () => {
    this.hovered = null
    this.canvas.style.cursor = 'grab'
  }

  private onScroll = () => {
    this.scroll = Math.min(1, window.scrollY / Math.max(window.innerHeight, 1))
    this.labels.domElement.style.opacity = this.scroll > 0.45 ? '0' : '1'
  }

  private updatePointer(event: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect()
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  }

  private hitId() {
    this.raycaster.setFromCamera(this.pointer, this.camera)
    const hit = this.raycaster.intersectObjects(this.pickables, false)[0]
    return (hit?.object.userData.id as string | undefined) ?? null
  }

  private resize = () => {
    const width = this.canvas.clientWidth || window.innerWidth
    const height = this.canvas.clientHeight || window.innerHeight
    if (width < 2 || height < 2) return
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(width, height, false)
    this.composer.setSize(width, height)
    this.labels.setSize(width, height)
  }

  private tick = () => {
    if (this.disposed) return
    this.frame = requestAnimationFrame(this.tick)
    const elapsed = (performance.now() - this.start) / 1000

    if (!this.reduced && !this.dragging) this.targetYaw += 0.00035
    this.yaw += (this.targetYaw - this.yaw) * 0.06
    this.pitch += (this.targetPitch - this.pitch) * 0.06

    const mobile = this.camera.aspect < 1.05
    const radius = (mobile ? 10.6 : 9.4) + this.scroll * 1.6
    this.camera.position.set(
      Math.sin(this.yaw) * radius,
      (mobile ? 4.6 : 4.2) + this.pitch * 1.2 + this.scroll * 0.8,
      Math.cos(this.yaw) * radius,
    )
    this.camera.lookAt(0, 0.7, 0.6)

    this.exhibits.forEach((exhibit, index) => {
      const lift = exhibit.id === this.selected || exhibit.id === this.hovered ? 0.12 : 0
      exhibit.group.position.y =
        exhibit.baseY + lift + (this.reduced ? 0 : Math.sin(elapsed * 1.3 + index) * 0.04)
    })

    if (this.clockHand && !this.reduced) this.clockHand.rotation.z = elapsed * 0.6
    this.orbiters.forEach((slot) => {
      const angle = (slot.userData.orbit as number) + elapsed * 0.35
      slot.position.x = Math.cos(angle) * 0.72
      slot.position.z = Math.sin(angle) * 0.72
    })
    this.leds.forEach((led, index) => {
      led.emissiveIntensity = 0.35 + (Math.sin(elapsed * 4 + index) > 0 ? 1.4 : 0.15)
    })
    if (this.dust && !this.reduced) this.dust.rotation.y = elapsed * 0.02

    this.composer.render()
    this.labels.render(this.scene, this.camera)
  }
}
