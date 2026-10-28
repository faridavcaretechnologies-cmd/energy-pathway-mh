import { formatNumber, percentChange } from "../../utils/format";
const ChangeText = ({ value, base, lowerIsBetter = true, isSame, suffix = "vs BAU in 2050" }) => {
  if (isSame) return <span>Same as BAU</span>;
  const change = percentChange(value, base);
  if (Math.abs(change) < 0.5) return <span>Same as BAU</span>;
  const good = (change < 0) === lowerIsBetter;
  return (
    <span>
      <span className={good ? "text_good" : "text_bad"}>{change > 0 ? "▲" : "▼"} {formatNumber(Math.abs(change))}%</span> {suffix}
    </span>
  );
};
export default ChangeText;
