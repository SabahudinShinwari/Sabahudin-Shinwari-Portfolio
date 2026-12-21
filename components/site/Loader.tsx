/**
 * The short loading screen on the home page: four dots in the skill colours turn and stretch into bars,
 * then the screen fades away. It works with CSS only, so the page still opens if JavaScript fails,
 * and it is skipped for visitors who ask their device for less motion.
 */
export function Loader() {
  return (
    <div className="loader" aria-hidden>
      <div className="loader-shapes">
        <i /><i /><i /><i />
      </div>
    </div>
  );
}
