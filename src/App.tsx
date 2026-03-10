import { useState, useEffect, useCallback, useRef } from 'react';
import TradingGrid from './components/TradingGrid/TradingGrid';
import Chat from './components/Chat/Chat';
import Portfolio from './components/Portfolio/Portfolio';
import { useSocket } from './hooks/useSocket';
import './App.css';

class PriceService {
  tickCount = 0;
  dayCount = 0;
  dayOffset = 0;
  isDowntime = false;
  basePrice = 50;
  weekCycle = [
    20, 30, 40, 55, 70, 80, 85,
    80, 75, 65, 55, 45, 35, 30,
    35, 45, 55, 65, 70, 75, 80,
    75, 65, 55, 45, 40, 35, 30,
    35, 45, 55, 65, 75, 85, 90,
    85, 75, 65, 55, 50, 45, 40,
    45, 55, 65, 75, 80, 85, 90
  ];
  currentCycleIndex = 0;
  dailyVariation = 0;

  getNextTick() {
    if (this.isDowntime) {
      return { tickId: this.tickCount, price: this.basePrice, x: 50, y: 50, isDowntime: true, day: this.dayCount, dayOffset: this.dayOffset };
    }
    this.tickCount++;
    this.dayOffset += 0.33;
    if (this.dayOffset >= 100) {
      this.dayOffset = 0;
      this.dayCount++;
      this.currentCycleIndex++;
      this.dailyVariation = (Math.random() - 0.5) * 20;
      if (this.currentCycleIndex >= this.weekCycle.length) {
        this.currentCycleIndex = 0;
        this.dailyVariation = 0;
      }
    }
    const cycleValue = this.weekCycle[this.currentCycleIndex] || 50;
    const trend = cycleValue + this.dailyVariation;
    const price = this.basePrice * (trend / 50);
    const clampedPrice = Math.max(10, Math.min(200, price));
    const x = (this.tickCount % 100) / 100;
    const y = (trend / 100);
    return { tickId: this.tickCount, price: clampedPrice, x, y, isDowntime: false, day: this.dayCount, dayOffset: this.dayOffset };
  }
}

const priceService = new PriceService();

const App: React.FC = () => {
  const [positions, setPositions] = useState<Array<{ id: number; x: number; y: number; cost: number; status: string }>>([]);
  const [currentPrice, setCurrentPrice] = useState<{ x: number; y: number; price: number }>({ x: 0, y: 0, price: 50 });
  const [history, setHistory] = useState<Array<{ x: number; y: number; price: number }>>([]);
  const [balance, setBalance] = useState(100000);
  const positionIdRef = useRef(0);
  const { socket } = useSocket();

  const handlePlace = useCallback((x: number, y: number, cost: number) => {
    const id = ++positionIdRef.current;
    setPositions(prev => [...prev, { id, x, y, cost, status: 'OPEN' }]);
    setBalance(prev => prev - cost);
  }, []);

  const handleClose = useCallback((id: number) => {
    const position = positions.find(p => p.id === id);
    if (position) {
      setBalance(prev => prev + position.cost * 2);
      setPositions(prev => prev.filter(p => p.id !== id));
    }
  }, [positions]);

  useEffect(() => {
    if (!socket) return;
    const interval = setInterval(() => {
      const tick = priceService.getNextTick();
      setCurrentPrice({ x: tick.x, y: tick.y, price: tick.price });
      setHistory(prev => [...prev.slice(-99), { x: tick.x, y: tick.y, price: tick.price }]);
      
      // Check for payouts - if price line crosses a position
      setPositions(prev => {
        const updated = prev.map(pos => {
          if (pos.status === 'OPEN') {
            const priceY = tick.y;
            const cellY = pos.y / 10;
            if (Math.abs(priceY - cellY) < 0.1) {
              setBalance(b => b + pos.cost * 2);
              return { ...pos, status: 'PAYOUT' };
            }
          }
          return pos;
        });
        return updated;
      });
    }, 200);
    return () => clearInterval(interval);
  }, [socket]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Stock Trade Simulator</h1>
        <div className="header-info">
          <span>Tick: {priceService.tickCount}</span>
          <span>Day: {priceService.dayCount}</span>
          <span className="price-display">Price: ${currentPrice.price.toFixed(2)}</span>
        </div>
      </header>
      <main className="app-main">
        <div className="grid-section">
          <TradingGrid 
            positions={positions} 
            onPlace={handlePlace} 
            onClose={handleClose}
            currentPrice={currentPrice}
            history={history}
          />
        </div>
        <div className="side-panel">
          <Chat />
          <Portfolio balance={balance} positions={positions} onClose={handleClose} />
        </div>
      </main>
    </div>
  );
};

export default App;
