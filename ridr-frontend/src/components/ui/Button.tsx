import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  isLoading,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles = "w-full py-3.5 px-4 rounded-xl font-bold text-sm tracking-wide transition-all transform active:scale-[0.99] flex items-center justify-center gap-2 duration-150";
  
  const variants = {
    primary: "bg-brand-green text-white shadow-lg shadow-[#146321]/20 hover:bg-[#0f4a18] disabled:bg-neutral-300 disabled:text-neutral-500 disabled:shadow-none",
    secondary: "bg-white text-neutral-800 border border-neutral-200 hover:bg-neutral-50 shadow-sm",
    outline: "border-1 border-[#146321] text-brand-green hover:bg-[#146321]/5",
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        children
      )}
    </button>
  );
};