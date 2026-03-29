"use client";

import { useState } from "react";
import { generateText } from "ai";
import { deepseek } from "@ai-sdk/deepseek";

function getDeepSeekClient() {
  return deepseek("deepseek-chat");
}

const TAX_TYPES = ["Income Tax (Federal)", "Income Tax (State)", "Payroll Tax", "Sales Tax", "Property Tax", "Estate/Gift Tax", "Excise Tax", "Other"];
const NOTICE_TYPES = ["CP/Notice of Underpayment", "CP/Notice of Overclaim", "Math Error Notice", "Audit Selection Letter", "Field Audit Notice", "Office Audit Notice", "Appeals Notice", "Collection Notice", "State Tax Notice"];
const RESOLUTION_OPTIONS = ["Waiver / Correction Accepted", "Penalty Abatement Request", "Installment Agreement", "Offer in Compromise", "Appeal to IRS Office of Appeals", "Audit Reconsideration", "No Response Yet"];

type Section = { title: string; fields: { label: string; key: string; type: string; placeholder: string; options?: string[]; required?: boolean }[] };

const SECTIONS: Section[] = [
  {
    title: "Notice Details",
    fields: [
      { label: "Tax Type", key: "taxType", type: "select", placeholder: "Select tax type...", options: TAX_TYPES },
      { label: "Notice Type (CP/Notice Number)", key: "noticeType", type: "select", placeholder: "Select notice type...", options: NOTICE_TYPES },
      { label: "Tax Year(s) Affected", key: "taxYear", type: "text", placeholder: "e.g., 2022, 2023, or 2020-2023", required: true },
      { label: "Jurisdiction (IRS Campus, State, City)", key: "jurisdiction", type: "text", placeholder: "e.g., IRS Austin Campus, CA FTB, NYC DOF" },
    ],
  },
  {
    title: "Issue Details",
    fields: [
      { label: "Issue Being Raised by Tax Authority", key: "issue", type: "textarea", placeholder: "Describe exactly what the notice says the issue is — copy from the notice if possible...", required: true },
      { label: "Amount at Stake (Tax, Penalty, Interest)", key: "amount", type: "text", placeholder: "e.g., $15,000 tax + $3,000 penalty + $1,200 interest" },
      { label: "Your Response / Position", key: "response", type: "textarea", placeholder: "Describe your position or explanation for the issue..." },
    ],
  },
  {
    title: "Facts & Evidence",
    fields: [
      { label: "Supporting Documentation Available", key: "evidence", type: "textarea", placeholder: "List documentation available: returns, receipts, invoices, contracts, bank statements, W-2s, 1099s, etc." },
      { label: "Tax Professional Representation", key: "repStatus", type: "text", placeholder: "e.g., CPA handling, enrolled agent, attorney, unrepresented" },
      { label: "Relevant Context or Special Circumstances", key: "context", type: "textarea", placeholder: "Any special circumstances: natural disaster, illness, reasonable cause, first-time penalty, etc." },
    ],
  },
  {
    title: "Desired Outcome",
    fields: [
      { label: "Requested Resolution", key: "resolution", type: "select", placeholder: "Select desired outcome...", options: RESOLUTION_OPTIONS },
      { label: "Additional Notes", key: "notes", type: "textarea", placeholder: "Any additional information relevant to the response..." },
    ],
  },
];

