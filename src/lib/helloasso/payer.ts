/** Découpe un nom affiché en prénom / nom pour le pré-remplissage HelloAsso. */
export function splitDonorName(full: string): { firstName: string; lastName: string } {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  const firstName = parts[0] ?? "Donateur";
  let lastName = parts.slice(1).join(" ");
  if (!lastName || lastName.toLowerCase() === firstName.toLowerCase()) {
    lastName = "BZ Family";
  }
  return { firstName, lastName };
}