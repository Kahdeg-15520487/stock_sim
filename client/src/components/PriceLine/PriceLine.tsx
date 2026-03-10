import React, { useEffect, useState } from 'react';

interface PriceLineProps {
  currentPrice: { x: number; y: number; price: number };
  history: Array<{ x: number; y: number; price: number }>;
}

const PriceLine: React.FC<PriceLineProps> = ({ currentPrice, history }) => {
  return (
    <div className="price-line-container">
      <div className="price-line">
        <div className="line-segment" style={{
          left: `${0}%`,
          top: `${(1 - history[0]?.y || 0.5) * 100}%`,
          width: '100%',
          height: '1px',
          backgroundColor: '#ff4444',
          opacity: 0.8
        }} />
        <div className="current-price-marker" style={{
          left: `${currentPrice.x * 100}%`,
          top: `${(1 - currentPrice.y) * 100}%`
        }}>
          <div className="price-value">${currentPrice.price.toFixed(2)}</div>
        </div>
      </div>
    </div>
  );
};

export default PriceLine;
