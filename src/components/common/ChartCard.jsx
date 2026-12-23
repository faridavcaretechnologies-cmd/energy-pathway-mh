import ChartInfo from "./ChartInfo";

const ChartCard = ({ title, subtitle, unit, info, wide = false, source, action, children }) => (
  <section className={`card ${wide ? "card_wide" : ""}`}>
    <div className="card_header">
      <div className="min-w-0">
        <h2 className="card_title">{title}<ChartInfo title={title} subtitle={subtitle} unit={unit} text={info} /></h2>
        {subtitle && <p className="card_subtitle">{subtitle}</p>}
      </div>
      {unit && <span className="card_unit">{unit}</span>}
    </div>
    {action}
    <div className="card_body">{children}</div>
    {source && <p className="card_source">Source: MPSEC Excel, sheet {source}</p>}
  </section>
);
export default ChartCard;
