import { useState } from "react";
import LeverGroup from "../levers/LeverGroup";
import { leverGroups } from "../../data/levers";
import { SCENARIOS } from "../../data/baseData";
const Sidebar = ({ isOpen, levels, gdpCase, scenarioKey, changedCount, onLeverChange, onGdpChange, onScenarioChange, onClose }) => {
  const [openGroup, setOpenGroup] = useState(leverGroups[0].group);
  return (
    <>
      {isOpen && <div className="overlay" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="sidebar_section">
          <p className="sidebar_title">GDP</p>
          <div className="sidebar_panel">
            <p className="mb-[8px] text-[11px] font-semibold text-[#5F6F7A]">Growth of economy</p>
            <div className="segment_group grid-cols-4">
              {[1, 2, 3, 4].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => onGdpChange(level)}
                  className={`segment_button ${Number(gdpCase) === level ? "segment_button_active" : ""}`}
                >
                  {level}
                </button>
              ))}
            </div>
            <p className="mt-[8px] text-[12px] text-[#5F6F7A]">
              {{
                1: "Level 1: 10% GDP growth path",
                2: "Level 2: 8% GDP growth path",
                3: "Level 3: 6% GDP growth path",
                4: "Level 4: 4% GDP growth path"
              }[gdpCase] || `Level ${gdpCase}: GDP growth path`}
            </p>
          </div>
        </div>
        <div className="sidebar_section">
          <p className="sidebar_title">Scenario</p>
          <div className="segment_group grid-cols-4">
            {Object.entries(SCENARIOS).map(([key, scenario]) => (
              <button key={key} type="button" onClick={() => onScenarioChange(key)} className={`segment_button ${scenarioKey === key ? "segment_button_active" : ""}`}>
                <span className="block">{scenario.name}</span>
                <span className="block text-[10px] font-normal text-[#8C99A3]">Level {scenario.lvl}</span>
              </button>
            ))}
          </div>
          <p className="mt-[8px] text-[12px] leading-[1.45] text-[#5F6F7A]">{scenarioKey ? SCENARIOS[scenarioKey].desc : "Custom pathway: a mix of lever levels you set."}</p>
        </div>
        {leverGroups.map((group) => (
          <LeverGroup key={group.group} group={group} levels={levels} isOpen={openGroup === group.group} onToggle={() => setOpenGroup(openGroup === group.group ? null : group.group)} onChange={onLeverChange} />
        ))}
      </aside>
    </>
  );
};
export default Sidebar;