
import React from 'react';
import { CalculatorType } from '../types';
import Card from './ui/Card';

interface CalculatorPickerProps {
  onSelect: (calculator: CalculatorType) => void;
}

const CalculatorPicker: React.FC<CalculatorPickerProps> = ({ onSelect }) => {
  const calculators = [
    {
      type: CalculatorType.DOWN_PAYMENT,
      description: "Estimate your upfront costs, including down payment, closing costs, and monthly PITI.",
      icon: "HomeIcon",
    },
    {
      type: CalculatorType.ROI,
      description: "Analyze a rental property's return on investment, cash flow, and key performance metrics.",
      icon: "ChartBarIcon",
    },
  ];
  
  const HomeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  );
  
  const ChartBarIcon = () => (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
  );

  return (
    <div className="text-center">
      <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white sm:text-4xl">
        Choose a Calculator
      </h2>
      <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
        Select a tool to start your real estate analysis.
      </p>
      <div className="mt-12 grid gap-8 md:grid-cols-2">
        {calculators.map((calc) => (
          <div
            key={calc.type}
            onClick={() => onSelect(calc.type)}
            className="cursor-pointer group"
          >
            <Card className="h-full transform transition-transform group-hover:scale-105 group-hover:shadow-xl">
              <div className="flex flex-col items-center text-center">
                {calc.icon === 'HomeIcon' ? <HomeIcon /> : <ChartBarIcon />}
                <h3 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">{calc.type}</h3>
                <p className="mt-2 text-base text-gray-500 dark:text-gray-400">{calc.description}</p>
              </div>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CalculatorPicker;
