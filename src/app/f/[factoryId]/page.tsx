import { greetingFor } from "@/lib/greeting";

export default function FactoryHomePage() {
  return <h1 className="text-headline-4">{greetingFor(new Date())}</h1>;
}
