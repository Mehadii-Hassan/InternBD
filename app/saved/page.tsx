export const dynamic = 'force-dynamic';

import { SavedInternshipsClient } from "@/components/SavedInternshipsClient";
import { getSavedIds } from "@/lib/storage";
import { getInternshipById } from "@/lib/actions/internships";

export default async function SavedPage() {
  const savedIds = await getSavedIds();
  const internshipsData = await Promise.all(
    savedIds.map((id) => getInternshipById(id))
  );
  const internships = internshipsData.filter((i) => i !== null);

  return (
    <SavedInternshipsClient
      initialInternships={internships}
      initialLoading={false}
    />
  );
}