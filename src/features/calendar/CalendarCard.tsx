import { useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { PanelHeader } from '../../components/PanelHeader'
import {
  formatFullDate,
  formatMonthTitle,
  getMonthGrid,
  getTodayKey,
  parseLocalDateKey,
  shiftMonth,
} from '../../lib/dates'

const WEEKDAY_LABELS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

interface CalendarCardProps {
  selectedDate: string
  completionCountByDate: Record<string, number>
  onSelectDate: (date: string) => void
}

export function CalendarCard({ selectedDate, completionCountByDate, onSelectDate }: CalendarCardProps) {
  const selectedParts = parseLocalDateKey(selectedDate) ?? parseLocalDateKey(getTodayKey())!
  const [visibleMonth, setVisibleMonth] = useState({
    year: selectedParts.year,
    month: selectedParts.month,
  })
  const todayKey = getTodayKey()
  const cells = getMonthGrid(visibleMonth.year, visibleMonth.month)

  function moveMonth(amount: number) {
    setVisibleMonth((current) => shiftMonth(current.year, current.month, amount))
  }

  function selectToday() {
    const today = parseLocalDateKey(todayKey)!
    setVisibleMonth({ year: today.year, month: today.month })
    onSelectDate(todayKey)
  }

  return (
    <section className="panel calendar-panel" aria-labelledby="calendar-title">
      <PanelHeader
        titleId="calendar-title"
        eyebrow="Календарь"
        title="Выберите день"
        description="Отметки привычек привязаны к локальной календарной дате."
        icon={CalendarDays}
      />

      <div className="selected-date-block">
        <span className="metric-label">Выбранный день</span>
        <strong>{formatFullDate(selectedDate)}</strong>
        <code>{selectedDate}</code>
      </div>

      <div className="calendar-toolbar">
        <button className="icon-button" type="button" onClick={() => moveMonth(-1)} aria-label="Предыдущий месяц">
          <ChevronLeft aria-hidden="true" size={20} />
        </button>
        <h3>{formatMonthTitle(visibleMonth.year, visibleMonth.month)}</h3>
        <button className="icon-button" type="button" onClick={() => moveMonth(1)} aria-label="Следующий месяц">
          <ChevronRight aria-hidden="true" size={20} />
        </button>
      </div>

      <div className="calendar-grid calendar-weekdays" aria-hidden="true">
        {WEEKDAY_LABELS.map((weekday) => <span key={weekday}>{weekday}</span>)}
      </div>

      <div className="calendar-grid calendar-days">
        {cells.map((date, index) => date ? (
          <button
            key={date}
            type="button"
            className={[
              'calendar-day',
              date === selectedDate ? 'is-selected' : '',
              date === todayKey ? 'is-today' : '',
            ].filter(Boolean).join(' ')}
            aria-label={`${formatFullDate(date)}${completionCountByDate[date] ? `, выполнено привычек: ${completionCountByDate[date]}` : ''}`}
            aria-pressed={date === selectedDate}
            data-testid={`day-${date}`}
            onClick={() => onSelectDate(date)}
          >
            <span>{parseLocalDateKey(date)!.day}</span>
            {completionCountByDate[date] && <span className="completion-dot" aria-hidden="true" />}
          </button>
        ) : <span className="calendar-day-empty" key={`empty-${index}`} aria-hidden="true" />)}
      </div>

      <button className="secondary-button today-button" type="button" onClick={selectToday}>
        Вернуться к сегодняшнему дню
      </button>
    </section>
  )
}
