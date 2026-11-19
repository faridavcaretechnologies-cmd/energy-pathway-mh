import { ChevronIcon } from "../common/Icons";
const LeverItem = ({ lever, level, gdpCase, color, isOpen, onToggle, onChange }) => {
  const isDisabled = lever.disabled || lever.id === 44 || lever.id === 45;
  const currentLevel = Number(level ?? lever.levels?.bau ?? 1);
  const changed = !isDisabled && currentLevel !== lever.levels.bau;
  const descriptions = (lever.scenarioDesc && lever.scenarioDesc[Number(gdpCase)]) || lever.desc || [];
  return (
    <div className={`lever_item ${changed ? "lever_item_changed" : ""}`} style={{ borderLeftColor: color }}>
      <button type="button" className="lever_item_header" onClick={onToggle} aria-expanded={isOpen}>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-medium leading-[1.3] text-[#0F1B24]">{lever.name}</span>
          {lever.note && <span className="block text-[11px] text-[#9A5B00]">{lever.note}</span>}
        </span>
        {!isDisabled && <span className={`level_badge ${changed ? "level_badge_changed" : ""}`}>{currentLevel}</span>}
        <span className="text-[#5F6F7A]"><ChevronIcon open={isOpen} /></span>
      </button>
      {isOpen && (
        <div className="px-[10px] pb-[10px]">
          <div className="flex gap-[4px]">
            {descriptions.map((_, index) => (
              <button
                key={index}
                type="button"
                disabled={isDisabled}
                onClick={() => !isDisabled && onChange(lever.id, index + 1)}
                className={`level_button ${!isDisabled && currentLevel === index + 1 ? "level_button_active" : ""} ${isDisabled ? "opacity-40 cursor-not-allowed pointer-events-none" : ""}`}
                aria-label={`${lever.name}, level ${index + 1}`}
              >
                {index + 1}
                {!isDisabled && lever.levels.bau === index + 1 && <span className="level_base_dot" title="BAU level" />}
              </button>
            ))}
          </div>
          <ul className="mt-[8px] space-y-[6px]">
            {descriptions.map((text, index) => (
              <li key={index} className={`level_description ${!isDisabled && currentLevel === index + 1 ? "level_description_active" : ""}`}>
                <span className="level_number">{index + 1}</span>
                <span className={text ? "" : "italic text-[#8C99A3]"}>{text || "No description in the model"}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
export default LeverItem;