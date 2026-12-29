export function PasswordField({ name, label, error, autoComplete = "new-password" }: {
  name: string;
  label: string;
  error?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input" name={name} type="password" autoComplete={autoComplete} required aria-invalid={Boolean(error)} />
      {error && <span className="mt-1 block text-sm text-red-700">{error}</span>}
    </label>
  );
}
