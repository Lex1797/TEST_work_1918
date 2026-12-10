import { useState } from 'react'
import { Check, CircleUserRound, Save } from 'lucide-react'
import { PanelHeader } from '../../components/PanelHeader'
import { formatFullDate } from '../../lib/dates'
import { calculateFullYears, formatAge, getZodiacSign, validateBirthDate } from '../../lib/profile'
import type { Profile } from '../../types/models'

const INTEREST_OPTIONS = [
  'Технологии',
  'Наука',
  'Культура',
  'Спорт',
  'Путешествия',
  'Книги',
  'Музыка',
  'Кино',
]

interface ProfileCardProps {
  profile: Profile | null
  todayKey: string
  onSave: (profile: Profile) => void
}

export function ProfileCard({ profile, todayKey, onSave }: ProfileCardProps) {
  const [birthDate, setBirthDate] = useState(profile?.birthDate ?? '')
  const [interests, setInterests] = useState<string[]>(profile?.interests ?? [])
  const [error, setError] = useState<string | null>(null)
  const [savedMessage, setSavedMessage] = useState('')

  const age = profile ? calculateFullYears(profile.birthDate, todayKey) : null
  const zodiacSign = profile ? getZodiacSign(profile.birthDate) : null

  function toggleInterest(interest: string) {
    setSavedMessage('')
    setInterests((current) => current.includes(interest)
      ? current.filter((item) => item !== interest)
      : [...current, interest])
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSavedMessage('')

    const birthDateError = validateBirthDate(birthDate, todayKey)
    if (birthDateError) {
      setError(birthDateError)
      return
    }
    if (interests.length === 0) {
      setError('Выберите хотя бы один интерес.')
      return
    }

    setError(null)
    onSave({ birthDate, interests })
    setSavedMessage('Профиль сохранён')
  }

  return (
    <section className="panel profile-panel" aria-labelledby="profile-title">
      <PanelHeader
        titleId="profile-title"
        eyebrow="Профиль"
        title="Настройки дня"
        description="Дата рождения и интересы помогают персонализировать кабинет."
        icon={CircleUserRound}
      />

      {profile && age !== null && zodiacSign && (
        <div className="profile-summary" aria-label="Рассчитанные данные профиля">
          <div className="profile-metric">
            <span className="metric-label">Полных лет</span>
            <strong>{formatAge(age)}</strong>
          </div>
          <div className="profile-metric">
            <span className="metric-label">Знак зодиака</span>
            <strong>{zodiacSign}</strong>
          </div>
          <p>{formatFullDate(profile.birthDate)}</p>
        </div>
      )}

      <form className="profile-form" onSubmit={handleSubmit} noValidate>
        <label className="field-label" htmlFor="birth-date">Дата рождения</label>
        <input
          id="birth-date"
          className="text-input"
          type="date"
          value={birthDate}
          max={todayKey}
          onChange={(event) => {
            setBirthDate(event.target.value)
            setError(null)
            setSavedMessage('')
          }}
          aria-describedby={error ? 'profile-error' : undefined}
        />

        <fieldset className="interests-fieldset">
          <legend className="field-label">Интересы</legend>
          <p className="field-hint">Можно выбрать несколько.</p>
          <div className="interest-list">
            {INTEREST_OPTIONS.map((interest) => {
              const selected = interests.includes(interest)
              return (
                <button
                  key={interest}
                  className={`interest-chip${selected ? ' is-selected' : ''}`}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleInterest(interest)}
                >
                  {selected && <Check aria-hidden="true" size={14} />}
                  {interest}
                </button>
              )
            })}
          </div>
        </fieldset>

        {error && <p id="profile-error" className="form-message is-error" role="alert">{error}</p>}
        {savedMessage && <p className="form-message is-success" role="status">{savedMessage}</p>}

        <button className="primary-button" type="submit">
          <Save aria-hidden="true" size={17} />
          {profile ? 'Сохранить изменения' : 'Создать профиль'}
        </button>
      </form>
    </section>
  )
}
