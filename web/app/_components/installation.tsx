import CommandBox from "./command-box";

export default function Installation() {
  // release/pack in the ichor repository puts install.sh and the archive in public/.
  const command = process.env.ICHOR_INSTALL_COMMAND?.trim() ||
    "curl -fsSL https://ichor.deewkr.world/install.sh | sh";

  return (
    <section aria-label="Installation">
      <CommandBox command={command} />
    </section>
  );
}
