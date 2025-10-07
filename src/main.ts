import { createCalculator } from './calculator'
import { tanks } from './consts/tanks'
import type { TankData } from './types/tank'

const grid = document.getElementById('tanksGrid')
if (!grid) throw new Error('No #tanksGrid found')

const tooltip = document.createElement('div')
tooltip.className = 'tooltip'
tooltip.style.position = 'absolute'
tooltip.style.top = '0'
tooltip.style.left = '0'
tooltip.style.opacity = '0'
tooltip.style.visibility = 'hidden'
tooltip.style.pointerEvents = 'auto'
tooltip.style.transition = 'opacity 0.2s ease, transform 0.2s ease'
document.body.appendChild(tooltip)

// Создаем backdrop для мобильных экранов
const backdrop = document.createElement('div')
backdrop.className = 'tooltip-backdrop'
document.body.appendChild(backdrop)

let hoverTimeout: number | null = null
let activeTank: HTMLElement | null = null

function showTooltip(target: HTMLElement, content: HTMLElement | string) {
	if (hoverTimeout) clearTimeout(hoverTimeout)

	tooltip.innerHTML = ''
	if (typeof content === 'string') {
		tooltip.textContent = content
	} else {
		tooltip.appendChild(content)
	}

	const isMobile = window.innerWidth <= 600

	if (isMobile) {
		// Для мобильных экранов - модальное окно

		// Получаем название танка из target элемента
		const tankName = target.querySelector('.tank-name')?.textContent || 'Танк'

		// Добавляем заголовок танка
		const tankTitle = document.createElement('h2')
		tankTitle.className = 'tank-modal-title'
		tankTitle.textContent = tankName
		tooltip.appendChild(tankTitle)

		// Добавляем кнопку закрытия
		const closeButton = document.createElement('button')
		closeButton.className = 'close-button'
		closeButton.setAttribute('aria-label', 'Закрыть')
		closeButton.addEventListener('click', () => hideTooltip(0))
		tooltip.appendChild(closeButton)

		// Оборачиваем содержимое в контейнер для колоночной верстки
		const modalContent = document.createElement('div')
		modalContent.className = 'modal-content'

		if (typeof content === 'string') {
			modalContent.textContent = content
		} else {
			modalContent.appendChild(content)
		}

		tooltip.appendChild(modalContent)

		// Показываем backdrop
		backdrop.classList.add('visible')

		// Позиционируем модальное окно на весь экран (стили CSS уже настроены)
		tooltip.style.position = 'fixed'
		tooltip.style.top = '0'
		tooltip.style.left = '0'
		tooltip.style.transform = 'none'
	} else {
		// Для десктопа - обычный тултип
		const rect = target.getBoundingClientRect()
		const tooltipRect = tooltip.getBoundingClientRect()
		const bodyPadding = 40
		const arrowHeight = 44

		let top: number
		if (
			rect.bottom + tooltipRect.height + arrowHeight + 8 >
			window.innerHeight - bodyPadding
		) {
			top = rect.top - tooltipRect.height - arrowHeight - 8
			tooltip.classList.add('tooltip-top')
			tooltip.classList.remove('tooltip-bottom')
		} else {
			top = rect.bottom + arrowHeight + 8
			tooltip.classList.add('tooltip-bottom')
			tooltip.classList.remove('tooltip-top')
		}
		tooltip.style.top = `${top}px`

		let left = rect.left + rect.width / 2 - tooltipRect.width / 2
		const maxLeft = window.innerWidth - tooltipRect.width - bodyPadding
		const minLeft = bodyPadding
		if (left < minLeft) left = minLeft
		if (left > maxLeft) left = maxLeft
		tooltip.style.left = `${left}px`

		const arrowLeft = rect.left + rect.width / 2 - left
		tooltip.style.setProperty('--arrow-left', `${arrowLeft}px`)
	}

	tooltip.style.opacity = '1'
	tooltip.style.visibility = 'visible'
}

function hideTooltip(delay = 200) {
	hoverTimeout = window.setTimeout(() => {
		tooltip.style.opacity = '0'
		tooltip.style.visibility = 'hidden'
		backdrop.classList.remove('visible')
		activeTank = null
	}, delay)
}

// Создаём карточки танков
tanks.forEach((tank: TankData) => {
	const tankItem = document.createElement('div')
	tankItem.className = 'tank-item'
	tankItem.dataset.tank = tank.name.toLowerCase()

	const tankImage = document.createElement('div')
	tankImage.className = 'tank-image'

	const img = document.createElement('img')
	img.src = tank.image
	img.alt = tank.name
	img.className = 'tank-img'

	const nameDiv = document.createElement('div')
	nameDiv.className = 'tank-name'
	nameDiv.textContent = tank.name

	tankImage.appendChild(img)
	tankItem.appendChild(tankImage)
	tankItem.appendChild(nameDiv)
	grid.appendChild(tankItem)

	// События для тултипа
	// Для мобильных экранов - клик для открытия модального окна
	tankItem.addEventListener('click', e => {
		if (window.innerWidth <= 600) {
			e.stopPropagation()
			const calculator = createCalculator({ initialValue: 100 })
			showTooltip(tankItem, calculator)
		}
	})

	// Для десктопа - hover
	tankItem.addEventListener('mouseenter', () => {
		if (window.innerWidth > 600) {
			// Отменяем таймер скрытия
			if (hoverTimeout) clearTimeout(hoverTimeout)

			// Если это тот же танк, не пересоздаем тултип
			if (activeTank === tankItem) {
				return
			}

			activeTank = tankItem
			const calculator = createCalculator({ initialValue: 100 })
			showTooltip(tankItem, calculator)
		}
	})
	tankItem.addEventListener('mouseleave', () => {
		if (window.innerWidth > 600) {
			hideTooltip(50)
		}
	})
})

// Обработчики для тултипа
tooltip.addEventListener('mouseenter', () => {
	if (window.innerWidth > 600 && hoverTimeout) clearTimeout(hoverTimeout)
})

tooltip.addEventListener('mouseleave', () => {
	if (window.innerWidth > 600) hideTooltip(50)
})

// Закрытие модального окна при клике на backdrop
backdrop.addEventListener('click', () => {
	if (window.innerWidth <= 600) {
		hideTooltip(0)
	}
})

// Закрытие модального окна при нажатии Escape
document.addEventListener('keydown', e => {
	if (
		e.key === 'Escape' &&
		window.innerWidth <= 600 &&
		tooltip.style.visibility === 'visible'
	) {
		hideTooltip(0)
	}
})

// Обработчик изменения размера окна
window.addEventListener('resize', () => {
	// Если тултип открыт и изменился режим (мобильный/десктоп), закрываем его
	if (tooltip.style.visibility === 'visible') {
		hideTooltip(0)
	}
})

// Кнопка скролла вверх
const scrollToTopButton = document.getElementById('scrollToTop')
if (!scrollToTopButton) throw new Error('No #scrollToTop found')

scrollToTopButton.classList.add('visible')

scrollToTopButton.addEventListener('click', () => {
	window.scrollTo({
		top: 0,
		behavior: 'smooth',
	})
})
