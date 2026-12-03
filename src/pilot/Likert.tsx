import { getLang, useT } from '../lib/i18n'

/** 1–5 agreement scale with accessible names. */
export default function Likert({ name, label, value, onChange }: { name: string; label: string; value: number | null; onChange: (n: number) => void }) {
  const tr = useT()
  return (
    <fieldset lang={getLang()} className="mb-5">
      <legend className="font-semibold mb-2">{label}</legend>
      <div className="flex gap-2 flex-wrap">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer">
            <input type="radio" name={name} className="sr-only peer" checked={value === n} onChange={() => onChange(n)} aria-label={`${label} ${n}: ${tr('scale.' + n)}`} />
            <span className="block w-11 h-11 grid place-items-center font-bold border-[3px] border-black bg-white text-black peer-checked:bg-black peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-4 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#5B3DF5]">{n}</span>
          </label>
        ))}
      </div>
      <div className="flex justify-between text-xs mt-1" style={{ maxWidth: 300 }}><span>{tr('scale.1')}</span><span>{tr('scale.5')}</span></div>
    </fieldset>
  )
}
