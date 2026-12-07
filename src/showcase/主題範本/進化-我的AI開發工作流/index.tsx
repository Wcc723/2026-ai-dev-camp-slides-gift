import { SlideTemplate } from '../../../template';
import { slideTheme, slideTitle, slideSubtitle, steps } from './slides';

export function EvolveStarterSlide() {
  return (
    <SlideTemplate
      title={slideTitle}
      subtitle={slideSubtitle}
      steps={steps}
      theme={slideTheme}
    />
  );
}
