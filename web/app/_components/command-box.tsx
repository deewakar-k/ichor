import CopyButton from "./copy-button";

export default function CommandBox({ command }: { command: string }) {
  return (
    <div className="command-box">
      <div className="command-line">
        <span aria-hidden="true">$</span>
        <code>{command}</code>
      </div>
      <CopyButton text={command} />
    </div>
  );
}
