import { useState } from 'react'
import { Check, ListChecks, Plus } from 'lucide-react'
import { PanelHeader } from '../../components/PanelHeader'
import { isHabitCompleted } from '../../lib/habits'
import type { Habit, HabitCompletion } from '../../types/models'

interface HabitsCardProps {
  habits: Habit[]
  completions: HabitCompletion[]
  selectedDate: string
  onAddHabit: (name: string) => void
  onToggleHabit: (habitId: string) => void
}

export function HabitsCard({ habits, completions, selectedDate, onAddHabit, onToggleHabit }: HabitsCardProps) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const completedCount = habits.filter((habit) => isHabitCompleted(completions, habit.id, selectedDate)).length
  const progress = habits.length > 0 ? Math.round((completedCount / habits.length) * 100) : 0

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Введите название привычки.')
      return
    }

    onAddHabit(trimmedName)
    setName('')
    setError('')
  }

  return (
    <section className="panel habits-panel" aria-labelledby="habits-title">
      <PanelHeader
        titleId="habits-title"
        eyebrow="Привычки"
        title="Ритм выбранного дня"
        description="Нажмите на привычку, чтобы отметить или снять выполнение."
        icon={ListChecks}
      />

      <form className="habit-form" onSubmit={handleSubmit} noValidate>
        <label className="sr-only" htmlFor="habit-name">Название новой привычки</label>
        <input
          id="habit-name"
          className="text-input"
          type="text"
          value={name}
          maxLength={80}
          placeholder="Например, читать 20 минут"
          onChange={(event) => {
            setName(event.target.value)
            setError('')
          }}
        />
        <button className="primary-button add-habit-button" type="submit" aria-label="Добавить привычку">
          <Plus aria-hidden="true" size={19} />
          <span>Добавить</span>
        </button>
      </form>
      {error && <p className="form-message is-error" role="alert">{error}</p>}

      {habits.length > 0 ? (
        <>
          <div className="habit-progress" aria-label={`Выполнено ${completedCount} из ${habits.length} привычек`}>
            <div className="progress-copy">
              <span>Выполнено за день</span>
              <strong>{completedCount} / {habits.length}</strong>
            </div>
            <div className="progress-track" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="habit-list">
            {habits.map((habit) => {
              const completed = isHabitCompleted(completions, habit.id, selectedDate)
              return (
                <button
                  className={`habit-row${completed ? ' is-completed' : ''}`}
                  type="button"
                  key={habit.id}
                  data-habit-id={habit.id}
                  aria-pressed={completed}
                  onClick={() => onToggleHabit(habit.id)}
                >
                  <span className="habit-check" aria-hidden="true">
                    {completed && <Check size={16} strokeWidth={2.4} />}
                  </span>
                  <span className="habit-name">{habit.name}</span>
                  <span className="habit-state">{completed ? 'Выполнено' : 'Отметить'}</span>
                </button>
              )
            })}
          </div>
        </>
      ) : (
        <div className="empty-state">
          <strong>Пока нет привычек</strong>
          <p>Добавьте первую — она сохранится после перезагрузки.</p>
        </div>
      )}
    </section>
  )
}
