import BlackHole from "@/components/BlackHole";
import Letter from "@/components/Letter";
import StarField from "@/components/StarField";

export default function Home() {
  return (
    <main className="starlit relative isolate flex h-svh min-h-fit flex-col items-center gap-6 overflow-hidden px-6 pt-10 pb-8 font-serif sm:gap-10 sm:px-10 sm:pb-12 lg:flex-row lg:gap-16 lg:py-14 lg:pl-0">
      <StarField />
      <div className="sky lg:self-stretch">
        <BlackHole />
      </div>
      <Letter />
    </main>
  );
}