export default function TaxAuditDefensePage() {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [output, setOutput] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState(0);

  const handleChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleGenerate = async () => {
    setLoading(true);
    setOutput("");
    try {
      const { text } = await generateText({
        model: getDeepSeekClient(),
        prompt: `You are an expert enrolled agent and tax attorney. Generate a complete tax compliance notice response and audit defense package for the following tax matter.

TAX INFORMATION:
${Object.entries(formData).map(([k, v]) => `${k}: ${v}`).join("\n")}

Generate a comprehensive tax notice response package containing ALL of the following documents:

# TAX COMPLIANCE NOTICE RESPONSE & AUDIT DEFENSE PACKAGE

## 1. RESPONSE LETTER (IRS/STATE APPROPRIATE FORMAT)
Write a professionally formatted response letter suitable for submission to the IRS or state tax authority including:
- Proper administrative format (to whom it may concern / specific notice number)
- Acknowledgment of the notice and notice number
- Clear statement of the taxpayer's position
- Factual response to the specific issue raised
- Reference to enclosed documentation
- Requested outcome (adjustment, waiver, correction)
- Taxpayer identification information and contact
- Power of attorney information if represented

## 2. ISSUE ANALYSIS (PLAIN LANGUAGE)
Write a clear, plain-language explanation of the tax issue:
- What the IRS/state says the problem is
- Why the taxpayer disagrees or agrees
- What the correct tax treatment should be
- What tax law and regulations support the taxpayer's position
- Any gray areas or legitimate interpretive differences
- Risk assessment (likelihood of prevailing)
This should be written so a non-tax-professional can understand the issue.

## 3. SUPPORTING DOCUMENTATION CHECKLIST
Create a comprehensive checklist of documents to submit organized by issue:
- Tax returns and worksheets
- Source documents (W-2s, 1099s, K-1s)
- Receipts and invoices
- Bank statements
- Contracts and agreements
- Mileage logs or vehicle records
- Home office documentation
- Depreciation schedules
- Prior year returns for comparison
- Correspondence with prior preparers

## 4. PENALTY ABATEMENT REQUEST (if applicable)
If penalties are involved, generate a formal penalty abatement request including:
- Which penalties are being abated
- Reasonable cause statement specific to the facts
- Acceptable reasonable cause criteria under IRS regulations
- Facts demonstrating the taxpayer exercised ordinary business care
- Any first-time penalty abatement (FTPA) eligibility
- Compliance history and prior penalty record
- Commitment to future compliance

## 5. INSTALLMENT AGREEMENT PROPOSAL (if applicable)
If the taxpayer cannot pay the full amount, generate an installment agreement proposal including:
- Proposed monthly payment amount
- Duration of the agreement
- Financial statement summary (Form 433-A or 433-F framework)
- Justification for the proposed payment
- Proposed payment method
- Commitment to filing current and future returns
- Automatic withdrawal authorization

## 6. OFFER IN COMPROMISE FRAMEWORK (if applicable)
Generate an offer in compromise framework including:
- OIC eligibility analysis (doubt as to collectibility vs. doubt as to liability)
- Reasonable collection potential calculation
- Asset and liability analysis
- Income and expense analysis
- Proposed offer amount and payment terms
- Initial deposit requirement
- OIC acceptance likelihood factors
- Alternatives if OIC is rejected

## 7. APPEAL PREPARATION GUIDE (if contesting)
If the taxpayer is contesting the notice, generate an appeal preparation guide including:
- Appeal rights and procedures
- How to protest the notice (30-day, 60-day, 90-day letters)
- What to include in the protest
- Relevant tax court procedures
- Informal conference procedures
- Documentation for the appeal
- Timeline for each step
- Settlement conference preparation

## 8. FOLLOW-UP TIMELINE
Create a comprehensive action timeline:
- Immediate action items (within 7 days of notice receipt)
- Short-term deadlines (30/60/90 day deadlines)
- Key milestones in the audit/appeal process
- Reminders for filing current-year returns
- Contact information for IRS Taxpayer Advocate Service (if needed)
- Statute of limitations dates
- Estimated resolution timeline

All documents should be professionally formatted, technically accurate, and immediately usable for submission to the IRS or state tax authority.`,
      });
      setOutput(text);
    } catch (err) {
      setOutput(`Error: ${err instanceof Error ? err.message : String(err)}`);
    }
    setLoading(false);
  };

  const currentFields = SECTIONS[activeSection]?.fields || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] to-[#1a1a2e] text-white">
      <div className="max-w-6xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-purple-400 mb-1">Tax Compliance Notice Response & Audit Defense Generator</h1>
          <p className="text-gray-400 text-sm">Prepare professional IRS and state tax notice responses and audit documentation</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#12122a] border border-purple-900/40 rounded-xl p-6">
            <div className="flex flex-wrap gap-2 mb-6">
              {SECTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setActiveSection(i)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    activeSection === i ? "bg-purple-600 text-white" : "bg-[#1a1a2e] text-gray-400 hover:text-white border border-gray-700"
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {currentFields.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs text-gray-400 mb-1">
                    {field.label} {field.required && <span className="text-purple-400">*</span>}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      className="w-full bg-[#1a1a2e] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none resize-y"
                      rows={4}
                      placeholder={field.placeholder}
                      value={formData[field.key] || ""}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                    />
                  ) : field.type === "select" ? (
                    <select
                      className="w-full bg-[#1a1a2e] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
                      value={formData[field.key] || ""}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                    >
                      <option value="">{field.placeholder}</option>
                      {field.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input
                      type="text"
                      className="w-full bg-[#1a1a2e] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
                      placeholder={field.placeholder}
                      value={formData[field.key] || ""}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-between mt-6">
              <button
                onClick={() => setActiveSection((s) => Math.max(0, s - 1))}
                disabled={activeSection === 0}
                className="px-4 py-2 rounded-lg text-sm bg-gray-700 hover:bg-gray-600 disabled:opacity-30 transition-all"
              >
                ← Back
              </button>
              {activeSection < SECTIONS.length - 1 ? (
                <button
                  onClick={() => setActiveSection((s) => s + 1)}
                  className="px-4 py-2 rounded-lg text-sm bg-purple-600 hover:bg-purple-500 transition-all"
                >
                  Next →
                </button>
              ) : (
                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="px-6 py-2 rounded-lg text-sm bg-purple-600 hover:bg-purple-500 disabled:opacity-50 transition-all font-medium"
                >
                  {loading ? "Generating..." : "Generate Response Package"}
                </button>
              )}
            </div>
          </div>

          <div className="bg-[#12122a] border border-purple-900/40 rounded-xl p-6">
            <h2 className="text-sm font-semibold text-purple-300 mb-4">Generated Tax Response Package</h2>
            {output ? (
              <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap text-gray-200 overflow-y-auto max-h-[600px]">
                {output}
              </div>
            ) : (
              <div className="text-gray-500 text-sm italic mt-8 text-center">
                Complete the form and click &quot;Generate Response Package&quot; to produce a complete tax response package.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
