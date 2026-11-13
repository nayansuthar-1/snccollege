import Container from '@/components/ui/Container';
import DesktopNav from './DesktopNav';

/**
 * Full-width navigation band below the brand row (restructures design system §5.5, which placed
 * the nav inline with the brand). It is the sticky element from `xl` up; below `xl` it is hidden
 * and the brand row sticks instead, carrying the menu button.
 *
 * Mega-menu panels drop out of this band, so it must never clip its overflow.
 */
export default function MainNavBar() {
  return (
    <div className="sticky top-0 z-40 hidden border-b border-primary-800 bg-primary-950 xl:block">
      <Container className="flex h-12 items-stretch justify-center">
        <DesktopNav />
      </Container>
    </div>
  );
}
