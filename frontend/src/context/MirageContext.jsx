import { createContext, useContext, useState, useCallback } from 'react';

const MirageContext = createContext(null);

export function MirageProvider({ children }) {
  const [breachActive, setBreachActive] = useState(false);
  const [currentAttack, setCurrentAttack] = useState(null);
  const [attackLog, setAttackLog] = useState([]);
  const [mirageMode, setMirageMode] = useState(false);

  const triggerBreach = useCallback((attackInfo) => {
    setCurrentAttack(attackInfo);
    setBreachActive(true);
    setMirageMode(true);
    setAttackLog((prev) => [
      { ...attackInfo, timestamp: new Date().toISOString(), id: Date.now() },
      ...prev.slice(0, 49),
    ]);
    // Auto-clear breach overlay after 8 seconds
    setTimeout(() => setBreachActive(false), 8000);
  }, []);

  const clearBreach = useCallback(() => {
    setBreachActive(false);
    setCurrentAttack(null);
  }, []);

  return (
    <MirageContext.Provider value={{
      breachActive, currentAttack, attackLog, mirageMode,
      triggerBreach, clearBreach, setMirageMode,
    }}>
      {children}
    </MirageContext.Provider>
  );
}

export function useMirage() { return useContext(MirageContext); }
