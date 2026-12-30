export function PrivacyField({ isPrivate = false }: { isPrivate?: boolean }) {
  const options = [
    { value: "public", label: "Public", hint: "Anyone can follow you and see your public wishes." },
    { value: "private", label: "Private", hint: "Only people you approve can follow you and see your wishes." },
  ];
  return (
    <fieldset className="space-y-2">
      <legend className="label">Account type</legend>
      {options.map((o) => (
        <label key={o.value} className="flex items-start gap-2">
          <input type="radio" name="accountType" value={o.value} defaultChecked={(o.value === "private") === isPrivate} className="mt-1 accent-violet-600" />
          <span>
            <span className="block text-sm font-semibold">{o.label}</span>
            <span className="block text-sm text-slate-500">{o.hint}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
