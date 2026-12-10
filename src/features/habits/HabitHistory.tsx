import { History } from 'lucide-react'
import { formatFullDate } from '../../lib/dates'
import { getHabitHistory } from '../../lib/habits'
import type { AppState } from '../../types/models'

interface HabitHistoryProps {
  state: AppState
}

export function HabitHistory({ state }: HabitHistoryProps) {
  const history = getHabitHistory(state)

  return (
    <section className="panel history-panel" aria-labelledby="history-title">
      <header className="history-header">
        <History aria-hidden="true" size={18} />
        <div>
          <span className="panel-eyebrow">Архив</span>
          <h2 id="history-title">История по дням</h2>
        </div>
      </header>

      {history.length > 0 ? (
        <ol className="history-list">
          {history.map((day) => (
            <li className="history-day" key={day.date}>
              <div className="history-date">
                <strong>{formatFullDate(day.date)}</strong>
                <code>{day.date}</code>
              </div>
              <ul>
                {day.habits.map((habit) => <li key={habit.id}>{habit.name}</li>)}
              </ul>
            </li>
          ))}
        </ol>
      ) : (
        <div className="empty-state history-empty">
          <strong>История появится после первой отметки</strong>
          <p>Каждый день будет храниться отдельно.</p>
        </div>
      )}
    </section>
  )
}
