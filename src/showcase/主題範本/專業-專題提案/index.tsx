import { SlideTemplate } from '../../../template';
import { slideTheme, slideTitle, slideSubtitle, steps } from './slides';

export function ProStarterSlide() {
  return (
    <SlideTemplate
      title={slideTitle}
      subtitle={slideSubtitle}
      steps={steps}
      theme={slideTheme}
    />
  );
}
