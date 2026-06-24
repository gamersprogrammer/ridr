import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: React.ComponentType<{ className?: string }>;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, icon: Icon, error, className = '', ...props }, ref) => {
    return (
      <div className="w-full text-left">
        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
          {label}
        </label>
        <div className="relative">
          {Icon && <Icon className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />}
          <input
            ref={ref}
            className={`w-full bg-[#fafafa] border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-[#146321] focus:bg-white transition duration-150 ${
              Icon ? 'pl-11' : 'px-4'
            } py-3.5 text-neutral-800 placeholder-neutral-400 ${
              error ? 'border-red-500 focus:border-red-500' : ''
            } ${className}`}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';