
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { DownPaymentInputs, DownPaymentOutputs, Mode, CalculatorType } from '../types';
import { calculateDownPayment } from '../utils/calculations';
import { formatCurrency } from '../utils/formatters';
import { useDebounce } from '../hooks/useDebounce';
import { saveScenario } from '../services/mockApi';
import { DISCLAIMER } from '../constants';

import Card from './ui/Card';
import Input from './ui/Input';
import Toggle from './ui/Toggle';
import Select from './ui/Select';
import Checkbox from './ui/Checkbox';
import Button from './ui/Button';
import ResultsPanel, { ResultRow } from './ResultsPanel';

interface Props {
  onBack: () => void;
}

const initialInputs: DownPaymentInputs = {
  homePrice: 350000,
  downPaymentMode: Mode.PERCENT,
  downPaymentValue: 20,
  loanType: 'Conventional',
  closingCostsMode: Mode.PERCENT,
  closingCostsValue: 3,
  estimateMonthlyPayment: false,
  interestRate: 6.5,
  loanTerm: 30,
  propertyTaxMode: Mode.PERCENT,
  propertyTaxValue: 1.5,
  homeownersInsurance: 150,
  hoa: 0,
};


const DownPaymentEstimator: React.FC<Props> = ({ onBack }) => {
  const [inputs, setInputs] = useState<DownPaymentInputs>(initialInputs);
  const [outputs, setOutputs] = useState<DownPaymentOutputs | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const debouncedInputs = useDebounce(inputs, 200);

  const validate = useCallback((name: keyof DownPaymentInputs, value: any) => {
    let error = '';
    if (value < 0) {
      error = 'Value cannot be negative.';
    } else if (name.toLowerCase().includes('rate') || (name === 'downPaymentValue' && inputs.downPaymentMode === Mode.PERCENT) || (name === 'closingCostsValue' && inputs.closingCostsMode === Mode.PERCENT) || (name === 'propertyTaxValue' && inputs.propertyTaxMode === Mode.PERCENT)) {
      if (value > 100) {
        error = 'Percentage cannot exceed 100.';
      }
    }
    setErrors(prev => ({ ...prev, [name]: error }));
  }, [inputs.downPaymentMode, inputs.closingCostsMode, inputs.propertyTaxMode]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    let parsedValue: string | number | boolean = value;

    if (type === 'number') {
      parsedValue = value === '' ? 0 : parseFloat(value);
      validate(name as keyof DownPaymentInputs, parsedValue);
    } else if (type === 'checkbox') {
      parsedValue = (e.target as HTMLInputElement).checked;
    }
    
    setInputs(prev => ({...prev, [name]: parsedValue}));
  }, [validate]);

  const handleModeChange = useCallback((name: keyof DownPaymentInputs, value: Mode) => {
     setInputs(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleReset = useCallback(() => {
    setInputs(initialInputs);
    setErrors({});
  }, []);

  const handleSave = async () => {
    if (outputs) {
      setIsSaving(true);
      setSaveMessage('');
      try {
        const message = await saveScenario(CalculatorType.DOWN_PAYMENT, inputs, outputs);
        setSaveMessage(message);
      } catch (err) {
        setSaveMessage('Failed to save scenario.');
      } finally {
        setIsSaving(false);
        setTimeout(() => setSaveMessage(''), 3000);
      }
    }
  };
  
  useEffect(() => {
      const newOutputs = calculateDownPayment(debouncedInputs);
      setOutputs(newOutputs);
  }, [debouncedInputs]);

  // Special handling for FHA/VA loans
  useEffect(() => {
    if (inputs.loanType === 'FHA' && inputs.downPaymentValue === 20) {
        setInputs(prev => ({ ...prev, downPaymentMode: Mode.PERCENT, downPaymentValue: 3.5 }));
    }
    if (inputs.loanType === 'VA') {
      // Allow 0 down, maybe reset if they haven't touched it.
    }
  }, [inputs.loanType, inputs.downPaymentValue]);
  
  const vaNote = useMemo(() => inputs.loanType === 'VA' ? "VA loans may allow 0% down for eligible borrowers." : "", [inputs.loanType]);

  return (
    <div>
        <h2 className="text-2xl font-bold mb-6">{CalculatorType.DOWN_PAYMENT}</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <Input label="Home Price" id="homePrice" type="number" adornment="$" value={inputs.homePrice} name="homePrice" onChange={handleInputChange} error={errors.homePrice} />
                        <div className="space-y-4">
                           <Toggle label="Down Payment" options={[{label: '$', value: Mode.DOLLAR}, {label: '%', value: Mode.PERCENT}]} selectedValue={inputs.downPaymentMode} onChange={(v) => handleModeChange('downPaymentMode', v)} />
                           <Input label=" " id="downPaymentValue" type="number" adornment={inputs.downPaymentMode === Mode.DOLLAR ? '$' : '%'} value={inputs.downPaymentValue} name="downPaymentValue" onChange={handleInputChange} error={errors.downPaymentValue} />
                        </div>
                         <Select label="Loan Type" id="loanType" value={inputs.loanType} name="loanType" onChange={handleInputChange}>
                            <option>Conventional</option>
                            <option>FHA</option>
                            <option>VA</option>
                            <option>USDA</option>
                            <option>Other</option>
                        </Select>
                        {vaNote && <p className="text-sm text-gray-500 md:col-span-2">{vaNote}</p>}
                       <div className="space-y-4">
                            <Toggle label="Closing Costs" options={[{label: '$', value: Mode.DOLLAR}, {label: '%', value: Mode.PERCENT}]} selectedValue={inputs.closingCostsMode} onChange={(v) => handleModeChange('closingCostsMode', v)} />
                            <Input label=" " id="closingCostsValue" type="number" adornment={inputs.closingCostsMode === Mode.DOLLAR ? '$' : '%'} value={inputs.closingCostsValue} name="closingCostsValue" onChange={handleInputChange} error={errors.closingCostsValue} />
                        </div>
                    </div>
                </Card>
                
                 <Card>
                    <Checkbox label="Estimate Monthly Payment" id="estimateMonthlyPayment" checked={inputs.estimateMonthlyPayment} name="estimateMonthlyPayment" onChange={handleInputChange} />
                    {inputs.estimateMonthlyPayment && (
                        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Input label="Interest Rate (APR)" id="interestRate" type="number" adornment="%" value={inputs.interestRate} name="interestRate" onChange={handleInputChange} error={errors.interestRate} />
                            <Select label="Loan Term" id="loanTerm" value={inputs.loanTerm} name="loanTerm" onChange={handleInputChange}>
                                <option value="30">30 Years</option>
                                <option value="15">15 Years</option>
                            </Select>
                             <div className="space-y-4">
                                <Toggle label="Property Tax" options={[{label: '$ Annually', value: Mode.DOLLAR}, {label: '% of Price', value: Mode.PERCENT}]} selectedValue={inputs.propertyTaxMode} onChange={(v) => handleModeChange('propertyTaxMode', v)} />
                                <Input label=" " id="propertyTaxValue" type="number" adornment={inputs.propertyTaxMode === Mode.DOLLAR ? '$' : '%'} value={inputs.propertyTaxValue} name="propertyTaxValue" onChange={handleInputChange} error={errors.propertyTaxValue} />
                            </div>
                            <Input label="Homeowners Insurance" id="homeownersInsurance" type="number" adornment="$" helperText="Monthly amount" value={inputs.homeownersInsurance} name="homeownersInsurance" onChange={handleInputChange} error={errors.homeownersInsurance} />
                            <Input label="HOA" id="hoa" type="number" adornment="$" helperText="Monthly amount" value={inputs.hoa} name="hoa" onChange={handleInputChange} error={errors.hoa} />
                        </div>
                    )}
                </Card>
            </div>
            
            <div className="lg:col-span-1">
                <div className="sticky top-8">
                    {outputs && (
                        <ResultsPanel title="Estimated Costs">
                            <ResultRow label="Down Payment" value={formatCurrency(outputs.downPaymentAmount)} />
                            <ResultRow label="Loan Amount" value={formatCurrency(outputs.loanAmount)} />
                            <ResultRow label="Closing Costs" value={formatCurrency(outputs.estimatedClosingCosts)} />
                            <ResultRow label="Cash to Close" value={formatCurrency(outputs.cashToClose)} isLarge={true} tooltip="Down Payment + Closing Costs" />
                            {inputs.estimateMonthlyPayment && outputs.monthlyTotal !== undefined && (
                                <>
                                 <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
                                    <ResultRow label="Principal & Interest" value={formatCurrency(outputs.principalAndInterest)} />
                                    <ResultRow label="Taxes (Monthly)" value={formatCurrency(outputs.monthlyTaxes)} />
                                     <ResultRow label="Insurance (Monthly)" value={formatCurrency(inputs.homeownersInsurance)} />
                                     <ResultRow label="HOA (Monthly)" value={formatCurrency(inputs.hoa)} />
                                    <ResultRow label="Total Monthly Payment" value={formatCurrency(outputs.monthlyTotal)} isLarge={true} />
                                 </div>
                                </>
                            )}
                        </ResultsPanel>
                    )}
                </div>
            </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <Button onClick={onBack} variant="secondary">Back to Calculators</Button>
            <Button onClick={handleReset} variant="secondary">Reset</Button>
            <Button onClick={handleSave} disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Scenario'}</Button>
        </div>
        {saveMessage && <p className="mt-4 text-sm text-green-600">{saveMessage}</p>}

        <p className="mt-8 text-xs text-gray-500">{DISCLAIMER}</p>
    </div>
  );
};

export default DownPaymentEstimator;
