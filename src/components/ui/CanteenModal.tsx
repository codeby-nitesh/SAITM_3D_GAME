import React, { useState } from 'react';
import { Coins, ShoppingBag, UtensilsCrossed, X, Check } from 'lucide-react';
import { CANTEEN_MENU } from '../../data/campusData';
import { useGameStore } from '../../store/useGameStore';

export const CanteenModal: React.FC = () => {
  const coins = useGameStore((s) => s.coins);
  const canteenOrders = useGameStore((s) => s.canteenOrders);
  const orderCanteenFood = useGameStore((s) => s.orderCanteenFood);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  const [lastOrdered, setLastOrdered] = useState<string | null>(null);

  const handleOrder = (id: string, name: string, price: number) => {
    const ok = orderCanteenFood(name, price);
    if (ok) {
      setLastOrdered(id);
      setTimeout(() => setLastOrdered(null), 1600);
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 backdrop-blur-md p-4">
      <div className="glass-panel rounded-3xl w-full max-w-3xl max-h-[88vh] overflow-hidden flex flex-col animate-popIn">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-gradient-to-r from-pink-950/60 to-amber-950/40">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-white">SAITM Campus Canteen</h2>
              <p className="text-xs text-amber-200/80">
                Freshly made snacks & beverages • Orders completed: {canteenOrders}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-amber-400/40 flex items-center gap-1.5 text-sm font-bold text-amber-300">
              <Coins className="w-4 h-4" />
              {coins} Coins
            </div>
            <button
              onClick={() => setActiveModal(null)}
              className="p-2 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Food Menu Grid */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-y-auto">
          {CANTEEN_MENU.map((item) => {
            const canAfford = coins >= item.price;
            const justOrdered = lastOrdered === item.id;
            return (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-900/70 border border-slate-700/70 hover:border-amber-400/50 transition flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-2xl shrink-0">
                    {item.emoji}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">{item.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5 leading-snug">{item.description}</p>
                    <span className="inline-block mt-1.5 px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">
                      {item.energyBoost}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <span className="font-extrabold text-amber-300 text-sm">₹{item.price} Coins</span>
                  <button
                    disabled={!canAfford}
                    onClick={() => handleOrder(item.id, item.name, item.price)}
                    className={`px-4 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition cursor-pointer ${
                      justOrdered
                        ? 'bg-emerald-500 text-slate-950'
                        : canAfford
                        ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {justOrdered ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Served!
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-3.5 h-3.5" /> Order Now
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
