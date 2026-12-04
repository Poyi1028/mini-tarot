import TarotApp from '@/components/TarotApp';

export default function Home() {
  return (
    <main className="flex h-[100dvh] min-h-0 w-full justify-center overflow-hidden bg-ink">
      <div className="relative h-full min-h-0 w-full max-w-[480px] overflow-hidden">
        <TarotApp />
      </div>
    </main>
  );
}
