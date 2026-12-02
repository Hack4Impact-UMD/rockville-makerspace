interface DropdownProps {
  id: string;
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
}

export function Dropdown({
  id,
  label,
  options,
  value,
  onChange,
  required = false,
  placeholder = "Select one",
}: DropdownProps) {
  return (
    <div className="flex w-full max-w-[720px] flex-col gap-1 lg:gap-[10px]">
      <label
        htmlFor={id}
        className="text-base font-medium sm:text-lg lg:text-[32px]"
      >
        {label}
        {required && <span className="text-warning">*</span>}
      </label>
      <div className="relative h-[46px] w-full sm:h-14 lg:h-[64px]">
        <select
          id={id}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`h-full w-full cursor-pointer appearance-none rounded-md bg-[#F0F0F0] px-4 py-2 text-base font-medium sm:px-4 sm:text-lg lg:px-[20px] lg:py-3 lg:text-[28px] ${
            value === "" ? "text-[#565656]" : "text-[#0B7285]"
          }`}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-[#0B7285] lg:right-4 lg:size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>
      {required && (
        <span className="text-xs font-normal lg:text-[20px]">Required</span>
      )}
    </div>
  );
}
