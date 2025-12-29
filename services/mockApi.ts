
import { CalculatorType, DefaultAssumptions } from '../types';

// This file simulates google.script.run for a pure React environment.

export const getDefaults = (): Promise<DefaultAssumptions> => {
  console.log("Simulating: fetching default assumptions from 'Assumptions' sheet.");
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        defaultClosingCostPercent: 3,
        defaultTaxPercent: 1.5,
        defaultVacancyPercent: 5,
        defaultMgmtPercent: 8,
        defaultMaintenancePercent: 5,
        defaultCapExPercent: 5,
      });
    }, 500); // Simulate network delay
  });
};

export const saveScenario = (
  calculatorType: CalculatorType,
  inputs: object,
  outputs: object
): Promise<string> => {
  const scenario = {
    timestamp: new Date().toISOString(),
    calculatorType,
    inputJSON: JSON.stringify(inputs),
    outputJSON: JSON.stringify(outputs),
  };

  console.log("Simulating: saving scenario to 'Saved_Scenarios' sheet:", scenario);
  
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve("Scenario saved successfully!");
    }, 500);
  });
};
