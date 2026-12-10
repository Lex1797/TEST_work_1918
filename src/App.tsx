import { useMemo } from 'react'
import { CalendarRange, HardDrive } from 'lucide-react'
import './App.css'
import { CalendarCard } from './features/calendar/CalendarCard'
import { EntertainmentCard } from './features/entertainment/EntertainmentCard'
import { HabitHistory } from './features/habits/HabitHistory'
import { HabitsCard } from './features/habits/HabitsCard'
import { NewsSection } from './features/news/NewsSection'
import { ProfileCard } from './features/profile/ProfileCard'
import { usePersistentAppState } from './hooks/usePersistentAppState'
import { formatFullDateWithWeekday, getTodayKey } from './lib/dates'
import { drawTarotForDate } from './lib/entertainment'
import { createHabit, getCompletionCountByDate, toggleHabitCompletion } from './lib/habits'
import type { NewsReaction, Profile } from './types/models'

export default function App() {
  const [state, setState] = usePersistentAppState()
  const todayKey = getTodayKey()
  const completionCountByDate = useMemo(() => getCompletionCountByDate(state.completions), [state.completions])

  function saveProfile(profile: Profile) {
    setState((current) => ({ ...current, profile }))
  }

  function selectDate(selectedDate: string) {
    setState((current) => ({ ...current, selectedDate }))
  }

  function addHabit(name: string) {
    const habit = createHabit(name)
    setState((current) => ({ ...current, habits: [...current.habits, habit] }))
  }

  function toggleHabit(habitId: string) {
    setState((current) => toggleHabitCompletion(current, habitId, current.selectedDate))
  }

  function drawTarot() {
    setState((current) => drawTarotForDate(current, current.selectedDate))
  }

  function registerNewsClick(newsId: string) {
    setState((current) => ({
      ...current,
      newsClicks: {
        ...current.newsClicks,
        [newsId]: (current.newsClicks[newsId] ?? 0) + 1,
      },
    }))
  }

  function changeNewsReaction(newsId: string, reaction: NewsReaction | null) {
    setState((current) => {
      const newsReactions = { ...current.newsReactions }
      if (reaction) {
        newsReactions[newsId] = reaction
      } else {
        delete newsReactions[newsId]
      }
      return { ...current, newsReactions }
    })
  }

  function resetNewsAdaptation() {
    setState((current) => ({ ...current, newsReactions: {}, newsClicks: {} }))
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <a className="brand" href="#main-content" aria-label="Мой день — к основному содержимому">
            <CalendarRange aria-hidden="true" size={25} strokeWidth={1.7} />
            <span>Мой день</span>
          </a>
          <div className="storage-status" title="Профиль, привычки, отметки, карты Таро, клики и реакции хранятся в localStorage">
            <span className="status-dot" aria-hidden="true" />
            <HardDrive aria-hidden="true" size={15} />
            <span>Сохранено на этом устройстве</span>
          </div>
        </div>
      </header>

      <main id="main-content" className="main-content">
        <section className="page-intro" aria-labelledby="page-title">
          <div>
            <p className="page-kicker">Личный кабинет</p>
            <h1 id="page-title">Соберите свой день</h1>
            <p className="page-subtitle">Профиль, привычки, Таро и адаптация новостей хранятся локально. Актуальные публикации загружаются из открытого RSS Lenta.ru.</p>
          </div>
          <div className="header-date">
            <span className="metric-label">Активная дата</span>
            <strong>{formatFullDateWithWeekday(state.selectedDate)}</strong>
            <code>{state.selectedDate}</code>
          </div>
        </section>

        <div className="dashboard-grid">
          <ProfileCard profile={state.profile} todayKey={todayKey} onSave={saveProfile} />
          <CalendarCard
            selectedDate={state.selectedDate}
            completionCountByDate={completionCountByDate}
            onSelectDate={selectDate}
          />
          <div className="habits-column">
            <HabitsCard
              habits={state.habits}
              completions={state.completions}
              selectedDate={state.selectedDate}
              onAddHabit={addHabit}
              onToggleHabit={toggleHabit}
            />
            <HabitHistory state={state} />
          </div>
        </div>

        <EntertainmentCard
          selectedDate={state.selectedDate}
          tarotDraw={state.tarotDraws.find((draw) => draw.date === state.selectedDate) ?? null}
          onDrawTarot={drawTarot}
        />

        <NewsSection
          interests={state.profile?.interests ?? []}
          reactions={state.newsReactions}
          clicks={state.newsClicks}
          onNewsClick={registerNewsClick}
          onReaction={changeNewsReaction}
          onResetAdaptation={resetNewsAdaptation}
        />
      </main>

      <footer className="app-footer">
        <p>Личные данные доступны только в этом браузере. Очистка сайтовых данных удалит профиль и историю.</p>
        <span>Локальное хранение · v1</span>
      </footer>
    </div>
  )
}
