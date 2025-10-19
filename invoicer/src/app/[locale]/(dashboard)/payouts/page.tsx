import { redirect } from "next/navigation";

type PayoutsIndexProps = {
  params: { locale: string };
};

export default function PayoutsIndex({ params }: PayoutsIndexProps) {
  redirect(`/${params.locale}/payouts/import`);
}
