"use client";

import { movieBank } from "@/lib/emoji/movies";
import { MAX_PLAYERS, MIN_PLAYERS, useEmoji } from "@/store/emojiStore";
import PlayersSetup from "../play/PlayersSetup";
import PromptSetup from "../play/PromptSetup";
import StartButton from "../play/StartButton";
import { Choices, Label } from "../play/TeamsSetup";

export default function Setup() {
  const s = useEmoji();
  const { settings } = s;

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          A movie, told in emoji. Put the phone where everyone can see it and
          shout the title before anybody else does.
        </p>
      </div>

      <section>
        <Label>Keep score?</Label>
        <Choices
          options={[
            { value: true, label: "Yes, first one wins" },
            { value: false, label: "No, just for fun" },
          ]}
          value={settings.scores}
          onChange={(scores) => s.updateSettings({ scores })}
        />
        <p className="mt-2 text-sm text-ink-soft">
          {settings.scores
            ? "First to say it gets 3 points. Every hint takes one off. Playing in teams? Type team names below."
            : "No names and no points. Hints are free."}
        </p>
      </section>

      {settings.scores && (
        <PlayersSetup
          players={s.players}
          min={MIN_PLAYERS}
          max={MAX_PLAYERS}
          onRename={s.renamePlayer}
          onRemove={s.removePlayer}
          onAdd={s.addPlayer}
          onMove={s.movePlayer}
        />
      )}

      <section>
        <Label>Time for each movie</Label>
        <Choices
          options={[
            { value: 30 as const, label: "30 sec" },
            { value: 60 as const, label: "60 sec" },
            { value: null, label: "No clock" },
          ]}
          value={settings.seconds}
          onChange={(seconds) => s.updateSettings({ seconds })}
        />
      </section>

      <section>
        <Label>How many movies?</Label>
        <Choices
          options={[
            { value: 10 as const, label: "10" },
            { value: 20 as const, label: "20" },
            { value: null, label: "No limit" },
          ]}
          value={settings.movies}
          onChange={(movies) => s.updateSettings({ movies })}
        />
      </section>

      <PromptSetup
        bank={movieBank}
        settings={settings}
        played={s.played}
        noun="movies"
        onToggle={s.togglePack}
        onReset={s.resetPlayed}
      />

      <StartButton onStart={s.startGame} />
    </div>
  );
}
