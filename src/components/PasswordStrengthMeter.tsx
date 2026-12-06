import React from 'react';

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  hint: string;
  barColor: string;
  textColor: string;
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return {
      score: 0,
      label: '',
      hint: 'Use at least 8 characters with letters, a number, and a symbol.',
      barColor: 'bg-slate-200',
      textColor: 'text-slate-500',
    };
  }

  let checks = 0;
  if (password.length >= 8) checks += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) checks += 1;
  if (/\d/.test(password)) checks += 1;
  if (/[^A-Za-z0-9]/.test(password)) checks += 1;

  if (password.length < 8 || checks <= 1) {
    return {
      score: 1,
      label: 'Weak',
      hint: 'Add uppercase letters, a number, and at least 8 characters.',
      barColor: 'bg-red-500',
      textColor: 'text-red-700',
    };
  }
  if (checks === 2) {
    return {
      score: 2,
      label: 'Fair',
      hint: 'Add a number or symbol to make your password stronger.',
      barColor: 'bg-[#F59E0B]',
      textColor: 'text-amber-700',
    };
  }
  if (checks === 3) {
    return {
      score: 3,
      label: 'Good',
      hint: 'Good password. Add a symbol for extra security.',
      barColor: 'bg-[#0F766E]',
      textColor: 'text-[#0F766E]',
    };
  }
  return {
    score: 4,
    label: 'Strong',
    hint: 'Strong password.',
    barColor: 'bg-[#0F766E]',
    textColor: 'text-[#0F766E]',
  };
}

interface PasswordStrengthMeterProps {
  id?: string;
  password: string;
}

export function PasswordStrengthMeter({
  id = 'password-strength',
  password,
}: PasswordStrengthMeterProps) {
  const strength = evaluatePasswordStrength(password);

  return (
    <div id={id} className="pt-1 space-y-1">
      <div
        className="grid grid-cols-4 gap-1.5"
        role="progressbar"
        aria-valuenow={strength.score}
        aria-valuemin={0}
        aria-valuemax={4}
        aria-label="Password strength"
      >
        {[1, 2, 3, 4].map((segment) => (
          <div
            key={segment}
            className={`h-1.5 rounded-full transition-colors duration-150 ${
              strength.score >= segment ? strength.barColor : 'bg-slate-200'
            }`}
          />
        ))}
      </div>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-500">{strength.hint}</span>
        {strength.label && (
          <span className={`font-medium shrink-0 ${strength.textColor}`}>
            {strength.label}
          </span>
        )}
      </div>
    </div>
  );
}
