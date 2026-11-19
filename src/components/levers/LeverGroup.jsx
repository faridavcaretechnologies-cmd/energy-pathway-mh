import { useState } from "react";
import LeverItem from "./LeverItem";
import { ChevronIcon } from "../common/Icons";
const LeverGroup = ({ group, levels, gdpCase, isOpen, onToggle, onChange }) => {
  const visibleLevers = group.levers.filter((lever) => !lever.hidden);
  const [openLever, setOpenLever] = useState(visibleLevers[0]?.id ?? group.levers[0]?.id);
  return (
    <div className="lever_group">
      <button type="button" className="lever_group_header" onClick={onToggle} aria-expanded={isOpen}>
        <span className="h-[8px] w-[8px] shrink-0 rounded-full" style={{ background: group.color }} />
        <span className="flex-1 text-[13px] font-semibold text-[#0F1B24] lg:text-[14px]">{group.group}</span>
        <span className="text-[#5F6F7A]"><ChevronIcon open={isOpen} /></span>
      </button>
      {isOpen && (
        <div className="pb-[8px]">
          {visibleLevers.map((lever) => (
            <LeverItem key={lever.id} lever={lever} level={levels[lever.id]} gdpCase={gdpCase} color={group.color} isOpen={openLever === lever.id} onToggle={() => setOpenLever(openLever === lever.id ? null : lever.id)} onChange={onChange} />
          ))}
        </div>
      )}
    </div>
  );
};
export default LeverGroup;