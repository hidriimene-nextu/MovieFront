// page stats
import StatsPageView from "./components/StatsPageView";
import { useStatsPage } from "./hooks/useStatsPage";

export default function StatsPage() {
  const { period, setPeriod, data, loading, error } = useStatsPage();

  return (
    <StatsPageView
      loading={loading}
      error={error}
      data={data}
      period={period}
      onPeriodChange={setPeriod}
    />
  );
}
