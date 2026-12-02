export interface OnboardingItem {
  target: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
}
export interface OnboardingScenario {
  id: string;
  title: string;
  instruction: string;
  note?: string;
  closeLabel?: string;
  items: [OnboardingItem] | [OnboardingItem, OnboardingItem];
}
export interface OnboardingClose {id: string; reason: 'acknowledged' | 'escape'}
export interface OnboardingController {destroy(): void; layout(): void}
export function showOnboarding(host: HTMLElement, scenario: OnboardingScenario, options?: {
  onClose?: (event: OnboardingClose) => void;
}): OnboardingController;
