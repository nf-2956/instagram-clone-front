// Label above the input, icon on the left, optional hint, error text below.
// `trailing` is an optional element inside the input on the right (e.g. show / hide password).
const AuthField = ({ id, label, icon: Icon, hint, trailing, error, ...inputProps }) => (
  <div className="flex w-full flex-col gap-1.5">
    <label htmlFor={id} className="px-1 text-sm font-medium">
      {label}
    </label>
    <div
      className={`input flex h-12 items-center gap-3 border-base-300 bg-base-200/60 transition-colors focus-within:bg-base-100 ${
        error ? 'border-error' : 'focus-within:border-accent'
      }`}
    >
      {Icon && <Icon size={18} className="shrink-0 text-base-content/50" />}
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className="w-full min-w-0 grow bg-transparent placeholder:text-base-content/45"
        {...inputProps}
      />
      {trailing}
    </div>
    {error ? (
      <p id={`${id}-error`} className="px-1 text-xs text-error">
        {error}
      </p>
    ) : (
      hint && (
        <p id={`${id}-hint`} className="px-1 text-xs text-base-content/60">
          {hint}
        </p>
      )
    )}
  </div>
);

export default AuthField;
