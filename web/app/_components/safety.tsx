import RecoveryDemo from "./recovery-demo";

export default function Safety() {
  return (
    <section className="safety" aria-labelledby="safety-title">
      <h2 id="safety-title">Safety by design</h2>
      <RecoveryDemo />
      <dl>
        <div>
          <dt>What stays on your Mac</dt>
          <dd>
            ichor skips personal files, projects used in the last 30 days
            and anything that changes after you approve it.
          </dd>
        </div>
        <div>
          <dt>If the power goes out</dt>
          <dd>
            A local journal records each move. After a restart, ichor checks
            what reached Trash and flags anything it can’t verify.
          </dd>
        </div>
        <div>
          <dt>Before you empty Trash</dt>
          <dd>
            <code>ichor undo</code> restores the last cleanup without overwriting
            newer files.
          </dd>
        </div>
      </dl>
    </section>
  );
}
