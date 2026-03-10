import React, { useCallback, useMemo } from 'react';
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

const Grid: React.FC<GridProps> = ({ positions, onPlace, onClose }) => {
  const handlePlace = useCallback((x: number, y: number, cost: number) => {
    onPlace(x, y, cost);
  }, [onPlace]);

  const handleClose = useCallback((id: number) => {
    onClose(id);
  }, [onClose]);

  const cellCosts = useMemo(() => {
    const costs: number[][] = [];
    for (let y = 0; y < 10; y++) {
      costs[y] = [];
      for (let x = 0; x < 10; x++) {
        costs[y][x] = Math.floor(10 + Math.random() * 90);
      }
    }
    return costs;
  }, []);

  return (
    <div className="grid-container">
      <div className="grid">
        {Array.from({ length: 100 }).map((_, i) => {
          const x = i % 10;
          const y = Math.floor(i / 10);
          const cost = cellCosts[y]?.[x] || 50;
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
