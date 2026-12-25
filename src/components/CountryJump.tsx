"use client";

import { useRouter } from "next/navigation";
import { getCountry } from "@/lib/countries";
import CountryPicker from "./CountryPicker";

/** Type a country or capital, go to its page. */
export default function CountryJump() {
  const router = useRouter();
  return (
    <CountryPicker
      selected=""
      label="Find a country or capital"
      onSelect={(code) => {
        const country = getCountry(code);
        if (country) router.push(`/country/${country.slug}`);
      }}
    />
  );
}
