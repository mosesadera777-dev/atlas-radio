import Explorer from "@/components/Explorer";
import { HomeEditorialSection } from "@/components/EditorialGuides";

export default function Home() {
  return (
    <>
      <Explorer />
      <div className="mx-auto max-w-6xl px-4 pb-28">
        <HomeEditorialSection />
      </div>
    </>
  );
}
