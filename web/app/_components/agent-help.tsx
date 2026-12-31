import CommandBox from "./command-box";

export default function AgentHelp() {
  return (
    <section className="agent-help" aria-labelledby="agent-title">
      <h2 id="agent-title">Works with your agent</h2>
      <p>
        Add the{" "}
        <a
          href="https://github.com/deewakar-k/ichor/blob/main/skills/ichor/SKILL.md"
          target="_blank"
          rel="noopener noreferrer"
        >
          ichor skill
        </a>
        , then tell your agent your Mac is full. It scans, explains what can
        go and prepares a cleanup for you to review.{" "}
        <strong>You run the cleanup yourself.</strong>
      </p>
      <CommandBox command="npx skills add deewakar-k/ichor" />
    </section>
  );
}
