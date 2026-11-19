import { useState } from "react";
import LeverGroup from "../levers/LeverGroup";
import { demandGroups, supplyGroups } from "../../data/levers";
import { SCENARIOS } from "../../data/baseData";

const GDP_SCENARIOS = {
  1: "Scenario 1: GDP growth 10%",
  2: "Scenario 2: GDP growth 8%",
  3: "Scenario 3: GDP growth 6%",
  4: "Scenario 4: GDP growth 4%"
};

const Sidebar = ({ isOpen, levels, gdpCase, scenarioKey, changedCount, onLeverChange, onGdpChange, onScenarioChange, onClose }) => {
  const [openGroup, setOpenGroup] = useState(demandGroups[0].group);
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
            <p className="mt-[8px] text-[12px] leading-[1.45] text-[#5F6F7A]">
              {GDP_SCENARIOS[Number(gdpCase)] || `Scenario ${gdpCase}`}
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

        <div
          className="sidebar_category_header"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 16px 8px 16px",
            marginTop: "12px",
            borderTop: "1px solid #E2E8F0"
          }}
        >
          <span
            className="sidebar_category_title"
            style={{
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "#475569",
              margin: 0
            }}
          >
            Demand
          </span>
          <span
            className="sidebar_category_badge"
            style={{
              fontSize: "11px",
              fontWeight: 600,
              color: "#64748B",
              backgroundColor: "#F1F5F9",
              padding: "2px 8px",
              borderRadius: "10px"
            }}
          >
            {demandGroups.length} sectors
          </span>
        </div>
        {demandGroups.map((group) => (
          <LeverGroup key={group.group} group={group} levels={levels} gdpCase={gdpCase} isOpen={openGroup === group.group} onToggle={() => setOpenGroup(openGroup === group.group ? null : group.group)} onChange={onLeverChange} />
        ))}

        <div
          className="sidebar_category_header"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 16px 8px 16px",
            marginTop: "12px",
            borderTop: "1px solid #E2E8F0"
          }}
        >
          <span
            className="sidebar_category_title"
            style={{
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "#475569",
              margin: 0
            }}
          >
            Supply
          </span>
          <span
            className="sidebar_category_badge"
            style={{
              fontSize: "11px",
              fontWeight: 600,
              color: "#64748B",
              backgroundColor: "#F1F5F9",
              padding: "2px 8px",
              borderRadius: "10px"
            }}
          >
            {supplyGroups.length} sectors
          </span>
        </div>
        {supplyGroups.map((group) => (
          <LeverGroup key={group.group} group={group} levels={levels} gdpCase={gdpCase} isOpen={openGroup === group.group} onToggle={() => setOpenGroup(openGroup === group.group ? null : group.group)} onChange={onLeverChange} />
        ))}
      </aside>
    </>
  );
};
export default Sidebar;
