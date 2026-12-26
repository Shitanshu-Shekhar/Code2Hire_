import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export const PasswordInput = forwardRef(function PasswordInput(
  { label, error, hint, id, className = '', ...props },
  ref
) {
  const [visible, setVisible] = useState(false);
  const inputId = id || props.name;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium text-[#172033] dark:text-[#F5F5F5]">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          type={visible ? 'text' : 'password'}
          className={`w-full h-10 pl-3 pr-10 text-sm bg-[#F8FAFC] dark:bg-[#202124] text-[#172033] dark:text-[#F5F5F5] border border-[#E2E8F0] dark:border-[#303136] rounded-lg placeholder:text-[#64748B] dark:placeholder:text-[#71717A] hover:border-[#CBD5E1] dark:hover:border-[#3F4147] focus:outline-none focus:border-[#2563EB] dark:focus:border-[#E5E5E5] focus:ring-2 focus:ring-[#2563EB]/15 dark:focus:ring-[#E5E5E5]/15 transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed ${
            error
              ? 'border-[#DC2626] dark:border-[#EF4444] focus:border-[#DC2626] dark:focus:border-[#EF4444] focus:ring-[#DC2626]/15 dark:focus:ring-[#EF4444]/15'
              : ''
          } ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[#64748B] dark:text-[#A1A1AA] hover:text-[#172033] dark:hover:text-[#F5F5F5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:focus-visible:ring-[#E5E5E5] transition-colors"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {error && <p className="text-xs text-[#DC2626] dark:text-[#F87171]">{error}</p>}
      {!error && hint && <p className="text-xs text-[#64748B] dark:text-[#A1A1AA]">{hint}</p>}
    </div>
  );
});
