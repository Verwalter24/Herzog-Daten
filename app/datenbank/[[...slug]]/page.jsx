import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";
import { getName } from "@/lib/brand";
import Shell from "../Shell";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return { title: "Datenbank · " + (await getName()) };
}

/** Eigene Seite /datenbank[/<unterprojekt>[/<id>]] – gleiche Anmeldung und Datenbank wie der Rest der App. */
export default async function Page({ params }) {
  if (!(await getUser())) redirect("/");
  const { slug = [] } = await params;
  return <Shell sub={slug[0] || ""} id={slug[1] ? decodeURIComponent(slug[1]) : ""} appName={await getName()} homeUrl={process.env.KANZLEI_URL || ""} />;
}
