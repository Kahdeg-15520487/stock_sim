import React, { useState, useEffect, useCallback } from 'react';
import PositionCell from './PositionCell';

interface Position {
  id: number;
  x: number;
  y: number;
  cost: number;
  status: string;
}

interface GridProps {
  positions: Position[];
  onPlace: (x: number, y: number, cost: number) => void;
  onClose: (id: number) => void;
  onPayout: (id: number, payout: number) => void;
}

const Grid: React.FC<GridProps> = ({ positions, onPlace, onClose, onPayout }) => {
  const [hoveredCell, setHoveredCell] = useState<{ x: number; y: number } | null>(null);

  const handlePlace = useCallback((x: number, y: number, cost: number) => {
    onPlace(x, y, cost);
  }, [onPlace]);

  const handleClose = useCallback((id: number) => {
    onClose(id);
  }, [onClose]);

  const handlePayout = useCallback((id: number, payout: number) => {
    onPayout(id, payout);
  }, [onPayout]);

  return (
    <div className="grid-container">
      <div className="grid">
        {Array.from({ length: 100 }).map((_, i) => {
          const x = i % 10;
          const y = Math.floor(i / 10);
          const cost = Math.floor(10 + Math.random() * 90);
          const position = positions.find(p => p.x === x && p.y === y);
          const status = position ? (position.status === 'OPEN' ? 'occupied' : 'payout') : 'empty';

          return (
            <PositionCell
              key={`${x}-${y}`}
              x={x}
              y={y}
              cost={cost}
              status={status}
              onPlace={handlePlace}
              onClose={handleClose}
              positions={positions}
            />
          );
        })}
      </div>
    </div>
  );
};

export default Grid;
