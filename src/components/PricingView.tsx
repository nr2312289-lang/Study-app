import { useState } from 'react';
import { Check, Info } from 'lucide-react';
import { PlanTier, StudentAccount } from '../types';
import { SUBSCRIPTION_PLANS } from '../data/studyContent';

interface PricingViewProps {
  account: StudentAccount | null;
  onSelectPlanPreview: (plan: PlanTier) => void;
  onOpenAuth: () => void;
}

export function PricingView({
  account,
  onSelectPlanPreview,
  onOpenAuth,
}: PricingViewProps) {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [notice, setNotice] = useState<string | null>(null);

  const currentPlanId: PlanTier = account?.plan ?? 'free';
  const currentPlan = SUBSCRIPTION_PLANS.find((p) => p.id === currentPlanId) ?? SUBSCRIPTION_PLANS[0];
  const usedToday = account?.aiGenerationsUsedToday ?? 0;

  const handlePlanChange = (planId: PlanTier, planName: string) => {
    if (!account) {
      onOpenAuth();
      return;
    }
    onSelectPlanPreview(planId);
    setNotice(
      planId === 'free'
        ? 'Switched local workspace preview to the Free plan.'
        : `Switched local workspace preview to ${planName}. Live billing requires connecting a payment provider and backend subscription webhooks.`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Plans & Subscription Management
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Transparent limits across Free, Pro, and Premium tiers for school, college, and university students.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
          {(['monthly', 'annual'] as const).map((cycle) => (
            <button
              key={cycle}
              type="button"
              onClick={() => setBillingCycle(cycle)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                billingCycle === cycle
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {cycle === 'monthly' ? 'Monthly Billing' : 'Annual (Save 20%)'}
            </button>
          ))}
        </div>
      </div>

      {/* Current Subscription & Usage Bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#161A28]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Current Workspace Plan
            </div>
            <div className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
              {currentPlan.name} Plan
              <span className="ml-2 text-sm font-normal text-slate-500 dark:text-slate-400">
                · {currentPlan.audience}
              </span>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Today’s AI Usage
            </div>
            <div className="mt-0.5 font-mono-tabular text-sm font-semibold text-slate-900 dark:text-white">
              {usedToday} / {currentPlan.dailyAiLimit === 999 ? 'Unlimited' : currentPlan.dailyAiLimit} generations
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />
          <span>
            Payment gateway integration (Stripe / checkout webhooks) and cloud subscription persistence require backend configuration. You can switch plan tiers locally here to test quota behavior without entering card details.
          </span>
        </div>

        {notice && (
          <div className="mt-3 rounded-xl border border-violet-200 bg-violet-50/70 p-3 text-xs font-medium text-violet-900 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-200">
            {notice}
          </div>
        )}
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isCurrent = currentPlanId === plan.id;
          const displayPrice = billingCycle === 'monthly' ? plan.monthlyPrice : plan.annualPrice;
          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 transition-colors ${
                plan.id === 'pro'
                  ? 'border-violet-500 bg-white shadow-sm dark:border-violet-500 dark:bg-[#161A28]'
                  : 'border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#161A28]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {plan.name}
                  </h2>
                  {plan.id === 'pro' && (
                    <span className="text-xs font-semibold text-violet-600 dark:text-violet-400">
                      Most Popular
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{plan.audience}</p>

                <div className="mt-5 flex items-baseline gap-1">
                  <span className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {displayPrice}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">/ month</span>
                </div>

                <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-5 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent}
                onClick={() => handlePlanChange(plan.id, plan.name)}
                className={`mt-6 w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  isCurrent
                    ? 'border border-slate-200 bg-slate-50 text-slate-500 cursor-default dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                    : plan.id === 'pro'
                    ? 'bg-violet-600 text-white hover:bg-violet-700'
                    : 'border border-slate-200 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {isCurrent ? 'Active Plan' : `Switch to ${plan.name} Preview`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Concrete Comparison Matrix */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-[#161A28]">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Plan Comparison Matrix
        </h3>
        <table className="mt-4 w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <th className="py-2.5 font-semibold">Capability</th>
              <th className="py-2.5 font-semibold">Free</th>
              <th className="py-2.5 font-semibold">Pro</th>
              <th className="py-2.5 font-semibold">Premium</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
            <tr>
              <td className="py-3 font-medium">Daily AI Generations</td>
              <td className="py-3 font-mono-tabular">5 / day</td>
              <td className="py-3 font-mono-tabular">40 / day</td>
              <td className="py-3 font-mono-tabular">Unlimited</td>
            </tr>
            <tr>
              <td className="py-3 font-medium">PDF Summarizer</td>
              <td className="py-3">Text-only</td>
              <td className="py-3">Direct PDF Upload</td>
              <td className="py-3">Unlimited PDFs</td>
            </tr>
            <tr>
              <td className="py-3 font-medium">MCQ Practice</td>
              <td className="py-3">Curated Bank</td>
              <td className="py-3">Unlimited + AI Tests</td>
              <td className="py-3">Unlimited + Adaptive</td>
            </tr>
            <tr>
              <td className="py-3 font-medium">Academic Analytics</td>
              <td className="py-3">Basic Summary</td>
              <td className="py-3">Accuracy & Streaks</td>
              <td className="py-3">Full Diagnostics</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
