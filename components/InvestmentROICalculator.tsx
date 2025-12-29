
import React, { useState, useEffect, useCallback } from 'react';
import { ROIInputs, ROIOutputs, Mode, DefaultAssumptions, CalculatorType } from '../types';
import { calculateROI } from '../utils/calculations';
import { formatCurrency, formatPercent } from '../utils/formatters';
import { useDebounce } from '../hooks/useDebounce';
import { getDefaults, saveScenario } from '../services/mockApi';
import { analyzeROIWithGemini } from '../services/geminiService';
import { DISCLAIMER } from '../constants';

import Card from './ui/Card';
import Input from './ui/Input';
import Toggle from './ui/Toggle';
import Select from './ui/Select';
import Button from './ui/Button';
import ResultsPanel, { ResultRow } from './ResultsPanel';
import GeminiAnalysisModal from './GeminiAnalysisModal';

interface Props {
  onBack: () => void;
}

const initialInputs: ROIInputs = {
  purchasePrice: 300000,
  downPaymentPercent: 25,
  interestRate: 7.0,
  loanTerm: 30,
  closingCostsMode: Mode.PERCENT,
  closingCostsValue: 3,
  rehabCosts: 10000,
  monthlyRent: 2500,
  otherMonthlyIncome: 0,
  vacancyRate: 5,
  propertyManagementRate: 8,
  maintenanceRate: 5,
  capexRate: 5,
  propertyTaxesMode: Mode.PERCENT,
  propertyTaxesValue: 1.5,
  insurance: 1800,
  hoa: 0,
  utilities: 0,
};

