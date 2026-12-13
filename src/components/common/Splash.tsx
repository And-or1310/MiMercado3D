export default function Splash({ text = 'Cargando…', children }: { text?: string; children?: React.ReactNode }) {
  return (
    <div className="mm-screen">
      <div className="mm-card">
        <div style={{ fontSize: 44 }}>🏪</div>
        <h1>Mi Mercadito 3D</h1>
        <p>{text}</p>
        {children}
      </div>
    </div>
  )
}
