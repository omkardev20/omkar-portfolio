import { useEffect, useRef } from 'react'
import { WorkshopScene } from '../scene/WorkshopScene'

type Props = {
  selectedId: string | null
  onSelect: (id: string) => void
}

export function WorkshopCanvas({ selectedId, onSelect }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<WorkshopScene | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const labels = labelRef.current
    if (!canvas || !labels) return
    const scene = new WorkshopScene(canvas, labels, onSelect)
    sceneRef.current = scene
    return () => {
      scene.dispose()
      sceneRef.current = null
    }
  }, [onSelect])

  useEffect(() => {
    sceneRef.current?.setSelected(selectedId)
  }, [selectedId])

  return (
    <div className="workshop-root">
      <canvas ref={canvasRef} className="workshop-canvas" aria-label="3D night workshop" />
      <div ref={labelRef} className="workshop-label-host" />
    </div>
  )
}
