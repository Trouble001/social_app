export function AuthFormShell({
  title,
  subtitle,
  errorMessage,
  successMessage,
  children,
  footer,
  maxWidthClass = "max-w-md",
}) {
  return (
    <div className={`mx-auto w-full ${maxWidthClass}`}>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
          {subtitle ? <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p> : null}
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {errorMessage}
          </div>
        ) : null}

        {successMessage ? (
          <div
            role="status"
            className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            {successMessage}
          </div>
        ) : null}

        {children}

        {footer ? (
          <div className="mt-6 border-t border-slate-100 pt-5 text-sm text-slate-600">{footer}</div>
        ) : null}
      </div>
    </div>
  );
}