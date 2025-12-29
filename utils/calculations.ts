
import { DownPaymentInputs, DownPaymentOutputs, ROIInputs, ROIOutputs, Mode } from '../types';

const calculateAmortization = (principal: number, annualRate: number, termYears: number): number => {
  if (principal <= 0 || annualRate < 0 || termYears <= 0) return 0;
  const monthlyRate = annualRate / 12 / 100;
  const numberOfPayments = termYears * 12;
  if (monthlyRate === 0) return principal / numberOfPayments;
  return (
    principal *
    (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) /
    (Math.pow(1 + monthlyRate, numberOfPayments) - 1)
  );
};

export const calculateDownPayment = (inputs: DownPaymentInputs): DownPaymentOutputs => {
  const {
    homePrice,
    downPaymentMode,
    downPaymentValue,
    closingCostsMode,
    closingCostsValue,
    estimateMonthlyPayment,
    interestRate,
    loanTerm,
    propertyTaxMode,
    propertyTaxValue,
    homeownersInsurance,
    hoa,
  } = inputs;

  const downPaymentAmount =
    downPaymentMode === Mode.PERCENT
      ? homePrice * (downPaymentValue / 100)
      : downPaymentValue;

  const loanAmount = homePrice - downPaymentAmount;

  const estimatedClosingCosts =
    closingCostsMode === Mode.PERCENT
      ? homePrice * (closingCostsValue / 100)
      : closingCostsValue;

  const cashToClose = downPaymentAmount + estimatedClosingCosts;

  let outputs: DownPaymentOutputs = {
    downPaymentAmount,
    loanAmount,
    estimatedClosingCosts,
    cashToClose,
  };

  if (estimateMonthlyPayment) {
    const principalAndInterest = calculateAmortization(loanAmount, interestRate, loanTerm);
    const monthlyTaxes =
      propertyTaxMode === Mode.PERCENT
        ? (homePrice * (propertyTaxValue / 100)) / 12
        : propertyTaxValue / 12;

    const monthlyTotal = principalAndInterest + monthlyTaxes + homeownersInsurance + hoa;
    
    outputs = {
      ...outputs,
      principalAndInterest,
      monthlyTaxes,
      monthlyTotal,
    };
  }

  return outputs;
};


export const calculateROI = (inputs: ROIInputs): ROIOutputs => {
  const {
    purchasePrice,
    downPaymentPercent,
    interestRate,
    loanTerm,
    closingCostsMode,
    closingCostsValue,
    rehabCosts,
    monthlyRent,
    otherMonthlyIncome,
    vacancyRate,
    propertyManagementRate,
    maintenanceRate,
    capexRate,
    propertyTaxesMode,
    propertyTaxesValue,
    insurance,
    hoa,
    utilities,
  } = inputs;

  const downPaymentAmount = purchasePrice * (downPaymentPercent / 100);
  const loanAmount = purchasePrice - downPaymentAmount;
  const closingCosts = closingCostsMode === Mode.PERCENT ? purchasePrice * (closingCostsValue / 100) : closingCostsValue;
  
  const totalCashInvested = downPaymentAmount + closingCosts + rehabCosts;

  const monthlyMortgage = calculateAmortization(loanAmount, interestRate, loanTerm);

  const grossMonthlyIncome = monthlyRent + otherMonthlyIncome;
  const vacancyLoss = grossMonthlyIncome * (vacancyRate / 100);
  const effectiveMonthlyIncome = grossMonthlyIncome - vacancyLoss;

  const managementFee = effectiveMonthlyIncome * (propertyManagementRate / 100);
  const maintenanceReserve = grossMonthlyIncome * (maintenanceRate / 100);
  const capexReserve = grossMonthlyIncome * (capexRate / 100);

  const monthlyTaxes = propertyTaxesMode === Mode.PERCENT ? (purchasePrice * (propertyTaxesValue / 100)) / 12 : propertyTaxesValue / 12;
  const monthlyInsurance = insurance / 12;

  const monthlyOperatingExpenses = managementFee + maintenanceReserve + capexReserve + monthlyTaxes + monthlyInsurance + hoa + utilities;

  const monthlyNOI = effectiveMonthlyIncome - monthlyOperatingExpenses;
  const annualNOI = monthlyNOI * 12;

  const monthlyCashFlow = monthlyNOI - monthlyMortgage;
  const annualCashFlow = monthlyCashFlow * 12;
  
  const cashOnCashReturn = totalCashInvested > 0 ? annualCashFlow / totalCashInvested : 0;
  const capRate = purchasePrice > 0 ? annualNOI / purchasePrice : 0;

  return {
    loanAmount,
    monthlyMortgage,
    grossMonthlyIncome,
    vacancyLoss,
    effectiveMonthlyIncome,
    monthlyOperatingExpenses,
    monthlyNOI,
    annualNOI,
    monthlyCashFlow,
    annualCashFlow,
    totalCashInvested,
    cashOnCashReturn,
    capRate,
  };
};
