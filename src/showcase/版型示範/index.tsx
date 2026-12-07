import { SlideTemplate } from '../../template';
import { slideTheme, slideTitle, slideSubtitle, steps } from './slides';

export function LayoutShowcaseSlide() {
  return (
    <SlideTemplate
      title={slideTitle}
      subtitle={slideSubtitle}
      steps={steps}
      theme={slideTheme}
    />
  );
}
