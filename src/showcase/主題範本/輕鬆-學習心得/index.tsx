import { SlideTemplate } from '../../../template';
import { slideTheme, slideTitle, slideSubtitle, steps } from './slides';

export function CasualStarterSlide() {
  return (
    <SlideTemplate
      title={slideTitle}
      subtitle={slideSubtitle}
      steps={steps}
      theme={slideTheme}
    />
  );
}
