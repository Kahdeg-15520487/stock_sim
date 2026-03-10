class PriceService {
  constructor() {
    this.tickCount = 0;
    this.dayCount = 0;
    this.dayOffset = 0; // 0-100 (100 = full day)
    this.isDowntime = false;
    this.basePrice = 50;
    this.gridBounds = { min: 0, max: 100 };
    
    // Fixed 1-week trend cycle (normalized 0-100)
    this.weekCycle = [
      20, 30, 40, 55, 70, 80, 85,  // Day 1: Upward
      80, 75, 65, 55, 45, 35, 30,  // Day 2: Downward
      35, 45, 55, 65, 70, 75, 80,  // Day 3: Upward
      75, 65, 55, 45, 40, 35, 30,  // Day 4: Downward
      35, 45, 55, 65, 75, 85, 90,  // Day 5: Strong Up
      85, 75, 65, 55, 50, 45, 40,  // Day 6: Down
      45, 55, 65, 75, 80, 85, 90   // Day 7: Recovery
    ];
    
    this.currentCycleIndex = 0;
    this.dailyVariation = 0; // Random variation for each day
  }

  getNextTick() {
    if (this.isDowntime) {
      return {
        tickId: this.tickCount,
        price: this.basePrice,
        x: 50,
        y: 50,
        isDowntime: true,
        day: this.dayCount,
        dayOffset: this.dayOffset
      };
    }

    this.tickCount++;
    this.dayOffset += 0.33; // 5 minutes = 5 ticks, so each tick = 1/3 of day

    // Day complete
    if (this.dayOffset >= 100) {
      this.dayOffset = 0;
      this.dayCount++;
      this.currentCycleIndex++;
      this.dailyVariation = (Math.random() - 0.5) * 20; // ±10% variation
      if (this.currentCycleIndex >= this.weekCycle.length) {
        this.currentCycleIndex = 0;
        this.dailyVariation = 0;
      }
    }

    // Calculate price based on cycle
    const cycleValue = this.weekCycle[this.currentCycleIndex] || 50;
    const trend = cycleValue + this.dailyVariation;
    const price = this.basePrice * (trend / 50);
    
    // Clamp price
    const clampedPrice = Math.max(10, Math.min(200, price));

    // Map to grid coordinates
    const x = (this.tickCount % 100) / 100;
    const y = (trend / 100);

    return {
      tickId: this.tickCount,
      price: clampedPrice,
      x,
      y,
      isDowntime: false,
      day: this.dayCount,
      dayOffset: this.dayOffset
    };
  }

  setDowntime() {
    this.isDowntime = true;
  }

  endDowntime() {
    this.isDowntime = false;
  }

  getCurrentTick() {
    return this.tickCount;
  }

  getPriceHistory(limit = 100) {
    const history = [];
    for (let i = 0; i < limit; i++) {
      const tickId = this.tickCount - i - 1;
      if (tickId <= 0) break;
      const tick = this.getPastTick(tickId);
      if (tick) history.push(tick);
    }
    return history.reverse();
  }

  getPastTick(tickId) {
    // Simplified - in production would store history
    return {
      tickId,
      price: this.basePrice,
      x: 50,
      y: 50
    };
  }
}

const priceService = new PriceService();
export default priceService;
