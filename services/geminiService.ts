
import { GoogleGenAI } from "@google/genai";
import { ROIInputs, ROIOutputs } from "../types";
import { formatCurrency, formatPercent } from "../utils/formatters";

// In a browser environment without a build step, process.env is not available.
// We wrap this in a try-catch block to prevent a ReferenceError from crashing the app.
let API_KEY: string | undefined;
try {
  API_KEY = process.env.API_KEY;
} catch (e) {
  API_KEY = undefined;
}

if (!API_KEY) {
  console.warn("Gemini API key not found. AI features will be disabled. Make sure to set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const analyzeROIWithGemini = async (
  inputs: ROIInputs,
  outputs: ROIOutputs
): Promise<string> => {
  if (!API_KEY) {
    return "Error: Gemini API key is not configured. Please set the API_KEY environment variable.";
  }

  const model = 'gemini-3-flash-preview';

  const prompt = `
    Analyze the following real estate investment scenario for a property in Dallas, Texas. 
    Provide a brief, easy-to-understand analysis for a potential investor. 
    Focus on the key metrics: Cash-on-Cash Return and Cap Rate. 
    Mention potential risks or things to double-check based on the provided numbers.
    Structure the output in markdown.

    **Scenario Details:**
    ---
    **Purchase & Financing:**
    - Purchase Price: ${formatCurrency(inputs.purchasePrice)}
    - Down Payment: ${inputs.downPaymentPercent}%
    - Loan: ${formatCurrency(outputs.loanAmount)} at ${inputs.interestRate}% for ${inputs.loanTerm} years
    - Closing Costs: ${formatCurrency(outputs.totalCashInvested - inputs.rehabCosts - (inputs.purchasePrice * (inputs.downPaymentPercent/100)))}
    - Rehab Costs: ${formatCurrency(inputs.rehabCosts)}
    - **Total Cash Invested: ${formatCurrency(outputs.totalCashInvested)}**

    **Operations:**
    - Gross Monthly Income: ${formatCurrency(outputs.grossMonthlyIncome)}
    - Monthly Operating Expenses: ${formatCurrency(outputs.monthlyOperatingExpenses)} (Vacancy: ${inputs.vacancyRate}%, Management: ${inputs.propertyManagementRate}%)
    - Monthly Mortgage (P&I): ${formatCurrency(outputs.monthlyMortgage)}
    
    **Key Metrics:**
    - **Monthly Cash Flow: ${formatCurrency(outputs.monthlyCashFlow)}**
    - **Annual Cash Flow: ${formatCurrency(outputs.annualCashFlow)}**
    - **Cash-on-Cash Return: ${formatPercent(outputs.cashOnCashReturn)}**
    - **Cap Rate: ${formatPercent(outputs.capRate)}**
    - **Annual NOI: ${formatCurrency(outputs.annualNOI)}**
    ---
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "An error occurred while analyzing the scenario. Please check the console for details.";
  }
};
