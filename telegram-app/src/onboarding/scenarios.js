const helmetImage = new URL('./art/helmet-hit-v2.webp', import.meta.url).href;
const jumpImage = new URL('./art/jump-over-enemy-v1.webp', import.meta.url).href;
// Add future scenarios here. No need to duplicate spotlight.js or CSS.
export const onboardingScenarios = Object.freeze({
  abilities: {
    id: 'abilities-v1',
    title: 'Играйте с усилениями',
    instruction: 'Включите их кнопками\nслева и справа от таймера.',
    note: 'Усиления добавляют расход энергии.',
    closeLabel: 'Понятно, спасибо',
    items: [
      {target: '[data-onb-helmet]', title: 'Шлем', caption: 'Спасает от удара', image: helmetImage, alt: 'Хитрый враг наталкивается на шлем, герой остаётся цел'},
      {target: '[data-onb-jump]', title: 'Прыжок', caption: 'Перепрыгните врага', image: jumpImage, alt: 'Мятный герой перепрыгивает красного врага'}
    ]
  }
});

// Same art and target selectors, localized content for the game adapter.
export function abilitiesOnboarding(locale = 'ru') {
  const source = onboardingScenarios.abilities;
  if (locale !== 'en') return {...source, items: source.items.map(item => ({...item}))};
  return {...source, title: 'Play with abilities',
    instruction: 'Enable them with the buttons\non either side of the timer.',
    note: 'Abilities add to the energy cost.', closeLabel: 'Got it, thanks',
    items: source.items.map((item, index) => ({...item,
      title: index === 0 ? 'Helmet' : 'Jump',
      caption: index === 0 ? 'Absorbs a hit' : 'Jump over an enemy',
      alt: index === 0 ? 'A helmet protects the hero from a sly enemy' : 'The hero jumps over a red enemy'
    }))
  };
}
