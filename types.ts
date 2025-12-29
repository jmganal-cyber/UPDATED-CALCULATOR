
export enum CalculatorType {
  DOWN_PAYMENT = 'Down Payment Estimator',
  ROI = 'Investment ROI Calculator',
}

export enum Mode {
  PERCENT = 'PERCENT',
  DOLLAR = 'DOLLAR',
}

export interface DownPaymentInputs {
  homePrice: number;
  downPaymentMode: Mode;
  downPaymentValue: number;
  loanType: 'Conventional' | 'FHA' | 'VA' | 'USDA' | 'Other';
  closingCostsMode: Mode;
  closingCostsValue: number;
  estimateMonthlyPayment: boolean;
  interestRate: number;
  loanTerm: 15 | 30;
  propertyTaxMode: Mode;
  propertyTaxValue: number;
  homeownersInsurance: number;
  hoa: number;
}

export interface DownPaymentOutputs {
  downPaymentAmount: number;
  loanAmount: number;
  estimatedClosingCosts: number;
  cashToClose: number;
  principalAndInterest?: number;
  monthlyTotal?: number;
  monthlyTaxes?: number;
}

export interface ROIInputs {
  purchasePrice: number;
  downPaymentPercent: number;
  interestRate: number;
  loanTerm: 15 | 30;
  closingCostsMode: Mode;
  closingCostsValue: number;
  rehabCosts: number;
  monthlyRent: number;
  otherMonthlyIncome: number;
  vacancyRate: number;
  propertyManagementRate: number;
  maintenanceRate: number;
  capexRate: number;
  propertyTaxesMode: Mode;
  propertyTaxesValue: number;
  insurance: number;
  hoa: number;
  utilities: number;
}

export interface ROIOutputs {
  loanAmount: number;
  monthlyMortgage: number;
  grossMonthlyIncome: number;
  vacancyLoss: number;
  effectiveMonthlyIncome: number;
  monthlyOperatingExpenses: number;
  monthlyNOI: number;
  annualNOI: number;
  monthlyCashFlow: number;
  annualCashFlow: number;
  totalCashInvested: number;
  cashOnCashReturn: number;
  capRate: number;
}

export interface DefaultAssumptions {
    defaultClosingCostPercent: number;
    defaultTaxPercent: number;
    defaultVacancyPercent: number;
    defaultMgmtPercent: number;
    defaultMaintenancePercent: number;
    defaultCapExPercent: number;
}
