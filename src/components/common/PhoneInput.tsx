import { useState, useEffect, useMemo, useRef } from "react"
import { Check, ChevronDown, Search } from "lucide-react"
import { cn } from "@/lib/utils"

interface CountryData {
  name: { common: string }
  flags: { svg: string; png: string }
  idd: { root: string; suffixes: string[] }
  cca2: string
  dialCode: string
}

const COMMON_COUNTRIES: CountryData[] = [
  { name: { common: "India" }, flags: { svg: "https://flagcdn.com/in.svg", png: "" }, idd: { root: "+9", suffixes: ["1"] }, cca2: "IN", dialCode: "+91" },
  { name: { common: "Nigeria" }, flags: { svg: "https://flagcdn.com/ng.svg", png: "" }, idd: { root: "+2", suffixes: ["34"] }, cca2: "NG", dialCode: "+234" },
  { name: { common: "Kenya" }, flags: { svg: "https://flagcdn.com/ke.svg", png: "" }, idd: { root: "+2", suffixes: ["54"] }, cca2: "KE", dialCode: "+254" },
  { name: { common: "South Africa" }, flags: { svg: "https://flagcdn.com/za.svg", png: "" }, idd: { root: "+2", suffixes: ["7"] }, cca2: "ZA", dialCode: "+27" },
  { name: { common: "United Kingdom" }, flags: { svg: "https://flagcdn.com/gb.svg", png: "" }, idd: { root: "+4", suffixes: ["4"] }, cca2: "GB", dialCode: "+44" },
  { name: { common: "United States" }, flags: { svg: "https://flagcdn.com/us.svg", png: "" }, idd: { root: "+1", suffixes: [""] }, cca2: "US", dialCode: "+1" },
  { name: { common: "United Arab Emirates" }, flags: { svg: "https://flagcdn.com/ae.svg", png: "" }, idd: { root: "+9", suffixes: ["71"] }, cca2: "AE", dialCode: "+971" },
  { name: { common: "Germany" }, flags: { svg: "https://flagcdn.com/de.svg", png: "" }, idd: { root: "+4", suffixes: ["9"] }, cca2: "DE", dialCode: "+49" },
  { name: { common: "Georgia" }, flags: { svg: "https://flagcdn.com/ge.svg", png: "" }, idd: { root: "+9", suffixes: ["95"] }, cca2: "GE", dialCode: "+995" },
]

interface PhoneInputProps {
  value: string
  onChange: (value: string) => void
  onBlur?: (value: string) => void
  placeholder?: string
  className?: string
  containerClassName?: string
  disabled?: boolean
}

