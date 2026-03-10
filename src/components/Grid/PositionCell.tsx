import React, { useState, useRef } from 'react';

interface PositionCellProps {
  x: number;
  y: number;
  cost: number;
  status: 'empty' | 'occupied' | 'payout';
  onPlace: (x: number, y: number, cost: number) => void;
  onClose: (id: number) => void;
  positions: Array<{ id: number; x: number; y: number; cost: number; status: string }>;
}

const PositionCell: React.FC<PositionCellProps> = ({
  x,
  y,
  cost,
  status,
  onPlace,
  onClose,
  positions
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const cellRef = useRef<HTMLDivElement>(null);

  const handleClick = () => {
    if (status === 'empty') {
      onPlace(x, y, cost);
    }
  };

  const handleRightClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const position = positions.find(p => p.x === x && p.y === y);
    if (position && status === 'occupied') {
      onClose(position.id);
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'empty': return 'rgba(255, 255, 255, 0.3)';
      case 'occupied': return 'rgba(0, 255, 0, 0.4)';
      case 'payout': return 'rgba(255, 215, 0, 0.6)';
      default: return 'rgba(255, 255, 255, 0.3)';
    }
  };

  return (
    <div
      ref={cellRef}
      className="position-cell"
      style={{
        left: `${x * 10}%`,
        top: `${y * 10}%`,
        backgroundColor: getStatusColor(),
        opacity: status === 'empty' ? 0.5 : 1
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
      onContextMenu={handleRightClick}
    >
      {isHovered && status === 'empty' && (
        <span className="hover-text">${cost}</span>
      )}
      {status === 'occupied' && (
        <span className="position-text">${cost}</span>
      )}
      {status === 'payout' && (
        <span className="payout-text">+${cost * 2}</span>
      )}
    </div>
  );
};

export default PositionCell;
