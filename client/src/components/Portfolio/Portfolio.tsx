import React, { useState, useEffect } from 'react';

interface Position {
  id: number;
  x: number;
  y: number;
  cost: number;
  status: string;
}

interface PortfolioProps {
  balance: number;
  positions: Position[];
  onPlace: (x: number, y: number, cost: number) => void;
  onClose: (id: number) => void;
}

const Portfolio: React.FC<PortfolioProps> = ({ balance, positions, onPlace, onClose }) => {
  const [showPositions, setShowPositions] = useState(true);

  const openPositions = positions.filter(p => p.status === 'OPEN');
  const closedPositions = positions.filter(p => p.status !== 'OPEN');

  const totalInvested = openPositions.reduce((sum, p) => sum + p.cost, 0);
  const totalReturned = closedPositions.reduce((sum, p) => sum + p.cost * 2, 0);
  const profit = totalReturned - totalInvested;

  return (
    <div className="portfolio-container">
      <div className="portfolio-header">
        <h2>Portfolio</h2>
        <button onClick={() => setShowPositions(!showPositions)}>
          {showPositions ? 'Hide' : 'Show'} Positions
        </button>
      </div>

      <div className="portfolio-stats">
        <div className="stat">
          <span className="label">Balance:</span>
          <span className="value">${balance.toFixed(2)}</span>
        </div>
        <div className="stat">
          <span className="label">Invested:</span>
          <span className="value">${totalInvested.toFixed(2)}</span>
        </div>
        <div className="stat">
          <span className="label">Returned:</span>
          <span className="value">${totalReturned.toFixed(2)}</span>
        </div>
        <div className="stat">
          <span className="label">Profit:</span>
          <span className={`value ${profit >= 0 ? 'positive' : 'negative'}`}>
            ${profit.toFixed(2)}
          </span>
        </div>
      </div>

      {showPositions && (
        <div className="positions-list">
          <h3>Open Positions ({openPositions.length})</h3>
          {openPositions.map((pos) => (
            <div key={pos.id} className="position-item">
              <span>Pos {pos.id}: (${pos.cost})</span>
              <button onClick={() => onClose(pos.id)}>Close</button>
            </div>
          ))}
          {openPositions.length === 0 && (
            <p className="no-positions">No open positions</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Portfolio;
