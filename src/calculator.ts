interface CalculatorConfig {
	initialValue?: number
}

interface CalculatorState {
	battles: number
	configuration: 'standard' | 'elite' | 'premium'
}

export function createCalculator(config: CalculatorConfig = {}) {
	const initialState: CalculatorState = {
		battles: config.initialValue || 100,
		configuration: 'elite',
	}

	const calculator = document.createElement('div')
	calculator.className = 'calculator'

	const configSection = document.createElement('div')
	configSection.className = 'config-section'

	const configTitle = document.createElement('h3')
	configTitle.className = 'section-title'
	configTitle.textContent = 'Комплектация'
	configSection.appendChild(configTitle)

	// Создаем контейнер для радио группы
	const radioGroup = document.createElement('div')
	radioGroup.className = 'radio-group'

	const configOptions = [
		{ value: 'standard', label: 'Стандартная' },
		{ value: 'elite', label: 'Элитная' },
		{ value: 'premium', label: 'Премиум' },
	]

	configOptions.forEach(option => {
		const label = document.createElement('label')
		label.className = 'radio-label'

		const radio = document.createElement('input')
		radio.type = 'radio'
		radio.name = 'configuration'
		radio.value = option.value
		radio.checked = option.value === initialState.configuration
		radio.className = 'radio-input'

		const span = document.createElement('span')
		span.className = 'radio-text'
		span.textContent = option.label

		label.appendChild(radio)
		label.appendChild(span)
		radioGroup.appendChild(label)
	})

	configSection.appendChild(radioGroup)

	// Секция опыта танка
	const experienceSection = document.createElement('div')
	experienceSection.className = 'experience-section'

	const experienceTitle = document.createElement('h3')
	experienceTitle.className = 'section-title'
	experienceTitle.textContent = 'Опыт танка'

	const experienceDisplay = document.createElement('div')
	experienceDisplay.className = 'experience-display'

	const starIcon = document.createElement('img')
	starIcon.className = 'star-icon'
	starIcon.src = 'public/star.svg'
	starIcon.alt = 'Star'

	const experienceValue = document.createElement('div')
	experienceValue.className = 'experience-value'
	experienceValue.textContent = '330'

	experienceDisplay.appendChild(starIcon)
	experienceDisplay.appendChild(experienceValue)

	experienceSection.appendChild(experienceTitle)
	experienceSection.appendChild(experienceDisplay)

	// Секция количества боев
	const battlesSection = document.createElement('div')
	battlesSection.className = 'battles-section'

	const battlesTitle = document.createElement('h3')
	battlesTitle.className = 'section-title'
	battlesTitle.textContent = 'Количество боёв'

	// Слайдер
	const sliderContainer = document.createElement('div')
	sliderContainer.className = 'slider-container'

	const sliderTrack = document.createElement('div')
	sliderTrack.className = 'slider-track'
	sliderContainer.appendChild(sliderTrack)

	const progressBar = document.createElement('div')
	progressBar.className = 'progress-bar'

	const slider = document.createElement('input')
	slider.type = 'range'
	slider.min = '0'
	slider.max = '300'
	slider.value = initialState.battles.toString()
	slider.className = 'battles-slider'

	sliderContainer.appendChild(progressBar)
	sliderContainer.appendChild(slider)

	// Инпут
	const inputContainer = document.createElement('div')
	inputContainer.className = 'input-container'

	const battlesInput = document.createElement('input')
	battlesInput.type = 'number'
	battlesInput.min = '0'
	battlesInput.max = '300'
	battlesInput.value = initialState.battles.toString()
	battlesInput.className = 'battles-input'

	const hatch = document.createElement('div')
	hatch.className = 'hatch'

	inputContainer.appendChild(battlesInput)
	inputContainer.appendChild(hatch)

	// Контейнер для всех элементов боев (для десктопа)
	const battlesControls = document.createElement('div')
	battlesControls.className = 'battles-controls'
	battlesControls.appendChild(sliderContainer)
	battlesControls.appendChild(inputContainer)

	battlesSection.appendChild(battlesTitle)
	battlesSection.appendChild(battlesControls)

	const topContainer = document.createElement('div')
	topContainer.className = 'top-container'

	const bottomContainer = document.createElement('div')
	bottomContainer.className = 'bottom-container'

	// Для десктопа: комплектация + опыт танка сверху, бои снизу
	topContainer.appendChild(configSection)
	topContainer.appendChild(experienceSection)
	bottomContainer.appendChild(battlesSection)

	calculator.appendChild(topContainer)
	calculator.appendChild(bottomContainer)

	// Для мобильных устройств изменяем порядок элементов
	if (window.innerWidth <= 600) {
		// Очищаем контейнеры
		topContainer.innerHTML = ''
		bottomContainer.innerHTML = ''

		// Новый порядок для мобильных: комплектация, заголовок боев, слайдер, инпут, опыт танка
		topContainer.appendChild(configSection)
		topContainer.appendChild(battlesTitle)

		// Добавляем элементы боев по отдельности
		bottomContainer.appendChild(sliderContainer)
		bottomContainer.appendChild(inputContainer)
		bottomContainer.appendChild(experienceSection)
	}

	function calculateExperience(battles: number, configuration: string): number {
		const baseExperience = battles * 3

		let bonusMultiplier = 1
		switch (configuration) {
			case 'standard':
				bonusMultiplier = 1 // без бонуса
				break
			case 'elite':
				bonusMultiplier = 1.1 // +10%
				break
			case 'premium':
				bonusMultiplier = 1.2 // +20%
				break
		}

		return Math.round(baseExperience * bonusMultiplier)
	}

	function animateExperienceChange(newValue: number) {
		const currentValue = parseInt(experienceValue.textContent || '0')
		const difference = newValue - currentValue

		experienceValue.classList.add('animating')

		setTimeout(() => {
			experienceValue.classList.remove('animating')
		}, 300)

		if (Math.abs(difference) <= 10) {
			experienceValue.textContent = newValue.toString()
			return
		}

		const steps = Math.min(Math.abs(difference), 20)
		const stepValue = difference / steps

		let currentStep = 0
		const interval = setInterval(() => {
			if (currentStep >= steps) {
				experienceValue.textContent = newValue.toString()
				clearInterval(interval)
				return
			}

			const animatedValue = Math.round(currentValue + stepValue * currentStep)
			experienceValue.textContent = animatedValue.toString()
			currentStep++
		}, 15)
	}

	function updateExperience() {
		const battles = parseInt(battlesInput.value) || 0
		const selectedConfig = document.querySelector(
			'input[name="configuration"]:checked'
		) as HTMLInputElement
		const configuration = selectedConfig?.value || 'elite'

		const newExperience = calculateExperience(battles, configuration)
		animateExperienceChange(newExperience)
	}

	function updateProgress() {
		const value = parseInt(slider.value)
		const max = parseInt(slider.max)
		const percentage = (value / max) * 100

		const sliderWidth = sliderContainer.offsetWidth - 44
		const progressWidth = (sliderWidth * percentage) / 110
		progressBar.style.width = `${progressWidth}px`
	}

	slider.addEventListener('input', () => {
		battlesInput.value = slider.value
		updateProgress()
		updateExperience()
	})

	battlesInput.addEventListener('input', () => {
		const value = Math.min(parseInt(battlesInput.value) || 0, 300)
		battlesInput.value = value.toString()
		slider.value = value.toString()
		updateProgress()
		updateExperience()
	})

	configSection.addEventListener('change', e => {
		if ((e.target as HTMLInputElement).type === 'radio') {
			updateExperience()
		}
	})

	setTimeout(() => {
		updateProgress()
	}, 0)
	updateExperience()

	return calculator
}
