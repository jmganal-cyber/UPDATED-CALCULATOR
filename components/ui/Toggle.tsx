
import React from 'react';

interface ToggleProps<T extends string> {
  options: { label: string; value: T }[];
  selectedValue: T;
  onChange: (value: T) => void;
  label: string;
}

const Toggle = <T extends string>({ options, selectedValue, onChange, label }: ToggleProps<T>) => {
  return (
    <div>
       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <div className="relative flex items-center p-1 bg-gray-200 dark:bg-gray-700 rounded-lg">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`relative w-1/2 py-1.5 text-sm font-medium rounded-md transition-colors focus:outline-none ${
              selectedValue === option.value
                ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Toggle;
