export interface SelectFiltroOption {
  value: string;
  label: string;
}

interface SelectFiltroProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectFiltroOption[];
  placeholder: string;
  incluirPlaceholder?: boolean;
}

export function SelectFiltro({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
  incluirPlaceholder = true,
}: SelectFiltroProps) {
  return (
    <div>
      {/* Etiqueta del filtro */}
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-neutral-500"
      >
        {label}
      </label>
      {/* Selector del filtro */}
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm text-neutral-900 outline-none transition-colors focus:border-neutral-900"
      >
        {/* Opción por defecto */}
        {incluirPlaceholder && <option value="">{placeholder}</option>}
        {/* Opciones del filtro */}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
