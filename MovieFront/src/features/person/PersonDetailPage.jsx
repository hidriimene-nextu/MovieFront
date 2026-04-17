// page acteur
import { useTranslation } from "react-i18next";
import PersonDetailView from "./components/PersonDetailView";
import { usePersonDetail } from "./hooks/usePersonDetail";
import { formatLongDateFr, personAgeYears } from "../../lib/format";

export default function PersonDetailPage() {
  const { t } = useTranslation("common");
  const d = usePersonDetail();

  if (d.loading) return <div className="loading">{t("person.loading")}</div>;
  if (d.error) return <div className="loading">{d.error}</div>;
  if (!d.person) return null;

  const birthDate = formatLongDateFr(d.person.birthday);
  const deathDate = formatLongDateFr(d.person.deathday);
  const personAge = d.person.birthday ? personAgeYears(d.person.birthday, d.person.deathday) : null;

  return (
    <PersonDetailView
      onBack={() => d.navigate(-1)}
      person={d.person}
      movies={d.movies}
      bio={d.bio}
      bioTrimmed={d.bioTrimmed}
      bioExpanded={d.bioExpanded}
      onToggleBio={() => d.setBioExpanded((v) => !v)}
      bioLimit={d.bioLimit}
      birthDate={birthDate}
      deathDate={deathDate}
      personAge={personAge}
    />
  );
}
