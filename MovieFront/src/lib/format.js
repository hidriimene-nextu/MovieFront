// petits format dates / initiales pour l'ui
export function formatReviewDate(iso) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function formatMemberSince(dateStr) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(dateStr));
}

export function formatLongDateFr(dateStr) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function personAgeYears(birthday, deathday) {
  const end = deathday ? new Date(deathday) : new Date();
  const birth = new Date(birthday);
  let a = end.getFullYear() - birth.getFullYear();
  const m = end.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && end.getDate() < birth.getDate())) a--;
  return a;
}

export function initialsFromName(name = "") {
  return name.slice(0, 2).toUpperCase();
}
