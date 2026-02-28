import React from "react";
import TypingTest from "../components/TypingTest";
import Leaderboard from "./Leaderboard";

const Home: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 text-slate-50">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8">
        <section className="flex justify-center">
          <TypingTest />
        </section>
        <section>
          <Leaderboard />
        </section>
      </div>
    </div>
  );
};

export default Home;

