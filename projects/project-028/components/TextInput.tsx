'use client'

interface TextInputProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder: string
}

export default function TextInput({ label, value, onChange, placeholder }: TextInputProps) {
  return (
    <div className="flex flex-col h-full">
      <label className="block mb-2 font-semibold text-lg">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 min-h-[300px] md:min-h-[400px] p-4 border rounded-lg font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700"
        spellCheck={false}
      />
    </div>
  )
}
