import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

type LocaleIndexProps = {
  params: { locale: string };
};

export default async function LocaleIndex({ params }: LocaleIndexProps) {
  const session = await getSession();
  const locale = params.locale ?? "en";

  if (!session?.user) {
    redirect(`/${locale}/login`);
  }

  redirect(`/${locale}/dashboard`);
}
