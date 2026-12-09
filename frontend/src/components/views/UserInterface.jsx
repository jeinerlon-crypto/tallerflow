
const KanbanCard = () => {
  // El comentario ahora está usando JavaScript normal (//) porque está antes del return
  // Contenedor principal: Fondo blanco, borde suave, sombra sutil
  return (
    <div className="kanban-card">
      
      <div className="kanban-card-header">
        <div>
          <span className="kanban-pedido-label">Pedido</span>
          <h3 className="kanban-pedido-id">#4cc0</h3>
        </div>
        <div style={{ color: 'var(--texto-claro)', cursor: 'pointer', display: 'flex', gap: '10px' }}>
          <span>✎</span>
          <span>🗑️</span>
        </div>
      </div>

      <div className="kanban-contexto">
        <span>👤 Octavio Mesa</span>
        <span>📅 2026-10-29</span>
      </div>

      <div className="kanban-core">
        <div className="kanban-producto-titulo">
          1 Juego de Sábanas Lisas - Algodón 144 Hilos Liso (Sábanas)
        </div>
        
        <span className="kanban-badge-alerta">⚠️ SOBREMEDIDA</span>

        <div className="kanban-medidas">
          <div>Ancho: <strong>145cm</strong></div>
          <div>Largo: <strong>180cm</strong></div>
          <div>Alto: <strong>45cm</strong></div>
        </div>
      </div>

      <div className="kanban-acciones">
        <button className="btn-kanban-outline">A Corte</button>
        <button className="btn-kanban-primary">Despachar ➔</button>
      </div>

    </div>
  );
};

export default KanbanCard;