export function PhoneInput({ value, onChange, onBlur, placeholder, className, containerClassName, disabled }: PhoneInputProps) {
  const [open, setOpen] = useState(false)
  const [countries, setCountries] = useState<CountryData[]>(COMMON_COUNTRIES)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Close on outside click
  useEffect(() => {
    if (!open) return
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current && !dropdownRef.current.contains(e.target as Node) &&
        triggerRef.current && !triggerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
        setSearchQuery("")
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [open])

  // Focus search input when dropdown opens
  useEffect(() => {
    if (open) {
      setTimeout(() => searchInputRef.current?.focus(), 10)
    }
  }, [open])

  // Fetch countries on mount
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await fetch("https://restcountries.com/v3.1/all?fields=name,flags,idd,cca2")
        if (!response.ok) throw new Error("API failed")
        const data = await response.json()
        
        const formattedData = data
          .filter((c: any) => c.idd?.root)
          .map((c: any) => ({
            ...c,
            dialCode: c.idd.root + (c.idd.suffixes?.[0] || "")
          }))
          .sort((a: any, b: any) => a.name.common.localeCompare(b.name.common))

        setCountries(formattedData)
      } catch (error) {
        console.error("Failed to fetch countries, using common list:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchCountries()
  }, [])

  // Parse current value
  const parsedValue = useMemo(() => {
    if (!value) return { dialCode: "+91", number: "" }
    
    const matchingCountry = [...countries]
      .sort((a, b) => b.dialCode.length - a.dialCode.length)
      .find(c => value.startsWith(c.dialCode))

    if (matchingCountry) {
      return {
        dialCode: matchingCountry.dialCode,
        number: value.substring(matchingCountry.dialCode.length)
      }
    }

    return { dialCode: "+91", number: value }
  }, [value, countries])

  const selectedCountry = countries.find(c => c.dialCode === parsedValue.dialCode) || countries[0]

  const filteredCountries = useMemo(() => {
    if (!searchQuery) return countries
    const q = searchQuery.toLowerCase()
    return countries.filter(c =>
      c.name.common.toLowerCase().includes(q) || c.dialCode.includes(q)
    )
  }, [countries, searchQuery])

  const handleCountrySelect = (dialCode: string) => {
    onChange(dialCode + parsedValue.number)
    setOpen(false)
    setSearchQuery("")
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newNumber = e.target.value.replace(/[^0-9]/g, "")
    onChange(newNumber ? parsedValue.dialCode + newNumber : "")
  }

  return (
    <div className={cn("relative flex flex-col w-full", containerClassName)}>
      <div 
        className={cn(
          "grid grid-cols-[52px_1fr] h-9 w-full rounded-md border border-slate-200 overflow-hidden bg-white ring-offset-white transition-[box-shadow,ring] focus-within:ring-2 focus-within:ring-slate-400 focus-within:ring-offset-1",
          className,
          disabled && "opacity-50 pointer-events-none"
        )}
      >
        {/* Left Side: Flag Selector */}
        <button
          ref={triggerRef}
          type="button"
          className="flex items-center justify-between w-full h-full px-2 bg-[#f8f9fc] border-r border-slate-200 hover:bg-[#f0f2f8] transition-colors shrink-0 cursor-pointer"
          disabled={loading}
          onClick={() => setOpen(prev => !prev)}
        >
          <div className="flex items-center justify-center w-5 h-5 shrink-0 overflow-hidden">
             <img 
              src={selectedCountry?.flags?.svg} 
              alt={selectedCountry?.name?.common} 
              className="w-full h-3 object-cover shadow-sm rounded-[1px]" 
            />
          </div>
          <ChevronDown className={cn("h-3 w-3 text-slate-500 transition-transform duration-200", open && "rotate-180")} />
        </button>

        {/* Right Side: Input Area */}
        <div className="flex items-center h-full px-3 bg-white overflow-hidden">
          <span className="text-sm font-semibold text-slate-600 select-none mr-1.5 shrink-0 min-w-[32px]">
            {parsedValue.dialCode}
          </span>
          <input
            ref={inputRef}
            type="tel"
            value={parsedValue.number}
            onChange={handleNumberChange}
            onBlur={() => onBlur?.(parsedValue.dialCode + parsedValue.number)}
            placeholder={placeholder || "Enter number"}
            className="flex-1 min-w-0 bg-transparent border-none outline-none focus:ring-0 text-sm font-medium text-slate-900 placeholder:text-slate-300 h-full p-0 pb-0.5 leading-none"
            disabled={disabled}
          />
        </div>
      </div>

      {/* Dropdown - rendered inline (no portal), so it works inside Dialogs */}
      {open && (
        <div
          ref={dropdownRef}
          className="absolute top-[calc(100%+4px)] left-0 z-[9999] w-[300px] bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150"
        >
          {/* Search */}
          <div className="flex items-center gap-2 px-3 border-b border-slate-100">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for countries"
              className="h-10 flex-1 bg-transparent text-sm outline-none border-none placeholder:text-slate-400 font-medium"
            />
          </div>

          {/* Country list */}
          <div className="max-h-[280px] overflow-y-auto overscroll-contain">
            {filteredCountries.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">No country found.</p>
            ) : (
              filteredCountries.map((country) => (
                <div
                  key={country.cca2}
                  onClick={() => handleCountrySelect(country.dialCode)}
                  className="flex items-center justify-between py-2 px-3 cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <img 
                      src={country.flags.svg} 
                      alt={country.name.common} 
                      className="w-5 h-3 object-cover shrink-0 shadow-sm" 
                    />
                    <span className="text-xs font-semibold text-slate-700 truncate">
                      {country.name.common} <span className="text-slate-400 ml-1">({country.dialCode})</span>
                    </span>
                  </div>
                  {parsedValue.dialCode === country.dialCode && (
                    <Check className="h-4 w-4 text-primary shrink-0" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
