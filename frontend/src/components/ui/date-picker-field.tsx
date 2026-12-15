"use client"

import { useMemo, useRef, useState } from "react"
import { CalendarDate, getLocalTimeZone, parseDate, today, type DateValue } from "@internationalized/date"
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react"
import { Dialog, I18nProvider, Popover } from "react-aria-components"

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
  const [anoAberto, setAnoAberto] = useState(false)
  const triggerWrapRef = useRef<HTMLDivElement>(null)

  const parsedValue = useMemo(() => {
    if (!value) return null
    try {
      return parseDate(value)
    } catch {
      return null
    }
  }, [value])

  const hoje = useMemo(() => today(getLocalTimeZone()), [])
  const minData = useMemo(() => new CalendarDate(1950, 1, 1), [])
  const maxData = useMemo(() => hoje.add({ years: 2 }), [hoje])

  const abrirOuFechar = (proximo: boolean) => {
    setAberto(proximo)
    if (!proximo) setAnoAberto(false)
  }

  const selecionarData = (novaData: DateValue) => {
    onChange(novaData.toString())
    abrirOuFechar(false)
  }

  return (
    <div ref={triggerWrapRef} className="relative">
      <div className="relative flex items-center">
        <button
          id={id}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={aberto}
          onClick={() => abrirOuFechar(!aberto)}
          className={`hc-card campo pl-10 pr-9 text-left flex items-center cursor-pointer transition-colors duration-state-change ${
            aberto ? "border-light-primary" : "hover:border-light-primary"
          }`}
        >
          <CalendarDays
            size={20}
            strokeWidth={1.75}
            absoluteStrokeWidth
            className="absolute left-3 text-light-primary hc-accent-text pointer-events-none shrink-0"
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
            <X size={16} strokeWidth={2} absoluteStrokeWidth aria-hidden="true" />
          </button>
        )}
      </div>

      <Popover
        triggerRef={triggerWrapRef}
        isOpen={aberto}
        onOpenChange={abrirOuFechar}
        placement="bottom start"
        shouldFlip
        offset={8}
        containerPadding={16}
        className="hc-card z-50 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xl outline-none"
      >
        <Dialog aria-label="Calendário — Quando começou?" className="outline-none">
          <I18nProvider locale="pt-BR">
            <Calendar
              aria-label="Quando começou?"
              value={parsedValue}
              defaultFocusedValue={parsedValue ?? hoje}
              minValue={minData}
              maxValue={maxData}
              isYearPickerOpen={anoAberto}
              onYearPickerOpenChange={setAnoAberto}
              onChange={selecionarData}
            >
              <Calendar.Header>
                <Calendar.YearPickerTrigger className="px-1.5 py-1 hover:bg-light-surface-container-low rounded-sm">
                  <Calendar.YearPickerTriggerHeading className="capitalize font-label text-label-lg text-light-on-surface" />
                  <Calendar.YearPickerTriggerIndicator>
                    <ChevronRight size={16} strokeWidth={2} absoluteStrokeWidth aria-hidden="true" />
                  </Calendar.YearPickerTriggerIndicator>
                </Calendar.YearPickerTrigger>

                <div className="flex items-center gap-1">
                  <Calendar.NavButton slot="previous">
                    <ChevronLeft size={16} strokeWidth={2} absoluteStrokeWidth aria-hidden="true" />
                  </Calendar.NavButton>
                  <Calendar.NavButton slot="next">
                    <ChevronRight size={16} strokeWidth={2} absoluteStrokeWidth aria-hidden="true" />
                  </Calendar.NavButton>
                </div>
              </Calendar.Header>

              <Calendar.Grid>
                <Calendar.GridHeader>
                  {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
                </Calendar.GridHeader>
                <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
              </Calendar.Grid>

              <Calendar.YearPickerGrid>
                <Calendar.YearPickerGridBody>
                  {({ year }) => <Calendar.YearPickerCell year={year} />}
                </Calendar.YearPickerGridBody>
              </Calendar.YearPickerGrid>
            </Calendar>
          </I18nProvider>
        </Dialog>
      </Popover>
    </div>
  )
}
