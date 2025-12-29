
import React, { useState, useCallback } from 'react';
import { CalculatorType } from './types';
import CalculatorPicker from './components/CalculatorPicker';
import DownPaymentEstimator from './components/DownPaymentEstimator';
import InvestmentROICalculator from './components/InvestmentROICalculator';
import Header from './components/Header';
import { APP_TITLE } from './constants';

const App: React.FC = () => {
  const [activeCalculator, setActiveCalculator] = useState<CalculatorType | null>(null);

  const handleSelectCalculator = useCallback((calculator: CalculatorType) => {
    setActiveCalculator(calculator);
  }, []);

  const handleGoBack = useCallback(() => {
    setActiveCalculator(null);
  }, []);

  const renderActiveCalculator = () => {
    switch (activeCalculator) {
      case CalculatorType.DOWN_PAYMENT:
        return <DownPaymentEstimator onBack={handleGoBack} />;
      case CalculatorType.ROI:
        return <InvestmentROICalculator onBack={handleGoBack} />;
      default:
        return <CalculatorPicker onSelect={handleSelectCalculator} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 font-sans">
      <Header title={APP_TITLE} />
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {renderActiveCalculator()}
        </div>
      </main>
    </div>
  );
};

export default App;