const InvestmentROICalculator: React.FC<Props> = ({ onBack }) => {
  const [inputs, setInputs] = useState<ROIInputs>(initialInputs);
  const [outputs, setOutputs] = useState<ROIOutputs | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const debouncedInputs = useDebounce(inputs, 200);
  
  const validate = useCallback((name: keyof ROIInputs, value: any) => {
    let error = '';
    if (value < 0) {
      error = 'Value cannot be negative.';
    } else if (String(name).toLowerCase().includes('rate') || (name === 'closingCostsValue' && inputs.closingCostsMode === Mode.PERCENT) || (name === 'propertyTaxesValue' && inputs.propertyTaxesMode === Mode.PERCENT) || name === 'downPaymentPercent') {
        if (value > 100) {
            error = 'Percentage cannot exceed 100.';
        }
    }
    setErrors(prev => ({ ...prev, [name]: error }));
  }, [inputs.closingCostsMode, inputs.propertyTaxesMode]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const parsedValue = value === '' ? 0 : parseFloat(value);
    validate(name as keyof ROIInputs, parsedValue);
    setInputs(prev => ({...prev, [name]: parsedValue}));
  }, [validate]);

  const handleModeChange = useCallback((name: keyof ROIInputs, value: Mode) => {
     setInputs(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleReset = useCallback(() => {
    setInputs(initialInputs);
    setErrors({});
  }, []);
  
  const handleUseDefaults = useCallback(async () => {
    const defaults: DefaultAssumptions = await getDefaults();
    setInputs(prev => ({
        ...prev,
        closingCostsMode: Mode.PERCENT,
        closingCostsValue: defaults.defaultClosingCostPercent,
        propertyTaxesMode: Mode.PERCENT,
        propertyTaxesValue: defaults.defaultTaxPercent,
        vacancyRate: defaults.defaultVacancyPercent,
        propertyManagementRate: defaults.defaultMgmtPercent,
        maintenanceRate: defaults.defaultMaintenancePercent,
        capexRate: defaults.defaultCapExPercent,
    }));
  }, []);

  const handleSave = async () => {
    if (outputs) {
      setIsSaving(true);
      setSaveMessage('');
      try {
        const message = await saveScenario(CalculatorType.ROI, inputs, outputs);
        setSaveMessage(message);
      } catch (err) {
        setSaveMessage('Failed to save scenario.');
      } finally {
        setIsSaving(false);
        setTimeout(() => setSaveMessage(''), 3000);
      }
    }
  };

  const handleAnalyze = async () => {
    if (outputs) {
      setIsAnalyzing(true);
      setAnalysisResult('');
      setIsModalOpen(true);
      const result = await analyzeROIWithGemini(inputs, outputs);
      setAnalysisResult(result);
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
      const newOutputs = calculateROI(debouncedInputs);
      setOutputs(newOutputs);
  }, [debouncedInputs]);


  return (
    <div>
        <h2 className="text-2xl font-bold mb-6">{CalculatorType.ROI}</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
                 {/* Purchase & Financing */}
                <Card>
                    <h3 className="text-lg font-medium mb-4">Purchase & Financing</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input label="Purchase Price" id="purchasePrice" type="number" adornment="$" value={inputs.purchasePrice} name="purchasePrice" onChange={handleInputChange} error={errors.purchasePrice} />
                        <Input label="Down Payment" id="downPaymentPercent" type="number" adornment="%" value={inputs.downPaymentPercent} name="downPaymentPercent" onChange={handleInputChange} error={errors.downPaymentPercent} />
                        <Input label="Interest Rate" id="interestRate" type="number" adornment="%" value={inputs.interestRate} name="interestRate" onChange={handleInputChange} error={errors.interestRate} />
                        <Select label="Loan Term" id="loanTerm" value={inputs.loanTerm} name="loanTerm" onChange={handleInputChange}>
                            <option value="30">30 Years</option>
                            <option value="15">15 Years</option>
                        </Select>
                        <div className="space-y-4">
                            <Toggle label="Closing Costs" options={[{label: '$', value: Mode.DOLLAR}, {label: '%', value: Mode.PERCENT}]} selectedValue={inputs.closingCostsMode} onChange={(v) => handleModeChange('closingCostsMode', v)} />
                            <Input label=" " id="closingCostsValue" type="number" adornment={inputs.closingCostsMode === Mode.DOLLAR ? '$' : '%'} value={inputs.closingCostsValue} name="closingCostsValue" onChange={handleInputChange} error={errors.closingCostsValue} />
                        </div>
                        <Input label="Rehab / Initial Repairs" id="rehabCosts" type="number" adornment="$" value={inputs.rehabCosts} name="rehabCosts" onChange={handleInputChange} error={errors.rehabCosts} />
                    </div>
                </Card>

                {/* Income */}
                <Card>
                    <h3 className="text-lg font-medium mb-4">Income</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input label="Monthly Rent" id="monthlyRent" type="number" adornment="$" value={inputs.monthlyRent} name="monthlyRent" onChange={handleInputChange} error={errors.monthlyRent} />
                        <Input label="Other Monthly Income" id="otherMonthlyIncome" type="number" adornment="$" value={inputs.otherMonthlyIncome} name="otherMonthlyIncome" onChange={handleInputChange} error={errors.otherMonthlyIncome} />
                    </div>
                </Card>

                 {/* Expenses */}
                <Card>
                    <h3 className="text-lg font-medium mb-4">Expenses</h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input label="Vacancy Rate" id="vacancyRate" type="number" adornment="%" value={inputs.vacancyRate} name="vacancyRate" onChange={handleInputChange} error={errors.vacancyRate} helperText="Of gross income" />
                        <Input label="Property Management" id="propertyManagementRate" type="number" adornment="%" value={inputs.propertyManagementRate} name="propertyManagementRate" onChange={handleInputChange} error={errors.propertyManagementRate} helperText="Of collected rent" />
                        <Input label="Maintenance Reserve" id="maintenanceRate" type="number" adornment="%" value={inputs.maintenanceRate} name="maintenanceRate" onChange={handleInputChange} error={errors.maintenanceRate} helperText="Of gross income" />
                        <Input label="CapEx Reserve" id="capexRate" type="number" adornment="%" value={inputs.capexRate} name="capexRate" onChange={handleInputChange} error={errors.capexRate} helperText="Of gross income" />
                        <div className="space-y-4">
                            <Toggle label="Property Taxes" options={[{label: '$ Annually', value: Mode.DOLLAR}, {label: '% of Price', value: Mode.PERCENT}]} selectedValue={inputs.propertyTaxesMode} onChange={(v) => handleModeChange('propertyTaxesMode', v)} />
                            <Input label=" " id="propertyTaxesValue" type="number" adornment={inputs.propertyTaxesMode === Mode.DOLLAR ? '$' : '%'} value={inputs.propertyTaxesValue} name="propertyTaxesValue" onChange={handleInputChange} error={errors.propertyTaxesValue} />
                        </div>
                        <Input label="Insurance" id="insurance" type="number" adornment="$" helperText="Annual amount" value={inputs.insurance} name="insurance" onChange={handleInputChange} error={errors.insurance} />
                        <Input label="HOA" id="hoa" type="number" adornment="$" helperText="Monthly amount" value={inputs.hoa} name="hoa" onChange={handleInputChange} error={errors.hoa} />
                        <Input label="Utilities" id="utilities" type="number" adornment="$" helperText="Monthly amount paid by owner" value={inputs.utilities} name="utilities" onChange={handleInputChange} error={errors.utilities} />
                     </div>
                </Card>
            </div>
             <div className="lg:col-span-1">
                <div className="sticky top-8 space-y-6">
                    {outputs && (
                        <ResultsPanel title="ROI Analysis">
                           <ResultRow label="Total Cash Invested" value={formatCurrency(outputs.totalCashInvested)} />
                            <ResultRow label="Monthly Mortgage (P&I)" value={formatCurrency(outputs.monthlyMortgage)} />
                            <ResultRow label="Monthly Cash Flow" value={formatCurrency(outputs.monthlyCashFlow)} />
                            <ResultRow label="Annual Cash Flow" value={formatCurrency(outputs.annualCashFlow)} />
                            <ResultRow label="Cap Rate" value={formatPercent(outputs.capRate)} isLarge={true} tooltip="Annual NOI / Purchase Price" />
                            <ResultRow label="Cash-on-Cash Return" value={formatPercent(outputs.cashOnCashReturn)} isLarge={true} tooltip="Annual Cash Flow / Total Cash Invested" />
                        </ResultsPanel>
                    )}
                     <Button onClick={handleAnalyze} className="w-full" disabled={!process.env.API_KEY}>
                        {process.env.API_KEY ? 'Analyze Scenario with AI' : 'AI Analysis Disabled'}
                    </Button>
                    {!process.env.API_KEY && <p className="text-xs text-center text-gray-500">Set API_KEY to enable Gemini analysis.</p>}
                </div>
            </div>
        </div>
         <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <Button onClick={onBack} variant="secondary">Back to Calculators</Button>
            <Button onClick={handleReset} variant="secondary">Reset</Button>
            <Button onClick={handleUseDefaults} variant="secondary">Use Defaults</Button>
            <Button onClick={handleSave} disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Scenario'}</Button>
        </div>
        {saveMessage && <p className="mt-4 text-sm text-green-600">{saveMessage}</p>}
        <p className="mt-8 text-xs text-gray-500">{DISCLAIMER}</p>

        <GeminiAnalysisModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            isLoading={isAnalyzing}
            result={analysisResult}
        />
    </div>
  );
};

export default InvestmentROICalculator;
