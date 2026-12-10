import { Dices, MoonStar, ScrollText, Sparkles, Sun } from 'lucide-react'
import { useState } from 'react'
import { PanelHeader } from '../../components/PanelHeader'
import { formatFullDate } from '../../lib/dates'
import { getDailyEntertainment, getTarotCardById, rollDice } from '../../lib/entertainment'
import type { LocalDateKey, TarotCardDraw } from '../../types/models'

interface EntertainmentCardProps {
  selectedDate: LocalDateKey
  tarotDraw: TarotCardDraw | null
  onDrawTarot: () => void
}

interface DiceRoll {
  date: LocalDateKey
  value: number
  sequence: number
}

export function EntertainmentCard({ selectedDate, tarotDraw, onDrawTarot }: EntertainmentCardProps) {
  const [lastDiceRoll, setLastDiceRoll] = useState<DiceRoll | null>(null)
  const daily = getDailyEntertainment(selectedDate)
  const tarotCard = tarotDraw ? getTarotCardById(tarotDraw.cardId) : null
  const diceRoll = lastDiceRoll?.date === selectedDate ? lastDiceRoll : null

  function handleDiceRoll() {
    setLastDiceRoll({
      date: selectedDate,
      value: rollDice(),
      sequence: (diceRoll?.sequence ?? 0) + 1,
    })
  }

  return (
    <section className="panel entertainment-panel" aria-labelledby="entertainment-title">
      <PanelHeader
        titleId="entertainment-title"
        eyebrow="Развлечения"
        title="Пауза для любопытства"
        description="Установка и гороскоп зависят от выбранной даты. Это развлекательный контент, а не предсказание, совет или способ принимать решения."
        icon={Sparkles}
      />

      <div className="entertainment-date">
        <span className="metric-label">Дата для всех развлечений</span>
        <strong>{formatFullDate(selectedDate)}</strong>
        <code>{selectedDate}</code>
      </div>

      <div className="daily-insights">
        <article className="daily-insight">
          <ScrollText aria-hidden="true" size={20} strokeWidth={1.6} />
          <span className="entertainment-label">Развлекательный контент</span>
          <h3>Установка на день</h3>
          <p>{daily.intention}</p>
        </article>
        <article className="daily-insight">
          <Sun aria-hidden="true" size={20} strokeWidth={1.6} />
          <span className="entertainment-label">Развлекательный контент</span>
          <h3>Гороскоп дня</h3>
          <p>{daily.horoscope}</p>
          <span className="zodiac-note">Знак выбранной календарной даты: {daily.zodiacSign}</span>
        </article>
      </div>

      <div className="entertainment-actions">
        <article className="entertainment-action">
          <div className="action-heading">
            <MoonStar aria-hidden="true" size={20} strokeWidth={1.6} />
            <div>
              <span className="entertainment-label">Таро · развлекательный контент</span>
              <h3>Карта выбранного дня</h3>
            </div>
          </div>

          <div className="tarot-layout">
            <div className={tarotCard ? 'tarot-card-face' : 'tarot-card-back'} aria-hidden="true">
              <MoonStar size={27} strokeWidth={1.35} />
              <span>{tarotCard ? 'TAROT' : '?'}</span>
              <small>{tarotCard ? tarotCard.name : 'Карта закрыта'}</small>
            </div>
            <div className="tarot-copy" role="status" aria-live="polite" aria-atomic="true">
              {tarotCard ? (
                <>
                  <strong>{tarotCard.name}</strong>
                  <p>{tarotCard.description}</p>
                  <span>Карта сохранена для {formatFullDate(selectedDate)}.</span>
                </>
              ) : (
                <>
                  <strong>Карта ещё не открыта</strong>
                  <p>Нажмите кнопку — только после этого появится случайная карта.</p>
                </>
              )}
            </div>
          </div>

          <p className="entertainment-rule" id="tarot-rule">
            Одна карта на календарный день. Она сохраняется на этом устройстве и появится здесь после перезагрузки.
          </p>
          {!tarotCard && (
            <button
              className="secondary-button entertainment-button"
              type="button"
              aria-describedby="tarot-rule"
              onClick={onDrawTarot}
            >
              <Sparkles aria-hidden="true" size={16} />
              Открыть карту дня
            </button>
          )}
        </article>

        <article className="entertainment-action">
          <div className="action-heading">
            <Dices aria-hidden="true" size={20} strokeWidth={1.6} />
            <div>
              <span className="entertainment-label">Игра · развлекательный контент</span>
              <h3>Кубик настроения</h3>
            </div>
          </div>

          <div className="dice-layout">
            <div className={diceRoll ? 'dice-result is-visible' : 'dice-result'} aria-hidden="true">
              <Dices size={25} strokeWidth={1.4} />
              <strong>{diceRoll?.value ?? '?'}</strong>
            </div>
            <div className="dice-copy" role="status" aria-live="polite" aria-atomic="true">
              {diceRoll ? (
                <>
                  <strong>Бросок №{diceRoll.sequence}: выпало {diceRoll.value}</strong>
                  <p>Можно бросить ещё раз. Совпадение чисел тоже считается новым броском.</p>
                </>
              ) : (
                <>
                  <strong>Результата пока нет</strong>
                  <p>Число от 1 до 6 появится только после нажатия кнопки.</p>
                </>
              )}
            </div>
          </div>

          <p className="entertainment-rule" id="dice-rule">
            Повторные броски разрешены. При смене дня результат скрывается, а после перезагрузки не восстанавливается.
          </p>
          <button
            className="secondary-button entertainment-button"
            type="button"
            aria-describedby="dice-rule"
            onClick={handleDiceRoll}
          >
            <Dices aria-hidden="true" size={16} />
            {diceRoll ? 'Бросить ещё раз' : 'Бросить кубик'}
          </button>
        </article>
      </div>
    </section>
  )
}
