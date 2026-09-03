// src/context/DataContext.jsx
import { createContext, useContext, useState } from "react";

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [qualityReport, setQualityReport] = useState(null);

  return (
    <DataContext.Provider value={{ qualityReport, setQualityReport }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}