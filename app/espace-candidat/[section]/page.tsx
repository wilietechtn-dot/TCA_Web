import { notFound } from "next/navigation";
import CandidatePortal from "../CandidatePortal";

export default async function CandidateSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;

  switch (section) {
    case "profil":
    case "documents":
    case "coaching":
    case "notes":
    case "mot-de-passe":
      return <CandidatePortal section={section} />;
    default:
      notFound();
  }
}
