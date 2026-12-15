"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { getLocalTimeZone, parseDate, today, type DateValue } from "@internationalized/date"
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react"
import { I18nProvider } from "react-aria-components"

import Calendar from "@/components/ui/heroui-calendar"

interface DatePickerFieldProps {
  id?: string
  value: string
  onChange: (isoDate: string) => void
  placeholder?: string
}

function formatarBr(iso: string): string {
  if (!iso) return ""
  const partes = iso.split("-")
  if (partes.length !== 3) return iso
  const [ano, mes, dia] = partes
  return `${dia}/${mes}/${ano}`
}

export default function DatePickerField({
  id = "data-inicio",
  value,
  onChange,
  placeholder = "Selecione uma data",
}: DatePickerFieldProps) {
  const [aberto, setAberto] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const parsedValue = useMemo(() => {
    if (!value) return null
    try {
      return parseDate(value)
    } catch {
      return null
    }
  }, [value])

  // Mostra o mês anterior à esquerda e o mês atual à direita por padrão
  const focoInicial = useMemo(
    () => parsedValue ?? today(getLocalTimeZone()).subtract({ months: 1 }),
    [parsedValue]
  )

  useEffect(() => {
    if (!aberto) return
    const aoClicarFora = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setAberto(false)
      }
    }
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberto(false)
    }
    document.addEventListener("mousedown", aoClicarFora)
    document.addEventListener("keydown", aoTeclar)
    return () => {
      document.removeEventListener("mousedown", aoClicarFora)
      document.removeEventListener("keydown", aoTeclar)
    }
  }, [aberto])

  const selecionarData = (novaData: DateValue) => {
    onChange(novaData.toString())
    setAberto(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        <button
          id={id}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={aberto}
          onClick={() => setAberto((a) => !a)}
          className={`hc-card campo pl-10 pr-9 text-left flex items-center cursor-pointer transition-colors duration-state-change ${
            aberto ? "border-light-primary" : "hover:border-light-primary"
          }`}
        >
          <CalendarDays
            className="w-5 h-5 absolute left-3 text-light-primary hc-accent-text pointer-events-none shrink-0"
            aria-hidden="true"
          />
          <span className={value ? "text-light-on-surface" : "text-light-on-surface-variant hc-muted"}>
            {value ? formatarBr(value) : placeholder}
          </span>
        </button>

        {value && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onChange("")
            }}
            aria-label="Limpar data selecionada"
            className="foco absolute right-2.5 p-1 rounded-full text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {aberto && (
        <div
          role="dialog"
          aria-label="Calendário — Quando começou?"
          className="hc-card absolute left-0 z-40 mt-2 max-w-[calc(100vw-2rem)] rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-lg"
        >
          <I18nProvider locale="pt-BR">
            <Calendar
              aria-label="Quando começou?"
              className="@container-normal w-full max-w-none overflow-x-auto"
              visibleDuration={{ months: 2 }}
              value={parsedValue}
              defaultFocusedValue={focoInicial}
              onChange={selecionarData}
            >
              <div className="mx-auto flex flex-col md:flex-row w-max gap-6">
                <div className="w-64">
                  <Calendar.Header>
                    <Calendar.NavButton slot="previous">
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </Calendar.NavButton>
                    <Calendar.Heading className="flex-none capitalize" />
                    <div className="size-6" />
                  </Calendar.Header>
                  <Calendar.Grid>
                    <Calendar.GridHeader>
                      {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
                    </Calendar.GridHeader>
                    <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
                  </Calendar.Grid>
                </div>

                <div className="w-64">
                  <Calendar.Header>
                    <div className="size-6" />
                    <Calendar.Heading className="flex-none capitalize" offset={{ months: 1 }} />
                    <Calendar.NavButton slot="next">
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </Calendar.NavButton>
                  </Calendar.Header>
                  <Calendar.Grid offset={{ months: 1 }}>
                    <Calendar.GridHeader>
                      {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
                    </Calendar.GridHeader>
                    <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
                  </Calendar.Grid>
                </div>
              </div>
            </Calendar>
          </I18nProvider>
        </div>
      )}
    </div>
  )
}
